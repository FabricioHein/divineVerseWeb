const functions = require("firebase-functions");
const admin = require("firebase-admin");
const Stripe = require("stripe");

admin.initializeApp();
const db = admin.firestore();

// Initialize Stripe with the secret key from Environment Variables (preferred) or Firebase config
const stripeConfig = functions.config().stripe || {};
const stripeSecret = process.env.STRIPE_SECRET_KEY || stripeConfig.secret;

if (!stripeSecret) {
    console.error("❌ CRITICAL: Stripe Secret Key is missing!");
    // We don't throw immediately so other functions might still load, but Stripe features will fail.
}

const stripe = stripeSecret ? new Stripe(stripeSecret, {
    apiVersion: "2023-10-16",
}) : null;

/**
 * Webhook handler to process Stripe events
 */
exports.stripeWebhook = functions.https.onRequest(async (req, res) => {
    if (!stripe) {
        console.error("❌ Stripe is not initialized.");
        return res.status(500).send("Stripe not configured.");
    }

    const sig = req.headers["stripe-signature"];
    const stripeConfig = functions.config().stripe || {};
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || stripeConfig.webhook_secret;

    let event;

    try {
        event = stripe.webhooks.constructEvent(req.rawBody, sig, endpointSecret);
    } catch (err) {
        console.error(`⚠️  Webhook signature verification failed.`, err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    try {
        switch (event.type) {
            case "checkout.session.completed":
                await handleCheckoutSessionCompleted(event.data.object);
                break;
            case "customer.subscription.updated":
            case "customer.subscription.deleted":
                await handleSubscriptionUpdated(event.data.object);
                break;
            case "invoice.payment_succeeded":
                // Optional: Handle successful invoice payment (renewals)
                await handleInvoicePaymentSucceeded(event.data.object);
                break;
            case "invoice.payment_failed":
                // Optional: Handle payment failure
                break;
            default:
                console.log(`Unhandled event type ${event.type}`);
        }
    } catch (error) {
        console.error("Error processing webhook:", error);
        return res.status(500).send("Internal Server Error");
    }

    res.json({ received: true });
});

/**
 * Handle checkout.session.completed
 * Activates the user's subscription
 */
async function handleCheckoutSessionCompleted(session) {
    const userId = session.client_reference_id;
    const subscriptionId = session.subscription;
    const customerId = session.customer;

    if (!userId) {
        console.log("No client_reference_id found in session.");
        return;
    }

    console.log(`Activating subscription for user: ${userId}`);

    // Retrieve subscription details to get end date
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    await db.collection("users").doc(userId).set({
        subscriptionStatus: "active",
        subscriptionId: subscriptionId,
        customerId: customerId,
        subscriptionPlan: "premium", // You might want to map price ID to plan name
        subscriptionCurrentPeriodEnd: admin.firestore.Timestamp.fromMillis(subscription.current_period_end * 1000),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
}

/**
 * Handle subscription updates (cancellations, changes)
 */
async function handleSubscriptionUpdated(subscription) {
    // We need to find the user associated with this customer
    // Since subscription object doesn't have client_reference_id, execute a query
    const customerId = subscription.customer;
    const usersRef = db.collection("users");
    const snapshot = await usersRef.where("customerId", "==", customerId).limit(1).get();

    if (snapshot.empty) {
        console.log(`No user found for customer: ${customerId}`);
        return;
    }

    const userDoc = snapshot.docs[0];
    const status = subscription.status; // active, past_due, canceled, unpaid

    console.log(`Updating subscription status to ${status} for user ${userDoc.id}`);

    await userDoc.ref.update({
        subscriptionStatus: status,
        subscriptionCurrentPeriodEnd: admin.firestore.Timestamp.fromMillis(subscription.current_period_end * 1000),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
}

async function handleInvoicePaymentSucceeded(invoice) {
    // Similar to updated, mostly used to ensure period end is updated
    if (invoice.subscription) {
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
        await handleSubscriptionUpdated(subscription);
    }
}

/**
 * Get available subscription products from Stripe
 * Supports multiple currencies based on user locale
 * Callable from client
 */
exports.getProducts = functions.https.onCall(async (data, context) => {
    try {
        const userLocale = data.locale || 'pt-BR'; // pt-BR, en-US, es-ES
        console.log(`📦 Buscando produtos do Stripe para locale: ${userLocale}`);

        // Mapear locale para moeda
        const currencyMap = {
            'pt-BR': 'brl',
            'en-US': 'usd',
            'en': 'usd',
            'es-ES': 'eur',
            'es': 'eur'
        };
        const preferredCurrency = currencyMap[userLocale] || 'brl';

        // Buscar produtos ativos
        const products = await stripe.products.list({
            active: true,
        });

        // Para cada produto, buscar todos os preços
        const formattedProducts = [];

        for (const product of products.data) {
            console.log(`📦 Processando produto: ${product.name}`);

            // Buscar todos os preços deste produto
            const prices = await stripe.prices.list({
                product: product.id,
                active: true,
            });

            console.log(`   💰 ${prices.data.length} preços encontrados`);

            // Filtrar preços pela moeda preferida
            let selectedPrice = prices.data.find(p => p.currency === preferredCurrency);

            // Fallback: usar o primeiro preço disponível se não houver na moeda preferida
            if (!selectedPrice && prices.data.length > 0) {
                selectedPrice = prices.data[0];
                console.log(`   ⚠️ Moeda ${preferredCurrency} não encontrada, usando ${selectedPrice.currency}`);
            }

            if (selectedPrice) {
                formattedProducts.push({
                    id: product.id,
                    name: product.name,
                    description: product.description,
                    priceId: selectedPrice.id,
                    amount: selectedPrice.unit_amount || 0,
                    currency: selectedPrice.currency,
                    interval: selectedPrice.recurring?.interval || 'month',
                    features: product.metadata?.features ? JSON.parse(product.metadata.features) : [],
                });

                console.log(`   ✅ Price ID: ${selectedPrice.id} (${selectedPrice.currency})`);
            }
        }

        console.log(`✅ ${formattedProducts.length} produtos formatados`);
        return { products: formattedProducts };
    } catch (error) {
        console.error("❌ Erro ao buscar produtos:", error);
        throw new functions.https.HttpsError('internal', 'Unable to fetch products.');
    }
});

/**
 * Create a Checkout Session for subscription
 * Callable from client
 */
exports.createCheckoutSession = functions.https.onCall(async (data, context) => {
    // Ensure the user is authenticated
    if (!context.auth) {
        throw new functions.https.HttpsError('failed-precondition', 'The function must be called while authenticated.');
    }

    const userId = context.auth.uid;
    const { priceId, successUrl, cancelUrl } = data;

    if (!priceId) {
        throw new functions.https.HttpsError('invalid-argument', 'Price ID is required.');
    }

    console.log(`💳 Criando sessão de checkout para usuário: ${userId}`);
    console.log(`   Price ID: ${priceId}`);

    try {
        // Verificar se o usuário já tem um customerId
        const userDoc = await db.collection("users").doc(userId).get();
        const userData = userDoc.data();
        let customerId = userData?.customerId;

        // Se não tiver, criar um novo customer no Stripe
        if (!customerId) {
            const userEmail = context.auth.token.email || `${userId}@placeholder.com`;
            const customer = await stripe.customers.create({
                email: userEmail,
                metadata: {
                    firebaseUID: userId,
                },
            });
            customerId = customer.id;

            // Salvar customerId no Firestore
            await db.collection("users").doc(userId).set({
                customerId: customerId,
                email: userEmail,
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            }, { merge: true });

            console.log(`✅ Novo customer criado: ${customerId}`);
        }

        // Criar sessão de checkout
        const session = await stripe.checkout.sessions.create({
            customer: customerId,
            client_reference_id: userId,
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: successUrl || `${data.origin || 'http://localhost:5173'}?session_id={CHECKOUT_SESSION_ID}&success=true`,
            cancel_url: cancelUrl || `${data.origin || 'http://localhost:5173'}?canceled=true`,
            subscription_data: {
                metadata: {
                    firebaseUID: userId,
                },
            },
        });

        console.log(`✅ Sessão criada: ${session.id}`);
        return { sessionId: session.id, url: session.url };
    } catch (error) {
        console.error("❌ Erro ao criar checkout session:", error);
        throw new functions.https.HttpsError('internal', error.message || 'Unable to create checkout session.');
    }
});

/**
 * Create a Customer Portal Session for managing subscriptions
 * Callable from client
 */
exports.createPortalSession = functions.https.onCall(async (data, context) => {
    // Ensure the user is authenticated
    if (!context.auth) {
        throw new functions.https.HttpsError('failed-precondition', 'The function must be called while authenticated.');
    }

    const userId = context.auth.uid;

    // Get customer ID from Firestore
    const userDoc = await db.collection("users").doc(userId).get();
    const userData = userDoc.data();

    if (!userData || !userData.customerId) {
        throw new functions.https.HttpsError('not-found', 'No customer ID found for user.');
    }

    const returnUrl = data.returnUrl || 'https://yourapp.com/settings'; // Replace with your app URL

    try {
        const session = await stripe.billingPortal.sessions.create({
            customer: userData.customerId,
            return_url: returnUrl,
        });

        return { url: session.url };
    } catch (error) {
        console.error("Error creating portal session:", error);
        throw new functions.https.HttpsError('internal', 'Unable to create portal session.');
    }
});
