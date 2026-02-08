import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { auth } from '../services/firebase';
import { TRANSLATIONS } from '../constants';
import { iapService, IAPProduct, PRODUCT_IDS } from '../services/iap.service';
import { Capacitor } from '@capacitor/core';

interface PaywallProps {
    onDismiss?: () => void;
    onPurchaseSuccess: () => void;
    onStartTrialNoCard?: () => void;
    onLogout?: () => void;
    lang: Language;
    variantContent?: {
        title: string;
        subtitle: string;
        cta: string;
    };
    isLoading?: boolean;
}

const Paywall: React.FC<PaywallProps> = ({
    onDismiss,
    lang,
    variantContent,
    onStartTrialNoCard,
    isLoading: externalLoading,
    onPurchaseSuccess
}) => {
    const [internalLoading, setInternalLoading] = useState(false);
    const loading = internalLoading || externalLoading;
    const [loadingPlans, setLoadingPlans] = useState(true);
    const [plans, setPlans] = useState<IAPProduct[]>([]);
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const t = TRANSLATIONS[lang];

    useEffect(() => {
        loadProducts();
    }, [lang]);

    const loadProducts = async () => {
        setLoadingPlans(true);
        setError(null);

        try {
            // Inicializa o serviço IAP
            await iapService.initialize();

            // Carrega os produtos
            const products = await iapService.loadProducts();
            setPlans(products);

            // Auto-seleciona o plano anual por padrão
            const defaultPlan = products.find(p => p.id === PRODUCT_IDS.YEARLY) || products[0];
            if (defaultPlan) {
                setSelectedPlanId(defaultPlan.id);
            }
        } catch (error: any) {
            console.error('❌ PAYWALL: Erro ao carregar produtos:', error);
            setError(error.message || 'Failed to load products');
        } finally {
            setLoadingPlans(false);
        }
    };

    const handlePurchase = async () => {
        if (!selectedPlanId) return;

        // Se não for plataforma nativa, mostra aviso
        if (!Capacitor.isNativePlatform()) {
            alert('In-App Purchase is only available on mobile devices (Android/iOS)');
            return;
        }

        setInternalLoading(true);
        setError(null);

        try {
            // Inicia a compra
            await iapService.purchase(selectedPlanId);

            // A validação acontece automaticamente no serviço
            // Quando aprovada, o onPurchaseSuccess será chamado
            onPurchaseSuccess();
        } catch (e: any) {
            console.error('❌ PAYWALL: Falha ao processar compra:', e);
            setError(e.message || 'Purchase failed');
        } finally {
            setInternalLoading(false);
        }
    };

    const handleRestorePurchases = async () => {
        setInternalLoading(true);
        setError(null);

        try {
            await iapService.restorePurchases();
            alert(t.paywall.restoreSuccess || 'Purchases restored successfully!');
            onPurchaseSuccess();
        } catch (e: any) {
            console.error('❌ PAYWALL: Falha ao restaurar compras:', e);
            setError(e.message || 'Restore failed');
        } finally {
            setInternalLoading(false);
        }
    };

    // Check if 7-day trial period has expired
    const isTrialExpired = auth.currentUser?.metadata?.creationTime
        ? (Date.now() - new Date(auth.currentUser.metadata.creationTime).getTime()) > 7 * 24 * 60 * 60 * 1000
        : false;

    const getProductName = (productId: string): string => {
        switch (productId) {
            case PRODUCT_IDS.MONTHLY:
                return t.paywall.plans.monthly || 'Monthly';
            case PRODUCT_IDS.YEARLY:
                return t.paywall.plans.yearly || 'Yearly';
            case PRODUCT_IDS.CREDITS_100:
                return '100 Credits';
            case PRODUCT_IDS.CREDITS_500:
                return '500 Credits';
            default:
                return productId;
        }
    };

    const isHighlightPlan = (productId: string): boolean => {
        return productId === PRODUCT_IDS.YEARLY;
    };

    return (
        <div className="fixed inset-0 z-[200] bg-[#061a14] text-white overflow-y-auto overscroll-none animate-in fade-in duration-500 font-sans flex flex-col">

            {/* Background & Overlay */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <img
                    src="https://images.unsplash.com/photo-1507692049790-de58293a469d?q=80&w=2070&auto=format&fit=crop"
                    className="w-full h-full object-cover opacity-30"
                    alt="Background"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061a14] via-[#061a14]/60 to-[#061a14]/40"></div>
            </div>

            {/* Close Button */}
            {onDismiss && (
                <button
                    onClick={onDismiss}
                    className="fixed right-4 z-[999] w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white/70 hover:text-white transition-all active:scale-95 border border-white/5 shadow-lg"
                    style={{ top: 'calc(2.5rem + env(safe-area-inset-top))' }}
                >
                    <i className="fa-solid fa-xmark text-xl"></i>
                </button>
            )}

            {/* Main Content Container */}
            <div className="relative z-10 w-full max-w-lg min-h-screen mx-auto px-6 py-12 flex flex-col justify-center items-center text-center pb-32">

                {/* Header Section */}
                <div className="space-y-3 mt-4">
                    <h1 className="text-3xl md:text-5xl font-black serif italic tracking-tight leading-none drop-shadow-2xl text-emerald-50">
                        {variantContent?.title || t.paywall.title}
                    </h1>
                    <div className="h-1 w-20 bg-emerald-500 mx-auto rounded-full opacity-80"></div>
                    <p className="text-emerald-100/80 text-sm md:text-base font-medium leading-relaxed max-w-xs mx-auto">
                        {variantContent?.subtitle || t.paywall.subtitle}
                    </p>
                </div>

                {/* Features */}
                <div className="flex flex-wrap justify-center gap-3 w-full py-4">
                    {t.paywall.features.slice(0, 4).map((feature: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 bg-emerald-950/40 px-4 py-2 rounded-full border border-emerald-500/20 backdrop-blur-md shadow-sm">
                            <i className={`fa-solid ${getFeatureIcon(idx)} text-emerald-400 text-xs`}></i>
                            <span className="text-xs font-bold text-emerald-100 tracking-wide">{feature}</span>
                        </div>
                    ))}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="w-full bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
                        <p className="text-red-200 text-sm">{error}</p>
                    </div>
                )}

                {/* Plans - Selectable with Radio Buttons */}
                <div className="w-full space-y-3 pb-4">
                    {loadingPlans ? (
                        <div className="flex flex-col items-center gap-3 text-emerald-500/50 py-8">
                            <i className="fa-solid fa-circle-notch fa-spin text-2xl"></i>
                            <span className="text-[10px] uppercase tracking-[0.2em]">{t.paywall.loading}</span>
                        </div>
                    ) : (
                        <>
                            <div className="flex flex-col gap-3 w-full items-center">
                                {plans.map((plan) => {
                                    const isSelected = selectedPlanId === plan.id;
                                    const isHighlight = isHighlightPlan(plan.id);

                                    return (
                                        <button
                                            key={plan.id}
                                            onClick={() => setSelectedPlanId(plan.id)}
                                            className={`relative w-full p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between group
                                            ${isSelected
                                                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-800 border-emerald-400 shadow-xl shadow-emerald-900/50 scale-[1.02] z-10'
                                                    : isHighlight
                                                        ? 'bg-white/5 border-emerald-500/30 hover:bg-white/10'
                                                        : 'bg-white/5 border-white/5 hover:bg-white/10'
                                                }`}
                                        >
                                            {/* Tag */}
                                            {isHighlight && (
                                                <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-amber-400 text-[#061a14] text-[8px] font-black uppercase tracking-[0.2em] px-3 py-0.5 rounded-full shadow-lg z-20">
                                                    {t.paywall.plans.bestOffer}
                                                </div>
                                            )}

                                            {/* Radio Button (Checkbox visual) */}
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all
                                                ${isSelected
                                                    ? 'border-white bg-white'
                                                    : 'border-white/30 bg-transparent'
                                                }`}
                                            >
                                                {isSelected && (
                                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-800 animate-in zoom-in duration-200"></div>
                                                )}
                                            </div>

                                            <div className="flex flex-col items-start flex-1 px-4">
                                                <span className={`text-[9px] font-black uppercase tracking-widest ${isSelected ? 'text-emerald-200' : 'text-emerald-500'}`}>
                                                    {getProductName(plan.id)}
                                                </span>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-xl font-bold text-white">{plan.price}</span>
                                                    <span className="text-[9px] text-white/50">
                                                        {plan.type === 'subscription' ? (plan.id === PRODUCT_IDS.MONTHLY ? t.paywall.plans.intervalMonth : t.paywall.plans.intervalYear) : ''}
                                                    </span>
                                                </div>
                                                {plan.id === PRODUCT_IDS.YEARLY && (
                                                    <span className="text-[8px] text-emerald-300 font-bold mt-0.5">{t.paywall.plans.save}</span>
                                                )}
                                            </div>

                                            {/* Selection Indicator */}
                                            <div className={`transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0'}`}>
                                                <i className="fa-solid fa-check text-white text-sm"></i>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* CTA Button */}
                            <button
                                onClick={() => {
                                    if (!isTrialExpired && onStartTrialNoCard) {
                                        onStartTrialNoCard();
                                    } else {
                                        handlePurchase();
                                    }
                                }}
                                disabled={!selectedPlanId || loading}
                                className="w-full mt-6 py-4 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95 border bg-gradient-to-r from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 border-amber-400/30 shadow-amber-900/40 text-[#061a14]"
                            >
                                {loading ? (
                                    <i className="fa-solid fa-circle-notch fa-spin"></i>
                                ) : (
                                    <>
                                        {!isTrialExpired
                                            ? t.paywall.startFreeTrial
                                            : t.paywall.subscribeNow}
                                        <i className="fa-solid fa-arrow-right ml-2 text-xs"></i>
                                    </>
                                )}
                            </button>

                            {/* Restore Purchases Button (apenas mobile) */}
                            {Capacitor.isNativePlatform() && (
                                <button
                                    onClick={handleRestorePurchases}
                                    disabled={loading}
                                    className="w-full mt-2 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-emerald-400 hover:text-emerald-300 transition-all disabled:opacity-50"
                                >
                                    {t.paywall.restorePurchases || 'Restore Purchases'}
                                </button>
                            )}
                        </>
                    )}
                </div>

                {/* Footer Security Badge */}
                <div className="flex flex-col items-center gap-2 opacity-40">
                    <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-emerald-100">
                        <i className="fa-solid fa-lock text-emerald-400"></i>
                        {t.paywall.securePayment}
                    </div>
                </div>

            </div>

            {/* Loader Overlay */}
            {loading && (
                <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center flex-col gap-6 animate-in fade-in">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center text-emerald-500 text-lg">
                            <i className="fa-solid fa-lock"></i>
                        </div>
                    </div>
                    <p className="text-emerald-400 text-xs font-black uppercase tracking-[0.3em] animate-pulse">
                        {t.paywall.processing || 'Processing...'}
                    </p>
                </div>
            )}
        </div>
    );
};

const getFeatureIcon = (index: number): string => {
    const icons = ['fa-book-open', 'fa-wand-magic-sparkles', 'fa-comments', 'fa-volume-high'];
    return icons[index] || 'fa-check';
};

export default Paywall;
