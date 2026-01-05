const functions = require("firebase-functions");
const admin = require("firebase-admin");
const Stripe = require("stripe");

admin.initializeApp();
const db = admin.firestore();

// Initialize Stripe with the secret key from Environment Variables (preferred) or Firebase config
const stripeSecret = process.env.STRIPE_SECRET_KEY || functions.config().stripe.secret;
const stripe = new Stripe(stripeSecret, {
    apiVersion: "2023-10-16",
});

/**
 * Webhook handler to process Stripe events
 */
exports.stripeWebhook = functions.https.onRequest(async (req, res) => {
    const sig = req.headers["stripe-signature"];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || functions.config().stripe.webhook_secret;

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
