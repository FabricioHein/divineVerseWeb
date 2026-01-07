import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { StripeService, SubscriptionPlan } from '../services/stripeService';
import { auth } from '../services/firebase';
import { TRANSLATIONS } from '../constants';

interface PaywallProps {
    onDismiss?: () => void;
    onPurchaseSuccess: () => void;
    lang: Language;
    variantContent?: {
        title: string;
        subtitle: string;
        cta: string;
    };
}

const Paywall: React.FC<PaywallProps> = ({ onDismiss, onPurchaseSuccess, lang, variantContent }) => {
    const [loading, setLoading] = useState(false);
    const [loadingPlans, setLoadingPlans] = useState(true);
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const t = TRANSLATIONS[lang];

    // Carregar produtos do Stripe ao montar o componente
    useEffect(() => {
        const loadPlans = async () => {
            setLoadingPlans(true);
            try {
                // Hardcoded plans as requested by user
                const hardcodedPlans: SubscriptionPlan[] = [
                    {
                        id: 'monthly',
                        name: 'Premium Mensal',
                        priceId: 'price_1Qjs4BKlktCqWwH35Ca4l3yH', // Using a placeholder or potentially valid ID if known, but user didn't provide one.
                        price: '$4.00',
                        interval: 'month',
                        features: []
                    },
                    {
                        id: 'annual',
                        name: 'Premium Anual',
                        priceId: 'price_1Qjs5BKlktCqWwH3XCa4l3yH', // Placeholder
                        price: '$40.00',
                        interval: 'year',
                        features: []
                    }
                ];

                // Simulate delay slightly for UX consistency or just set immediately
                setTimeout(() => {
                    setPlans(hardcodedPlans);
                    setLoadingPlans(false);
                }, 500);

                // Original logic commented out for reference
                /*
                // Mapear language para locale
                const localeMap: Record<string, string> = {
                    'pt-BR': 'pt-BR',
                    'en': 'en-US',
                    'es': 'es-ES'
                };
                const locale = localeMap[lang] || 'pt-BR';

                // console.log(`🌍 PAYWALL: Carregando produtos para locale: ${locale}`);
                const products = await StripeService.getProducts(locale);
                setPlans(products);
                // console.log('✅ PAYWALL: Produtos carregados:', products);
                */
            } catch (error) {
                console.error('❌ PAYWALL: Erro ao carregar produtos:', error);
                setLoadingPlans(false);
            }
        };

        loadPlans();
    }, [lang]); // Recarregar quando o idioma mudar

    const handlePurchase = async (priceId: string, planName: string) => {
        if (!priceId) {
            alert('Erro: Price ID não encontrado. Por favor, tente novamente.');
            return;
        }

        setLoading(true);

        try {
            const userId = auth.currentUser?.uid || 'anonymous';
            await StripeService.createCheckoutSession(priceId, userId);
            // O usuário será redirecionado para o Stripe
        } catch (e) {
            console.error('❌ PAYWALL: Falha ao abrir checkout:', e);
            alert("Falha ao abrir checkout. Verifique a configuração do Stripe.");
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[200] bg-[#061a14] text-white flex flex-col md:flex-row overflow-hidden animate-in fade-in duration-500">
            {/* Left / Top Image Section */}
            <div className="w-full md:w-1/2 h-64 md:h-full relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 via-emerald-800 to-black opacity-60"></div>
                <img
                    src="https://images.unsplash.com/photo-1507692049790-de58293a469d?q=80&w=2070&auto=format&fit=crop"
                    className="w-full h-full object-cover opacity-50 mix-blend-overlay"
                    alt="Premium"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061a14] to-transparent"></div>

                <div className="absolute bottom-10 left-10 right-10">
                    <h1 className="text-4xl md:text-6xl font-black serif italic mb-4 drop-shadow-lg leading-tight">
                        {variantContent?.title || t.paywall.title}
                    </h1>
                    <p className="text-emerald-200/80 text-lg font-medium leading-relaxed">
                        {variantContent?.subtitle || t.paywall.subtitle}
                    </p>
                </div>
            </div>

            {/* Right / Bottom Content Section */}
            <div className="w-full md:w-1/2 flex flex-col justify-center p-8 md:p-14 bg-[#061a14]">
                {onDismiss && (
                    <button onClick={onDismiss} className="absolute top-6 right-6 text-white/30 hover:text-white transition-colors">
                        <i className="fa-solid fa-xmark text-2xl"></i>
                    </button>
                )}

                <div className="flex flex-col gap-6 mb-8">
                    {t.paywall.features.slice(0, 4).map((feature: string, idx: number) => (
                        <FeatureItem key={idx} icon={getFeatureIcon(idx)} text={feature} />
                    ))}
                </div>

                <div className="space-y-4">
                    {loadingPlans ? (
                        <div className="text-center py-8">
                            <i className="fa-solid fa-circle-notch fa-spin text-3xl text-emerald-500 mb-2"></i>
                            <p className="text-white/60 text-sm">Carregando planos...</p>
                        </div>
                    ) : plans.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-white/60 text-sm">Nenhum plano disponível no momento.</p>
                        </div>
                    ) : (
                        plans.map((plan) => (
                            <PlanCard
                                key={plan.id}
                                title={t.paywall.plans[plan.id as keyof typeof t.paywall.plans] || plan.name}
                                price={plan.price}
                                subtext={
                                    plan.interval === 'year' ? t.paywall.plans.save :
                                        plan.interval === 'one_time' ? t.paywall.plans.lifetime :
                                            plan.interval === '3_month' ? '-20% OFF' :
                                                t.paywall.plans.cancel
                                }
                                highlighted={plan.interval === 'year'}
                                onClick={() => handlePurchase(plan.priceId, plan.name)}
                                disabled={loading}
                                buttonLabel={variantContent?.cta}
                            />
                        ))
                    )}
                </div>

                <p className="text-center text-white/20 text-[10px] mt-8 uppercase tracking-widest">
                    {t.paywall.securePayment}
                </p>

                {loading && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="text-center">
                            <i className="fa-solid fa-circle-notch fa-spin text-4xl text-emerald-500 mb-4"></i>
                            <p className="text-white font-bold">{t.paywall.redirecting}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const getFeatureIcon = (index: number): string => {
    const icons = ['fa-book-open', 'fa-wand-magic-sparkles', 'fa-comments', 'fa-volume-high'];
    return icons[index] || 'fa-check';
};

const FeatureItem: React.FC<{ icon: string, text: string }> = ({ icon, text }) => (
    <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <i className={`fa-solid ${icon}`}></i>
        </div>
        <span className="font-bold text-sm md:text-base text-gray-200">{text}</span>
    </div>
);

const PlanCard: React.FC<{
    title: string,
    price: string,
    subtext: string,
    highlighted: boolean,
    onClick: () => void,
    disabled: boolean,
    buttonLabel?: string
}> = ({ title, price, subtext, highlighted, onClick, disabled, buttonLabel }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`w-full p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between group ${highlighted
            ? 'bg-emerald-600 border-emerald-500 shadow-xl shadow-emerald-900/40 hover:bg-emerald-500'
            : 'bg-white/5 border-white/10 hover:bg-white/10'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
        <div className="text-left">
            <span className={`block text-xs font-black uppercase tracking-widest mb-1 ${highlighted ? 'text-emerald-100' : 'text-emerald-500'}`}>{title}</span>
            <span className="block text-xl font-bold text-white">{price}</span>
            <span className="text-[10px] opacity-60">{subtext}</span>
        </div>
        <div className={`h-8 px-4 rounded-full flex items-center justify-center font-bold text-xs uppercase tracking-wider ${highlighted ? 'bg-white text-emerald-600' : 'bg-emerald-500/20 text-emerald-400'}`}>
            {buttonLabel || <i className="fa-solid fa-chevron-right"></i>}
        </div>
    </button>
);

export default Paywall;
