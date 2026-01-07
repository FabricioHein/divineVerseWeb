import { db, functions } from './firebase';
import { doc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

export interface SubscriptionPlan {
    id: string;
    name: string;
    priceId: string;
    price: string;
    interval: 'month' | 'year' | '3_month' | 'one_time';
    features: string[];
    trialDays?: number;
}

// Configuração de produtos e preços
// IMPORTANTE: Substitua os Price IDs pelos seus do Stripe Dashboard
interface ProductPrice {
    brl: { priceId: string; amount: number };
    usd: { priceId: string; amount: number };
    eur: { priceId: string; amount: number };
}

interface ProductConfig {
    id: string;
    name: {
        'pt-BR': string;
        'en': string;
        'es': string;
    };
    interval: 'month' | 'year' | '3_month' | 'one_time';
    trialDays?: number;
    prices: ProductPrice;
    features: {
        'pt-BR': string[];
        'en': string[];
        'es': string[];
    };
}

// ============================================
// CONFIGURAÇÃO DOS PRODUTOS
// ============================================
// Edite os Price IDs abaixo com os seus do Stripe
const PRODUCTS_CONFIG: ProductConfig[] = [
    {
        id: 'monthly',
        name: {
            'pt-BR': 'Premium Mensal',
            'en': 'Premium Monthly',
            'es': 'Premium Mensual'
        },
        interval: 'month',
        prices: {
            brl: {
                priceId: 'price_MENSAL_BRL', // ← Substitua pelo seu Price ID
                amount: 2990 // R$ 29,90 (em centavos)
            },
            usd: {
                priceId: 'price_MENSAL_USD', // ← Substitua pelo seu Price ID
                amount: 990 // $9.90 (em centavos)
            },
            eur: {
                priceId: 'price_MENSAL_EUR', // ← Substitua pelo seu Price ID
                amount: 890 // €8.90 (em centavos)
            }
        },
        features: {
            'pt-BR': [
                'Acesso a todas as histórias',
                'Chat ilimitado',
                'Sem anúncios'
            ],
            'en': [
                'Access to all stories',
                'Unlimited chat',
                'No ads'
            ],
            'es': [
                'Acceso a todas las historias',
                'Chat ilimitado',
                'Sin anuncios'
            ]
        }
    },
    {
        id: 'annual',
        name: {
            'pt-BR': 'Premium Anual',
            'en': 'Premium Yearly',
            'es': 'Premium Anual'
        },
        interval: 'year',
        trialDays: 7, // ✅ 7 Dias Grátis
        prices: {
            brl: {
                priceId: 'price_ANUAL_BRL', // ← Substitua pelo seu Price ID
                amount: 19990 // R$ 199,90 (em centavos)
            },
            usd: {
                priceId: 'price_ANUAL_USD', // ← Substitua pelo seu Price ID
                amount: 5990 // $59.90 (em centavos)
            },
            eur: {
                priceId: 'price_ANUAL_EUR', // ← Substitua pelo seu Price ID
                amount: 5490 // €54.90 (em centavos)
            }
        },
        features: {
            'pt-BR': [
                '7 DIAS GRÁTIS',
                'Acesso ilimitado a +100 Histórias Bíblicas',
                'Estudos Personalizados com IA',
                'Chat Ilimitado com Especialista Bíblico',
                'Narrações em Áudio Neural Premium',
                '💰 Economize 45% no plano anual'
            ],
            'en': [
                '7 DAYS FREE TRIAL',
                'Unlimited access to +100 Bible Stories',
                'AI-Powered Personalized Studies',
                'Unlimited Chat with Bible Expert',
                'Premium Neural Audio Narrations',
                '💰 Save 45% on annual plan'
            ],
            'es': [
                '7 DÍAS GRATIS',
                'Acceso ilimitado a +100 Historias Bíblicas',
                'Estudios Personalizados con IA',
                'Chat Ilimitado con Experto Bíblico',
                'Narraciones de Audio Neural Premium',
                '💰 Ahorra 45% en el plan anual'
            ]
        }
    },
    {
        id: 'quarterly',
        name: {
            'pt-BR': 'Premium Trimestral',
            'en': 'Premium Quarterly',
            'es': 'Premium Trimestral'
        },
        interval: '3_month',
        prices: {
            brl: { priceId: 'price_TRIMESTRAL_BRL', amount: 6990 },
            usd: { priceId: 'price_TRIMESTRAL_USD', amount: 2490 },
            eur: { priceId: 'price_TRIMESTRAL_EUR', amount: 2290 }
        },
        features: {
            'pt-BR': ['Economize 20%', 'Acesso Total', 'Chat Ilimitado'],
            'en': ['Save 20%', 'Full Access', 'Unlimited Chat'],
            'es': ['Ahorra 20%', 'Acceso Total', 'Chat Ilimitado']
        }
    },
    {
        id: 'lifetime',
        name: {
            'pt-BR': 'Acesso Vitalício',
            'en': 'Lifetime Access',
            'es': 'Acceso De Por Vida'
        },
        interval: 'one_time',
        prices: {
            brl: { priceId: 'price_LIFETIME_BRL', amount: 49700 },
            usd: { priceId: 'price_LIFETIME_USD', amount: 14900 },
            eur: { priceId: 'price_LIFETIME_EUR', amount: 13900 }
        },
        features: {
            'pt-BR': ['Pague uma vez, use para sempre', 'Todos os benefícios Premium', 'Sem mensalidades'],
            'en': ['Pay once, enjoy forever', 'All Premium benefits', 'No monthly fees'],
            'es': ['Paga una vez, disfruta siempre', 'Beneficios Premium', 'Sin cuotas mensuales']
        }
    }
];

// Cache dos planos
let cachedPlans: SubscriptionPlan[] | null = null;

export class StripeService {
    /**
     * Busca produtos configurados localmente
     * @param locale - Locale do usuário (pt-BR, en-US, es-ES)
     */
    static async getProducts(locale: string = 'pt-BR'): Promise<SubscriptionPlan[]> {
        console.log(`📦 Carregando produtos locais (locale: ${locale})...`);

        try {
            // Mapear locale para moeda e idioma
            const currencyMap: Record<string, 'brl' | 'usd' | 'eur'> = {
                'pt-BR': 'brl',
                'en-US': 'usd',
                'en': 'usd',
                'es-ES': 'eur',
                'es': 'eur'
            };

            const languageMap: Record<string, 'pt-BR' | 'en' | 'es'> = {
                'pt-BR': 'pt-BR',
                'en-US': 'en',
                'en': 'en',
                'es-ES': 'es',
                'es': 'es'
            };

            const currency = currencyMap[locale] || 'brl';
            const language = languageMap[locale] || 'pt-BR';

            console.log(`   💰 Moeda: ${currency.toUpperCase()}`);
            console.log(`   🌍 Idioma: ${language}`);

            // Mapear produtos da configuração para o formato do app
            const plans: SubscriptionPlan[] = PRODUCTS_CONFIG.map(product => {
                const priceInfo = product.prices[currency];

                return {
                    id: product.id,
                    name: product.name[language],
                    priceId: priceInfo.priceId,
                    price: this.formatPrice(priceInfo.amount, currency, locale),
                    interval: product.interval,
                    features: product.features[language],
                    trialDays: product.trialDays // ✅ Mapear trialDays
                };
            });

            console.log(`✅ ${plans.length} produtos carregados`);
            console.log('📋 Produtos:', plans.map(p => `${p.name}: ${p.priceId} (${p.price})`));

            // Validar se os Price IDs foram configurados
            const invalidPlans = plans.filter(p => p.priceId.startsWith('price_'));
            if (invalidPlans.length > 0) {
                console.warn('⚠️ ATENÇÃO: Alguns Price IDs ainda não foram configurados!');
                console.warn('   Edite o arquivo services/stripeService.ts e substitua os Price IDs.');
                console.warn('   Produtos não configurados:', invalidPlans.map(p => p.name));
            }

            // Atualizar cache
            cachedPlans = plans;
            return plans;
        } catch (error) {
            console.error('❌ Erro ao carregar produtos:', error);
            throw error;
        }
    }

    /**
     * Formata preço de centavos para string formatada baseado na moeda e locale
     */
    private static formatPrice(amountInCents: number, currency: string, locale: string = 'pt-BR'): string {
        const amount = amountInCents / 100;

        // Formatação específica por moeda
        switch (currency.toLowerCase()) {
            case 'brl':
                return `R$ ${amount.toFixed(2).replace('.', ',')}`;

            case 'usd':
                return `$${amount.toFixed(2)}`;

            case 'eur':
                return `€${amount.toFixed(2).replace('.', ',')}`;

            default:
                // Fallback genérico
                return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
        }
    }


    /**
     * Cria sessão de checkout via Cloud Function e redireciona
     */
    static async createCheckoutSession(priceId: string, userId: string): Promise<void> {
        console.log('💳 Stripe: Criando sessão de checkout via Cloud Function...');
        console.log('   Price ID:', priceId);
        console.log('   User ID:', userId);

        if (!priceId) {
            throw new Error('Price ID é obrigatório');
        }

        try {
            const createCheckoutFunc = httpsCallable(functions, 'createCheckoutSession');
            const result = await createCheckoutFunc({
                priceId,
                origin: window.location.origin,
                successUrl: `${window.location.origin}?session_id={CHECKOUT_SESSION_ID}&success=true`,
                cancelUrl: `${window.location.origin}?canceled=true`,
            }) as { data: { sessionId: string; url: string } };

            if (result.data && result.data.url) {
                console.log('✅ Sessão criada, redirecionando para Stripe...');
                // Redirecionar para o Stripe Checkout
                window.location.href = result.data.url;
            } else {
                throw new Error('URL de checkout não retornada');
            }
        } catch (error: any) {
            console.error('❌ Erro ao criar checkout:', error);
            throw new Error(error.message || 'Falha ao criar sessão de checkout');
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
    static async openCustomerPortal(customerId?: string): Promise<void> {
        console.log('🔧 Stripe: Abrindo portal do cliente');

        try {
            const createPortalSession = httpsCallable(functions, 'createPortalSession');
            const result = await createPortalSession({
                returnUrl: window.location.href
            }) as { data: { url: string } };

            if (result.data.url) {
                window.location.href = result.data.url;
            } else {
                throw new Error('URL do portal não retornada');
            }
        } catch (error) {
            console.error('Erro ao abrir portal:', error);
            // Fallback para link direto se configurado (legado)
            const portalUrl = import.meta.env.VITE_STRIPE_PORTAL_URL;
            if (portalUrl) {
                window.location.href = portalUrl;
            } else {
                alert('Erro ao abrir portal de assinatura. Tente novamente mais tarde.');
            }
        }
    }
}

