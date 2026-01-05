import React, { useState, useEffect } from 'react';
import { PaywallComponentProps } from '../../types/paywall';
import { StripeService, SubscriptionPlan } from '../../services/stripeService';
import { PaywallService } from '../../services/paywallService';
import { auth } from '../../services/firebase';

/**
 * PAYWALL 1: WELCOME PREMIUM
 * Otimizado para: Novos membros
 * Design: Dark Premium (Emerald-950), Vertical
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
        <div className="fixed inset-0 z-[200] bg-[#061a14] text-white flex items-center justify-center p-4 animate-in fade-in duration-500 overflow-y-auto">
            <div className="max-w-md w-full bg-[#0a261d] rounded-[2.5rem] p-6 md:p-8 shadow-2xl border border-emerald-500/20 relative my-auto">

                {/* Close Button - Mais visível e acessível */}
                {onDismiss && (
                    <button
                        onClick={handleDismiss}
                        className="absolute top-4 right-4 z-50 w-10 h-10 bg-white/5 hover:bg-white/10 rounded-full flex items-center justify-center text-white/60 hover:text-white transition-all active:scale-95"
                        aria-label="Fechar"
                    >
                        <i className="fa-solid fa-xmark text-xl"></i>
                    </button>
                )}

                {/* Header */}
                <div className="text-center mb-8 pt-4">
                    <div className="w-16 h-16 mx-auto bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center text-3xl mb-6 shadow-lg shadow-amber-500/20 text-white">
                        💎
                    </div>
                    <h1 className="text-3xl font-black mb-3 font-serif italic text-white">
                        {content.title}
                    </h1>
                    <p className="text-emerald-200/80 text-sm font-medium leading-relaxed px-4">
                        {content.subtitle}
                    </p>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-8">
                    {content.features.map((feature, idx) => (
                        <div
                            key={idx}
                            className="flex items-center gap-3 bg-emerald-950/50 border border-emerald-500/10 rounded-xl p-3 hover:bg-emerald-900/30 transition-all"
                        >
                            <div className="text-xl text-emerald-400">{feature.split(' ')[0]}</div>
                            <span className="text-emerald-100/90 text-sm font-bold flex-1">
                                {feature.substring(feature.indexOf(' ') + 1)}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Plans */}
                <div className="space-y-3 mb-6">
                    {loadingPlans ? (
                        <div className="text-center py-8">
                            <i className="fa-solid fa-circle-notch fa-spin text-3xl text-emerald-500"></i>
                        </div>
                    ) : (
                        plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => handlePurchase(plan.priceId, plan.name)}
                                disabled={loading}
                                className={`w-full p-4 rounded-xl border transition-all duration-300 relative group overflow-hidden ${plan.interval === 'year'
                                    ? 'bg-emerald-500 border-emerald-400 shadow-xl shadow-emerald-500/20 text-white'
                                    : 'bg-emerald-950/30 border-emerald-500/20 text-emerald-100 hover:bg-emerald-950/50'
                                    } ${loading ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.98]'}`}
                            >
                                {/* Badge de Trial Grátis - Ajustado */}
                                {plan.trialDays && plan.trialDays > 0 && (
                                    <div className="absolute top-0 right-0 bg-amber-400 text-emerald-950 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-bl-lg shadow-sm z-10 w-auto">
                                        {plan.trialDays} Dias Grátis
                                    </div>
                                )}

                                <div className="flex items-center justify-between w-full">
                                    <div className="text-left flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`block text-[10px] font-black uppercase tracking-widest ${plan.interval === 'year' ? 'text-white/90' : 'text-emerald-400'}`}>
                                                {plan.name}
                                            </span>
                                            {plan.interval === 'year' && (
                                                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-black uppercase text-white">Melhor Valor</span>
                                            )}
                                        </div>

                                        <div className="flex items-baseline gap-2">
                                            <span className="block text-2xl font-black tracking-tight">{plan.price}</span>
                                            {plan.interval === 'year' && (
                                                <span className="text-xs text-emerald-100/60 line-through">R$ 29,90/mês</span>
                                            )}
                                        </div>

                                        {plan.trialDays && plan.trialDays > 0 ? (
                                            <span className="inline-block mt-2 text-[10px] font-bold bg-white/20 px-2 py-1 rounded text-white">
                                                Testar grátis por {plan.trialDays} dias
                                            </span>
                                        ) : plan.interval === 'year' ? (
                                            <span className="text-[10px] opacity-80 block mt-1">Economize 45%</span>
                                        ) : null}
                                    </div>

                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-lg ml-2 flex-shrink-0 ${plan.interval === 'year'
                                            ? 'bg-white text-emerald-600 group-hover:scale-110'
                                            : 'bg-emerald-900 border border-emerald-500/30 text-emerald-400 group-hover:border-emerald-500/60'
                                        }`}>
                                        <i className={`fa-solid ${plan.trialDays ? 'fa-unlock' : 'fa-arrow-right'} text-lg`}></i>
                                    </div>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {/* Dismiss Link - Mais destacado */}
                {content.dismissText && (
                    <button
                        onClick={handleDismiss}
                        className="w-full text-center py-3 text-emerald-500/50 hover:text-emerald-400 text-xs font-bold uppercase tracking-widest transition-colors"
                    >
                        {content.dismissText}
                    </button>
                )}

                {/* Loading Overlay */}
                {loading && (
                    <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-sm flex items-center justify-center rounded-[2.5rem] z-50">
                        <div className="text-center">
                            <i className="fa-solid fa-circle-notch fa-spin text-4xl text-emerald-500 mb-4"></i>
                            <p className="text-white font-bold animate-pulse">Redirecionando...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaywallWelcome;
