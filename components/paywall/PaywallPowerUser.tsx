import React, { useState, useEffect } from 'react';
import { PaywallComponentProps } from '../../types/paywall';
import { StripeService, SubscriptionPlan } from '../../services/stripeService';
import { PaywallService } from '../../services/paywallService';
import { auth } from '../../services/firebase';

/**
 * PAYWALL 3: POWER USER
 * Otimizado para: Usuários engajados e alta atividade
 * Design: Light, horizontal, profissional
 */
const PaywallPowerUser: React.FC<PaywallComponentProps> = ({ config, userStage, lang, onDismiss, onPurchaseSuccess }) => {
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
        <div className="fixed inset-0 z-[200] bg-white text-gray-900 flex items-center justify-center p-4 animate-in fade-in duration-500">
            <div className="max-w-5xl w-full bg-gradient-to-br from-purple-50 to-indigo-50 rounded-3xl p-8 md:p-12 shadow-2xl border border-purple-200">
                {onDismiss && (
                    <button onClick={handleDismiss} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors">
                        <span className="text-sm">{content.dismissText}</span>
                    </button>
                )}

                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🚀</div>
                    <h1 className="text-4xl md:text-5xl font-black mb-3 bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                        {content.title}
                    </h1>
                    <p className="text-xl text-gray-600 font-medium">{content.subtitle}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    {content.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-3 bg-white rounded-xl p-4 shadow-sm">
                            <div className="text-2xl">{feature.split(' ')[0]}</div>
                            <span className="text-gray-700 font-medium flex-1">{feature.substring(feature.indexOf(' ') + 1)}</span>
                        </div>
                    ))}
                </div>

                <div className="flex gap-4 justify-center">
                    {loadingPlans ? (
                        <div className="text-center py-8"><i className="fa-solid fa-circle-notch fa-spin text-3xl text-purple-600"></i></div>
                    ) : (
                        plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => handlePurchase(plan.priceId, plan.name)}
                                disabled={loading}
                                className={`flex-1 max-w-xs p-6 rounded-2xl border-2 transition-all ${plan.interval === 'year'
                                        ? 'bg-purple-600 border-purple-500 text-white shadow-xl hover:bg-purple-500'
                                        : 'bg-white border-purple-200 text-gray-900 hover:border-purple-400'
                                    } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="text-sm font-bold uppercase mb-2">{plan.name}</div>
                                <div className="text-3xl font-black mb-1">{plan.price}</div>
                                {plan.interval === 'year' && <div className="text-xs opacity-80">💰 Economize 45%</div>}
                            </button>
                        ))
                    )}
                </div>

                {loading && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center rounded-3xl">
                        <div className="text-center">
                            <i className="fa-solid fa-circle-notch fa-spin text-4xl text-purple-400 mb-4"></i>
                            <p className="text-white font-bold">Redirecionando...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaywallPowerUser;
