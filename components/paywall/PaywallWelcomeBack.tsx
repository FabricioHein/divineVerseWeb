import React, { useState, useEffect } from 'react';
import { PaywallComponentProps } from '../../types/paywall';
import { StripeService, SubscriptionPlan } from '../../services/stripeService';
import { PaywallService } from '../../services/paywallService';
import { auth } from '../../services/firebase';

/**
 * PAYWALL 4: WELCOME BACK
 * Otimizado para: Usuários que retornaram após inatividade
 * Design: Gradient pink, premium, com timer e desconto
 */
const PaywallWelcomeBack: React.FC<PaywallComponentProps> = ({ config, userStage, lang, onDismiss, onPurchaseSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [loadingPlans, setLoadingPlans] = useState(true);
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const [timeLeft, setTimeLeft] = useState(24 * 60 * 60); // 24 horas em segundos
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

        // Timer countdown
        const timer = setInterval(() => {
            setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
        }, 1000);

        return () => clearInterval(timer);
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

    const formatTime = (seconds: number) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 z-[200] bg-gradient-to-br from-pink-900 via-rose-800 to-purple-900 text-white flex items-center justify-center p-4 animate-in fade-in duration-500">
            <div className="max-w-2xl w-full bg-black/30 backdrop-blur-2xl rounded-3xl p-8 md:p-12 shadow-2xl border border-pink-500/30">
                {onDismiss && (
                    <button onClick={handleDismiss} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
                        <span className="text-sm">{content.dismissText}</span>
                    </button>
                )}

                <div className="text-center mb-6">
                    <div className="text-6xl mb-4">🙏</div>
                    <h1 className="text-4xl md:text-5xl font-black mb-3">{content.title}</h1>
                    <p className="text-2xl text-pink-300 font-bold mb-2">{content.subtitle}</p>
                    {content.description && <p className="text-pink-200/80">{content.description}</p>}
                </div>

                {/* Timer */}
                {config.design.showTimer && (
                    <div className="bg-pink-500/20 border border-pink-400/30 rounded-2xl p-4 mb-6 text-center">
                        <div className="text-sm text-pink-200 mb-1">Oferta expira em:</div>
                        <div className="text-4xl font-mono font-black text-pink-300">{formatTime(timeLeft)}</div>
                    </div>
                )}

                <div className="space-y-3 mb-6">
                    {content.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center gap-3 bg-white/5 rounded-xl p-3">
                            <div className="text-xl">{feature.split(' ')[0]}</div>
                            <span className="text-white/90">{feature.substring(feature.indexOf(' ') + 1)}</span>
                        </div>
                    ))}
                </div>

                <div className="space-y-3">
                    {loadingPlans ? (
                        <div className="text-center py-8"><i className="fa-solid fa-circle-notch fa-spin text-3xl text-pink-400"></i></div>
                    ) : (
                        plans.map((plan) => (
                            <button
                                key={plan.id}
                                onClick={() => handlePurchase(plan.priceId, plan.name)}
                                disabled={loading}
                                className={`w-full p-5 rounded-2xl border-2 transition-all flex items-center justify-between ${plan.interval === 'year'
                                        ? 'bg-pink-500 border-pink-400 shadow-xl hover:bg-pink-400'
                                        : 'bg-white/10 border-white/20 hover:bg-white/20'
                                    } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="text-left">
                                    <div className="text-xs font-bold uppercase mb-1">{plan.name}</div>
                                    <div className="text-2xl font-black">{plan.price}</div>
                                    {plan.interval === 'year' && <div className="text-xs text-white/70">🎁 30% OFF</div>}
                                </div>
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                    <i className="fa-solid fa-arrow-right"></i>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {loading && (
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center rounded-3xl">
                        <div className="text-center">
                            <i className="fa-solid fa-circle-notch fa-spin text-4xl text-pink-400 mb-4"></i>
                            <p className="text-white font-bold">Redirecionando...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaywallWelcomeBack;
