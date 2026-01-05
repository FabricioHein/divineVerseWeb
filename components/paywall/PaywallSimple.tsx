import React, { useState, useEffect } from 'react';
import { PaywallComponentProps } from '../../types/paywall';
import { StripeService, SubscriptionPlan } from '../../services/stripeService';
import { PaywallService } from '../../services/paywallService';
import { auth } from '../../services/firebase';

/**
 * PAYWALL 5: SIMPLE UPGRADE
 * Otimizado para: Usuários frequentes e alta atividade (variante B)
 * Design: Minimal, dark, direto ao ponto
 */
const PaywallSimple: React.FC<PaywallComponentProps> = ({ config, userStage, lang, onDismiss, onPurchaseSuccess }) => {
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
                const localeMap: Record<string, string> = { 'pt-BR': 'pt-BR', 'en': 'en-US', 'es': 'es-ES' };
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
        if (!priceId) return alert('Erro: Price ID não encontrado.');
        setLoading(true);
        const userId = auth.currentUser?.uid || 'anonymous';
        await PaywallService.trackEvent(userId, config.id, userStage, config.variant, 'subscribe', { planSelected: planName });
        try {
            await StripeService.createCheckoutSession(priceId, userId);
        } catch (e) {
            console.error('❌ Erro:', e);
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
        <div className="fixed inset-0 z-[200] bg-[#0f172a] text-white flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="max-w-md w-full bg-[#1e293b] rounded-2xl p-8 shadow-2xl border border-cyan-500/20">
                {onDismiss && (
                    <button onClick={handleDismiss} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors text-2xl">
                        {content.dismissText}
                    </button>
                )}

                <div className="text-center mb-6">
                    <h1 className="text-3xl font-black mb-2 text-cyan-400">{content.title}</h1>
                    <p className="text-gray-400">{content.subtitle}</p>
                </div>

                <div className="space-y-2 mb-6">
                    {content.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-gray-300">
                            <i className="fa-solid fa-check text-cyan-400"></i>
                            <span>{feature}</span>
                        </div>
                    ))}
                </div>

                {loadingPlans ? (
                    <div className="text-center py-8"><i className="fa-solid fa-circle-notch fa-spin text-2xl text-cyan-400"></i></div>
                ) : (
                    <div className="space-y-3">
                        {plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => handlePurchase(plan.priceId, plan.name)}
                                disabled={loading}
                                className={`w-full p-4 rounded-xl transition-all ${plan.interval === 'year'
                                        ? 'bg-cyan-500 hover:bg-cyan-400 text-white font-bold'
                                        : 'bg-white/5 hover:bg-white/10 border border-white/10'
                                    } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="text-left">
                                        <div className="text-xs uppercase opacity-70">{plan.name}</div>
                                        <div className="text-xl font-bold">{plan.price}</div>
                                    </div>
                                    <i className="fa-solid fa-arrow-right"></i>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {loading && (
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                        <i className="fa-solid fa-circle-notch fa-spin text-3xl text-cyan-400"></i>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaywallSimple;
