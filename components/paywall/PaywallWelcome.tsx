import React, { useState, useEffect } from 'react';
import { PaywallComponentProps } from '../../types/paywall';
import { StripeService, SubscriptionPlan } from '../../services/stripeService';
import { PaywallService } from '../../services/paywallService';
import { auth } from '../../services/firebase';

/**
 * PAYWALL 1: WELCOME PREMIUM
 * Otimizado para: Novos membros
 * Design: Gradient, vertical, acolhedor
 */
const PaywallWelcome: React.FC<PaywallComponentProps> = ({ config, userStage, lang, onDismiss, onPurchaseSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [loadingPlans, setLoadingPlans] = useState(true);
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const content = config.content[lang];

    useEffect(() => {
        // Track view
        const userId = auth.currentUser?.uid || 'anonymous';
        PaywallService.trackEvent(userId, config.id, userStage, config.variant, 'view');

        // Load plans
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

        // Track subscribe intent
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
        <div className="fixed inset-0 z-[200] bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white flex items-center justify-center p-4 animate-in fade-in duration-500">
            <div className="max-w-2xl w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 md:p-12 shadow-2xl border border-white/20">
                {/* Close Button */}
                {onDismiss && (
                    <button
                        onClick={handleDismiss}
                        className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors"
                    >
                        <i className="fa-solid fa-xmark text-2xl"></i>
                    </button>
                )}

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🎉</div>
                    <h1 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-transparent">
                        {content.title}
                    </h1>
                    <p className="text-xl text-emerald-100/90 font-medium">
                        {content.subtitle}
                    </p>
                </div>

                {/* Features */}
                <div className="space-y-4 mb-8">
                    {content.features.map((feature, idx) => (
                        <div
                            key={idx}
                            className="flex items-start gap-3 bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all"
                        >
                            <div className="text-2xl">{feature.split(' ')[0]}</div>
                            <span className="text-white/90 font-medium flex-1">
                                {feature.substring(feature.indexOf(' ') + 1)}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Plans */}
                <div className="space-y-3 mb-6">
                    {loadingPlans ? (
                        <div className="text-center py-8">
                            <i className="fa-solid fa-circle-notch fa-spin text-3xl text-emerald-400"></i>
                        </div>
                    ) : (
                        plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => handlePurchase(plan.priceId, plan.name)}
                                disabled={loading}
                                className={`w-full p-5 rounded-2xl border-2 transition-all duration-300 flex items-center justify-between group ${plan.interval === 'year'
                                        ? 'bg-emerald-500 border-emerald-400 shadow-xl shadow-emerald-900/40 hover:bg-emerald-400'
                                        : 'bg-white/10 border-white/20 hover:bg-white/20'
                                    } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="text-left">
                                    <span className="block text-xs font-black uppercase tracking-widest mb-1 text-white/80">
                                        {plan.name}
                                    </span>
                                    <span className="block text-2xl font-bold text-white">{plan.price}</span>
                                    {plan.interval === 'year' && (
                                        <span className="text-xs text-white/70">💰 Melhor valor</span>
                                    )}
                                </div>
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                                    <i className="fa-solid fa-arrow-right text-white"></i>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {/* Dismiss Link */}
                {content.dismissText && (
                    <button
                        onClick={handleDismiss}
                        className="w-full text-center text-white/40 hover:text-white/60 text-sm transition-colors"
                    >
                        {content.dismissText}
                    </button>
                )}

                {/* Loading Overlay */}
                {loading && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center rounded-3xl">
                        <div className="text-center">
                            <i className="fa-solid fa-circle-notch fa-spin text-4xl text-emerald-400 mb-4"></i>
                            <p className="text-white font-bold">Redirecionando...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaywallWelcome;
