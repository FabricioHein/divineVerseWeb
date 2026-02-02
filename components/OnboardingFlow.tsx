import React, { useState } from 'react';
import { OnboardingStep, UserOnboardingData } from '../types/onboarding';
import { OnboardingService } from '../services/onboardingService';
import { ONBOARDING_INTERESTS, ONBOARDING_RELIGIONS, APP_FEATURES } from '../config/onboardingConfig';
import Paywall from './Paywall'; // Reutilizando o componente Paywall.tsx oficial
import { Language } from '../types';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

interface OnboardingFlowProps {
    userId: string;
    onComplete: (data: UserOnboardingData) => void;
}

const BG_THEME = "bg-[#061a14]";

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ userId, onComplete }) => {
    const [currentStep, setCurrentStep] = useState<OnboardingStep>('language');
    const [data, setData] = useState<Partial<UserOnboardingData>>({
        userId,
        language: 'pt-BR',
        interests: [],
        age: 25,
        religion: ''
    });

    const updateData = (key: keyof UserOnboardingData, value: any) => {
        setData(prev => ({ ...prev, [key]: value }));
    };

    const nextStep = () => {
        const steps: OnboardingStep[] = ['language', 'age', 'interests', 'religion', 'features', 'paywall'];
        const currentIndex = steps.indexOf(currentStep);
        if (currentIndex < steps.length - 1) {
            setCurrentStep(steps[currentIndex + 1]);
        }
    };

    // Salva no banco e finaliza
    // Salva no banco e finaliza
    const [isSaving, setIsSaving] = useState(false);

    // Salva no banco e finaliza
    const handleComplete = async () => {
        if (isSaving) return;
        setIsSaving(true);

        try {
            console.log("💾 Salvando onboarding no Firebase...");
            const userRef = doc(db, 'users', userId);

            // Wait for save to complete BEFORE updating state/UI
            await setDoc(userRef, {
                onboarding: {
                    ...data,
                    completedAt: serverTimestamp(),
                    isCompleted: true
                },
                prefs: {
                    // Update main prefs too
                    language: data.language,
                    // Default values if missing from onboarding
                    focus: 'SPIRITUAL_GROWTH',
                    experience: 'BEGINNER'
                }
            }, { merge: true });

            console.log("✅ Onboarding salvo com sucesso!");

            // Pequeno delay para garantir propagação se necessário
            setTimeout(() => {
                onComplete(data as UserOnboardingData);
            }, 500);

        } catch (error) {
            console.error("❌ Erro crítico ao salvar onboarding:", error);
            setIsSaving(false);
            // Fallback: Tenta completar localmente mesmo se falhar no banco (para não travar o user)
            // Mas idealmente mostraria um alerta
            alert("Erro de conexão. Tente novamente.");
        }
    };

    const renderContent = () => {
        switch (currentStep) {
            case 'language':
                return <LanguageStep onSelect={(lang) => { updateData('language', lang); nextStep(); }} />;
            case 'age':
                return <AgeStep age={data.age} onChange={(val: number) => updateData('age', val)} onNext={nextStep} lang={data.language} />;
            case 'interests':
                return <InterestsStep selected={data.interests || []} onToggle={(id: string) => {
                    const current = data.interests || [];
                    const updated = current.includes(id) ? current.filter(i => i !== id) : [...current, id];
                    updateData('interests', updated);
                }} onNext={nextStep} lang={data.language} />;
            case 'religion':
                return <ReligionStep onSelect={(rel: string) => { updateData('religion', rel); nextStep(); }} lang={data.language} />;
            case 'features':
                return <FeaturesStep onNext={nextStep} lang={data.language} />;
            case 'paywall':
                return (
                    <Paywall
                        lang={data.language as Language}
                        onDismiss={handleComplete} // Fechar onboarding = completar
                        onPurchaseSuccess={handleComplete}
                        onStartTrialNoCard={handleComplete}
                        variantContent={{
                            title: data.language === 'pt-BR' ? "Oferta de Boas-vindas" : (data.language === 'es' ? "Oferta de Bienvenida" : "Welcome Offer"),
                            subtitle: data.language === 'pt-BR' ? "Comece seu teste de 7 dias grátis com acesso total." : (data.language === 'es' ? "Comienza tu prueba de 7 días gratis con acceso total." : "Start your 7-day free trial with full access."),
                            cta: ""
                        }}
                        isLoading={isSaving}
                    />
                );
            default:
                return null;
        }
    };

    // Se for Paywall, renderiza sem o wrapper padrão do onboarding para usar o layout full-screen do componente
    if (currentStep === 'paywall') {
        return renderContent();
    }

    // Layout Padrão para os passos anteriores (Mobile First, Sem Scroll)
    return (
        <div className={`fixed inset-0 z-[200] ${BG_THEME} text-white font-sans flex flex-col overflow-y-auto overscroll-none`}>
            {/* Background Image Comum a todos steps */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <img
                    src="https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=2070&auto=format&fit=crop"
                    className="w-full h-full object-cover opacity-20"
                    alt="bg"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061a14] via-[#061a14]/80 to-[#061a14]/50"></div>
            </div>

            {/* Content Container */}
            <div
                className="relative z-10 flex-grow flex flex-col min-h-full items-center justify-center p-6 pb-24 md:p-12 w-full max-w-lg mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500"
                style={{ paddingTop: 'calc(4rem + env(safe-area-inset-top))' }}
            >
                {renderContent()}
            </div>

            {/* Progress Dots (Positioned absolute at bottom to stay visible or relative if scrolling) */}
            <div className="fixed bottom-8 left-0 right-0 z-20 flex gap-2 justify-center opacity-30 pointer-events-none">
                {['language', 'age', 'interests', 'religion', 'features'].map((s, i) => (
                    <div key={i} className={`w-1.5 h-1.5 rounded-full ${s === currentStep ? 'bg-white' : 'bg-white/30'}`}></div>
                ))}
            </div>
        </div>
    );
};

// --- Sub-components (Compact & Mobile Optimized) ---

const LanguageStep = ({ onSelect }: { onSelect: (l: string) => void }) => (
    <div className="w-full space-y-8 text-center flex flex-col justify-center h-full">
        <div className="space-y-2">
            <span className="text-4xl">👋</span>
            <h2 className="text-3xl font-black serif italic">Welcome</h2>
            <p className="text-emerald-200/60 text-sm">Select your language</p>
        </div>
        <div className="space-y-3 w-full">
            {[
                { code: 'en', flag: '🇺🇸', label: 'English' },
                { code: 'pt-BR', flag: '🇧🇷', label: 'Português' },
                { code: 'es', flag: '🇪🇸', label: 'Español' }
            ].map((l) => (
                <button key={l.code} onClick={() => onSelect(l.code)}
                    className="w-full p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl flex items-center gap-4 transition-all active:scale-95 group">
                    <span className="text-2xl">{l.flag}</span>
                    <span className="font-bold text-lg group-hover:text-emerald-400 transition-colors">{l.label}</span>
                    <i className="fa-solid fa-chevron-right ml-auto text-white/20"></i>
                </button>
            ))}
        </div>
    </div>
);

const AgeStep = ({ age, onChange, onNext, lang }: any) => {
    const t: any = {
        'pt-BR': { t: 'Sua Idade', s: 'Para personalizar sua experiência', b: 'Continuar' },
        'en': { t: 'Your Age', s: 'To personalize your experience', b: 'Continue' },
        'es': { t: 'Tu Edad', s: 'Para personalizar tu experiencia', b: 'Continuar' }
    }[lang] || { t: 'Your Age' };

    return (
        <div className="w-full space-y-12 text-center flex flex-col justify-center h-full">
            <div className="space-y-2">
                <span className="text-4xl text-emerald-500">🎂</span>
                <h2 className="text-3xl font-black serif italic">{t.t}</h2>
                <p className="text-emerald-200/60 text-sm">{t.s}</p>
            </div>

            <div className="space-y-8 w-full max-w-xs mx-auto">
                <div className="relative">
                    <select
                        value={age}
                        onChange={(e) => onChange(Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 text-white rounded-2xl py-4 px-6 text-lg font-bold focus:outline-none focus:border-emerald-500/50 focus:bg-white/10 transition-all appearance-none text-center cursor-pointer hover:bg-white/10 shadow-lg"
                    >
                        {Array.from({ length: 88 }, (_, i) => i + 13).map((a) => (
                            <option key={a} value={a} className="bg-[#061a14] text-white py-2">
                                {a} {lang === 'pt-BR' ? 'anos' : (lang === 'es' ? 'años' : 'years')}
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-500">
                        <i className="fa-solid fa-chevron-down"></i>
                    </div>
                </div>
            </div>

            <button onClick={onNext} className="w-full py-4 bg-emerald-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-500 transition-all shadow-lg active:scale-95">
                {t.b}
            </button>
        </div>
    );
};

const InterestsStep = ({ selected, onToggle, onNext, lang }: any) => {
    const t: any = {
        'pt-BR': { t: 'Seus Interesses', s: 'Escolha pelo menos 2', b: 'Continuar' },
        'en': { t: 'Your Interests', s: 'Choose at least 2', b: 'Continue' },
        'es': { t: 'Tus Intereses', s: 'Elige al menos 2', b: 'Continuar' }
    }[lang] || { t: 'Interests' };

    return (
        <div className="w-full h-full flex flex-col">
            <div className="text-center mb-6 shrink-0 pt-4">
                <h2 className="text-2xl font-black serif italic">{t.t}</h2>
                <p className="text-emerald-200/60 text-xs">{t.s}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 flex-1 min-h-0 content-center">
                {ONBOARDING_INTERESTS.slice(0, 6).map((i: any) => (
                    <button key={i.id} onClick={() => onToggle(i.id)}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${selected.includes(i.id)
                            ? 'bg-emerald-600 border-emerald-500 shadow-lg'
                            : 'bg-white/5 border-white/5 text-white/50 hover:bg-white/10'}`}>
                        <span className="text-2xl">{i.icon}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wide">{i.label[lang] || i.label['en']}</span>
                    </button>
                ))}
            </div>

            <button onClick={onNext} disabled={selected.length < 2}
                className="w-full py-4 mt-6 bg-emerald-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-500 transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0">
                {t.b}
            </button>
        </div>
    );
};

const ReligionStep = ({ onSelect, lang }: any) => {
    const t: any = {
        'pt-BR': { t: 'Sua Fé', s: 'Para conteúdo relevante' },
        'en': { t: 'Your Faith', s: 'For relevant content' },
        'es': { t: 'Tu Fe', s: 'Para contenido relevante' }
    }[lang] || { t: 'Faith' };

    return (
        <div className="w-full h-full flex flex-col justify-center space-y-8">
            <div className="text-center space-y-2">
                <h2 className="text-3xl font-black serif italic">{t.t}</h2>
                <p className="text-emerald-200/60 text-sm">{t.s}</p>
            </div>

            <div className="space-y-2">
                {ONBOARDING_RELIGIONS.map((r: any) => (
                    <button key={r.id} onClick={() => onSelect(r.id)}
                        className="w-full p-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl flex items-center justify-between transition-all active:scale-95 group">
                        <span className="font-bold text-sm text-emerald-100 group-hover:text-white">{r.label[lang] || r.label['en']}</span>
                        <i className="fa-solid fa-chevron-right text-white/20"></i>
                    </button>
                ))}
            </div>
        </div>
    );
};

const FeaturesStep = ({ onNext, lang }: any) => {
    const [idx, setIdx] = useState(0);
    const feature = APP_FEATURES[idx];

    const t: any = {
        'pt-BR': { n: 'Próximo', f: 'Começar' },
        'en': { n: 'Next', f: 'Start' },
        'es': { n: 'Siguiente', f: 'Comenzar' }
    }[lang] || { n: 'Next' };

    const handleNext = () => {
        if (idx < APP_FEATURES.length - 1) setIdx(idx + 1);
        else onNext();
    };

    return (
        <div className="w-full h-full flex flex-col justify-center items-center text-center space-y-8">
            <div key={idx} className="space-y-6 animate-in fade-in slide-in-from-right duration-300">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl flex items-center justify-center text-4xl shadow-2xl shadow-emerald-500/30">
                    {feature.icon}
                </div>
                <h2 className="text-2xl font-black serif italic">{feature.title[lang] || feature.title['en']}</h2>
                <p className="text-emerald-200/70 text-sm leading-relaxed max-w-xs mx-auto">
                    {feature.description[lang] || feature.description['en']}
                </p>
            </div>

            <div className="flex gap-2">
                {APP_FEATURES.map((_, i) => (
                    <div key={i} className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-6 bg-emerald-400' : 'w-2 bg-white/20'}`} />
                ))}
            </div>

            <button onClick={handleNext} className="w-full py-4 bg-white text-emerald-950 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-50 transition-all shadow-lg active:scale-95">
                {idx < APP_FEATURES.length - 1 ? t.n : t.f}
            </button>
        </div>
    );
};

export default OnboardingFlow;
