import { loadStripe, Stripe } from '@stripe/stripe-js';

// CONFIGURAÇÃO
// Substitua pela sua chave pública do Stripe (começa com pk_test_ ou pk_live_)
const STRIPE_PUBLIC_KEY = 'pk_test_YOUR_KEY_HERE'; // ⚠️ ALTERE AQUI

// IDs dos produtos/preços no Stripe (você vai criar no painel do Stripe)
const PRICE_IDS = {
    monthly: 'price_monthly_id', // ⚠️ ALTERE AQUI
    annual: 'price_annual_id'    // ⚠️ ALTERE AQUI
};

let stripePromise: Promise<Stripe | null> | null = null;

const getStripe = () => {
    if (!stripePromise) {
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
                throw new Error('Stripe não carregado');
            }

            // Em produção, você faria uma chamada para seu backend aqui
            // para criar a sessão de checkout com segurança
            // Por enquanto, vamos usar o modo de teste direto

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
     * Verifica se o usuário tem assinatura ativa
     * Em produção, isso seria verificado no backend via webhook
     */
    static async checkSubscription(userId: string): Promise<boolean> {
        console.log('🔍 Stripe: Verificando assinatura para:', userId);

        // Por enquanto, retorna false (não premium)
        // Em produção, você consultaria seu banco de dados (Firebase)
        // que seria atualizado via webhooks do Stripe

        return false;
    }

    /**
     * Cancela a assinatura
     */
    static async cancelSubscription(subscriptionId: string): Promise<void> {
        console.log('🚫 Stripe: Cancelando assinatura:', subscriptionId);

        // Isso seria feito via API do backend
        // O backend chamaria a API do Stripe para cancelar

        throw new Error('Implementar cancelamento via backend');
    }

    /**
     * Abre o portal de gerenciamento de assinatura do Stripe
     */
    static async openCustomerPortal(customerId: string): Promise<void> {
        console.log('🔧 Stripe: Abrindo portal do cliente:', customerId);

        // Isso seria feito via API do backend
        // O backend criaria uma sessão do portal e retornaria a URL

        throw new Error('Implementar portal via backend');
    }
}
