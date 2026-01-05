import React, { useState } from 'react';
import { Language } from '../types';
import { StripeService, SUBSCRIPTION_PLANS } from '../services/stripeService';
import { auth } from '../services/firebase';

interface PaywallProps {
    onDismiss?: () => void;
    onPurchaseSuccess: () => void;
    lang: Language;
}

const Paywall: React.FC<PaywallProps> = ({ onDismiss, onPurchaseSuccess, lang }) => {
    const [loading, setLoading] = useState(false);

    const handlePurchase = async (priceId: string, planName: string) => {
        console.log('💳 PAYWALL: Usuário selecionou plano:', planName);
        console.log('   Price ID:', priceId);

        setLoading(true);
        console.log('⏳ PAYWALL: Redirecionando para Stripe Checkout...');

        try {
            const userId = auth.currentUser?.uid || 'anonymous';
            await StripeService.createCheckoutSession(priceId, userId);
            // O usuário será redirecionado para o Stripe
            // Quando voltar, verificaremos o status via URL params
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
                    <h1 className="text-4xl md:text-6xl font-black serif italic mb-4 drop-shadow-lg">DivineVerse Premium</h1>
                    <p className="text-emerald-200/80 text-lg font-medium leading-relaxed">
                        Desbloqueie todo o poder da sabedoria divina. Acesso ilimitado a histórias, estudos aprofundados e chat com IA.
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
                    {SUBSCRIPTION_PLANS[0].features.slice(0, 4).map((feature, idx) => (
                        <FeatureItem key={idx} icon={getFeatureIcon(idx)} text={feature} />
                    ))}
                </div>

                <div className="space-y-4">
                    {SUBSCRIPTION_PLANS.map((plan, index) => (
                        <PlanCard
                            key={plan.id}
                            title={plan.name}
                            price={plan.price}
                            subtext={plan.interval === 'year' ? 'Economize 45%' : 'Cancele quando quiser'}
                            highlighted={plan.interval === 'year'}
                            onClick={() => handlePurchase(plan.priceId, plan.name)}
                            disabled={loading}
                        />
                    ))}
                </div>

                <p className="text-center text-white/20 text-[10px] mt-8 uppercase tracking-widest">
                    Pagamento Seguro via Stripe • Termos de Uso • Privacidade
                </p>

                {loading && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="text-center">
                            <i className="fa-solid fa-circle-notch fa-spin text-4xl text-emerald-500 mb-4"></i>
                            <p className="text-white font-bold">Redirecionando para pagamento seguro...</p>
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
    disabled: boolean
}> = ({ title, price, subtext, highlighted, onClick, disabled }) => (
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
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${highlighted ? 'bg-white text-emerald-600' : 'bg-white/10 text-white'}`}>
            <i className="fa-solid fa-chevron-right"></i>
        </div>
    </button>
);

export default Paywall;
