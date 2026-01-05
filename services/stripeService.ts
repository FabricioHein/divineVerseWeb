import { loadStripe, Stripe } from '@stripe/stripe-js';
import { db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';

// CONFIGURAÇÃO
// Usando variáveis de ambiente do Vite
const STRIPE_PUBLIC_KEY = import.meta.env.VITE_STRIPE_PUBLIC_KEY || '';

// IDs dos produtos/preços no Stripe
const PRICE_IDS = {
    monthly: import.meta.env.VITE_STRIPE_PRICE_MONTHLY || '',
    annual: import.meta.env.VITE_STRIPE_PRICE_ANNUAL || ''
};

let stripePromise: Promise<Stripe | null> | null = null;

const getStripe = () => {
    if (!stripePromise) {
        if (!STRIPE_PUBLIC_KEY) {
            console.error('❌ Chave pública do Stripe não encontrada. Verifique o arquivo .env.local');
        }
        stripePromise = loadStripe(STRIPE_PUBLIC_KEY);
    }
    return stripePromise;
};

export interface SubscriptionPlan {
    id: string;
    name: string;
    priceId: string;
    price: string;
    interval: 'month' | 'year';
    features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
    {
        id: 'monthly',
        name: 'Premium Mensal',
        priceId: PRICE_IDS.monthly,
        price: 'R$ 29,90',
        interval: 'month',
        features: [
            'Acesso ilimitado a +100 Histórias Bíblicas',
            'Estudos Personalizados com IA',
            'Chat Ilimitado com Especialista Bíblico',
            'Narrações em Áudio Neural Premium'
        ]
    },
    {
        id: 'annual',
        name: 'Premium Anual',
        priceId: PRICE_IDS.annual,
        price: 'R$ 199,90',
        interval: 'year',
        features: [
            'Acesso ilimitado a +100 Histórias Bíblicas',
            'Estudos Personalizados com IA',
            'Chat Ilimitado com Especialista Bíblico',
            'Narrações em Áudio Neural Premium',
            '💰 Economize 45% no plano anual'
        ]
    }
];

export class StripeService {
    /**
     * Redireciona para o Stripe Checkout
     */
    static async createCheckoutSession(priceId: string, userId: string): Promise<void> {
        console.log('💳 Stripe: Criando sessão de checkout...');
        console.log('   Price ID:', priceId);
        console.log('   User ID:', userId);

        try {
            const stripe = await getStripe();
            if (!stripe) {
                throw new Error('Stripe não carregado. Verifique a configuração.');
            }

            // Client-side checkout creation
            // Note: For extra security, create the session on the backend.
            // Using client-side flow for simplicity as requested.
            // @ts-ignore
            const { error } = await stripe.redirectToCheckout({
                lineItems: [{ price: priceId, quantity: 1 }],
                mode: 'subscription',
                successUrl: `${window.location.origin}?session_id={CHECKOUT_SESSION_ID}&success=true`,
                cancelUrl: `${window.location.origin}?canceled=true`,
                clientReferenceId: userId,
            });

            if (error) {
                console.error('❌ Erro ao redirecionar para checkout:', error);
                throw error;
            }
        } catch (error) {
            console.error('❌ Erro ao criar checkout:', error);
            throw error;
        }
    }

    /**
     * Verifica se o usuário tem assinatura ativa consultando o Firebase
     */
    static async checkSubscription(userId: string): Promise<boolean> {
        if (!userId) return false;

        console.log('🔍 Stripe: Consultando status de assinatura no Firebase para:', userId);

        try {
            const userDocRef = doc(db, "users", userId);
            const userSnap = await getDoc(userDocRef);

            if (userSnap.exists()) {
                const userData = userSnap.data();
                // Verifica se o status é active ou trialing
                const isActive = ['active', 'trialing'].includes(userData.subscriptionStatus);
                // Opcional: Verificar data de expiração se necessário
                // const isNotExpired = userData.subscriptionCurrentPeriodEnd ? userData.subscriptionCurrentPeriodEnd.toMillis() > Date.now() : false;

                return isActive;
            }
            return false;
        } catch (error) {
            console.error("Erro ao verificar assinatura:", error);
            return false;
        }
    }

    /**
     * Abre o portal de gerenciamento de assinatura do Stripe
     * Requer backend
     */
    static async openCustomerPortal(customerId: string): Promise<void> {
        console.log('🔧 Stripe: Abrindo portal do cliente:', customerId);
        // TODO: Chamar Cloud Function para obter link do portal
        const portalUrl = import.meta.env.VITE_STRIPE_PORTAL_URL;
        if (portalUrl) {
            window.location.href = portalUrl;
        } else {
            alert('Portal de cliente não configurado. Contate o suporte.');
        }
    }
}

