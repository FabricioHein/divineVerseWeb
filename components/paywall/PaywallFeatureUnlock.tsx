import React, { useState, useEffect } from 'react';
import { PaywallComponentProps } from '../../types/paywall';
import { StripeService, SubscriptionPlan } from '../../services/stripeService';
import { PaywallService } from '../../services/paywallService';
import { auth } from '../../services/firebase';

/**
 * PAYWALL 2: FEATURE UNLOCK
 * Otimizado para: Usuários que atingiram limite de features
 * Design: Dark, card layout, urgente
 */
const PaywallFeatureUnlock: React.FC<PaywallComponentProps> = ({ config, userStage, lang, onDismiss, onPurchaseSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [loadingPlans, setLoadingPlans] = useState(true);
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const content = config.content[lang];

    useEffect(() => {
        const userId = auth.currentUser?.uid || 'anonymous';
        PaywallService.trackEvent(userId, config.id, userStage, config.variant, 'view');

        const loadPlans = async () => {
            setLoadingPlans(true);
            try {
                const localeMap: Record<string, string> = {
                    'pt-BR': 'pt-BR',
                    'en': 'en-US',
                    'es': 'es-ES'
                };
                const locale = localeMap[lang] || 'pt-BR';
                const products = await StripeService.getProducts(locale);
                setPlans(products);
            } catch (error) {
                console.error('❌ Erro ao carregar planos:', error);
            } finally {
                setLoadingPlans(false);
            }
        };

        loadPlans();
    }, [config, userStage, lang]);

    const handlePurchase = async (priceId: string, planName: string) => {
        if (!priceId) {
            alert('Erro: Price ID não encontrado.');
            return;
        }

        setLoading(true);
        const userId = auth.currentUser?.uid || 'anonymous';

        await PaywallService.trackEvent(userId, config.id, userStage, config.variant, 'subscribe', {
            planSelected: planName
        });

        try {
            await StripeService.createCheckoutSession(priceId, userId);
        } catch (e) {
            console.error('❌ Erro ao abrir checkout:', e);
            alert('Falha ao abrir checkout.');
            setLoading(false);
        }
    };

    const handleDismiss = async () => {
        const userId = auth.currentUser?.uid || 'anonymous';
        await PaywallService.trackEvent(userId, config.id, userStage, config.variant, 'dismiss');
        onDismiss?.();
    };

    return (
        <div className="fixed inset-0 z-[200] bg-[#0a0a0a] text-white flex items-center justify-center p-4 animate-in fade-in duration-500">
            <div className="max-w-4xl w-full">
                {/* Close Button */}
                {onDismiss && (
                    <button
                        onClick={handleDismiss}
                        className="absolute top-6 right-6 text-white/30 hover:text-white transition-colors z-10"
                    >
                        <i className="fa-solid fa-arrow-left text-xl"></i>
                        <span className="ml-2 text-sm">{content.dismissText}</span>
                    </button>
                )}

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Left Side - Message */}
                    <div className="flex flex-col justify-center p-8">
                        <div className="text-6xl mb-6">🔒</div>
                        <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                            {content.title}
                        </h1>
                        <p className="text-xl text-amber-400 font-bold mb-4">
                            {content.subtitle}
                        </p>
                        {content.description && (
                            <p className="text-gray-400 mb-6">
                                {content.description}
                            </p>
                        )}

                        {/* Features */}
                        <div className="space-y-3">
                            {content.features.map((feature, idx) => (
                                <div key={idx} className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400">
                                        {feature.split(' ')[0]}
                                    </div>
                                    <span className="text-gray-200">
                                        {feature.substring(feature.indexOf(' ') + 1)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Side - Plans */}
                    <div className="flex flex-col justify-center p-8 bg-gradient-to-br from-amber-900/20 to-orange-900/20 rounded-3xl border border-amber-500/30">
                        <h3 className="text-2xl font-bold mb-6 text-center">Escolha seu plano</h3>

                        {loadingPlans ? (
                            <div className="text-center py-12">
                                <i className="fa-solid fa-circle-notch fa-spin text-4xl text-amber-500"></i>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {plans.map((plan) => (
                                    <button
                                        key={plan.id}
                                        onClick={() => handlePurchase(plan.priceId, plan.name)}
                                        disabled={loading}
                                        className={`w-full p-6 rounded-2xl border-2 transition-all duration-300 text-left ${plan.interval === 'year'
                                                ? 'bg-amber-500 border-amber-400 hover:bg-amber-400 shadow-xl shadow-amber-900/50'
                                                : 'bg-white/5 border-white/10 hover:bg-white/10'
                                            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-black uppercase tracking-wider text-white/80">
                                                {plan.name}
                                            </span>
                                            {plan.interval === 'year' && (
                                                <span className="px-3 py-1 bg-black/30 rounded-full text-xs font-bold">
                                                    POPULAR
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-3xl font-black mb-1">{plan.price}</div>
                                        <div className="text-sm text-white/60">
                                            {plan.interval === 'month' ? 'por mês' : 'por ano'}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className="mt-6 text-center text-xs text-gray-500">
                            🔒 Pagamento seguro via Stripe
                        </div>
                    </div>
                </div>

                {/* Loading Overlay */}
                {loading && (
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center rounded-3xl">
                        <div className="text-center">
                            <i className="fa-solid fa-circle-notch fa-spin text-5xl text-amber-500 mb-4"></i>
                            <p className="text-white font-bold text-xl">Redirecionando para checkout...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaywallFeatureUnlock;
