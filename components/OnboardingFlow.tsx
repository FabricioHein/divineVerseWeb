import React, { useState } from 'react';
import { Language } from '../types';
import { OnboardingStep, UserOnboardingData } from '../types/onboarding';
import { OnboardingService } from '../services/onboardingService';
import { ONBOARDING_INTERESTS, ONBOARDING_RELIGIONS, APP_FEATURES } from '../config/onboardingConfig';
import { PaywallService } from '../services/paywallService';
import PaywallManager from './paywall/PaywallManager';
import { PAYWALL_CONFIGS } from '../config/paywallConfigs';

interface OnboardingFlowProps {
    userId: string;
    onComplete: (data: UserOnboardingData) => void;
}

// Background Theme - Dark Premium with subtle green accent
const BG_THEME = "bg-[#040f0b] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/40 via-[#061a14] to-black";
// Card Style - Glassmorphism refinado com borda brilhante sutil
const CARD_STYLE = "bg-[#0a261d]/80 backdrop-blur-xl rounded-[2.5rem] border border-emerald-500/30 shadow-[0_0_50px_-12px_rgba(16,185,129,0.25)] p-6 md:p-8 w-full max-w-md mx-auto relative overflow-hidden ring-1 ring-white/10";
// Typography
const TITLE_STYLE = "text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-emerald-50 to-emerald-200 mb-3 font-serif italic text-center drop-shadow-sm";
const SUBTITLE_STYLE = "text-emerald-100/60 text-center mb-8 text-sm md:text-base font-medium tracking-wide uppercase px-4";

// Icon Wrapper Style - Container brilhante para emojis/ícones
const ICON_WRAPPER = "w-20 h-20 mx-auto bg-gradient-to-br from-[#0f392b] to-[#061a14] rounded-3xl flex items-center justify-center text-4xl mb-6 shadow-lg shadow-emerald-500/20 border border-emerald-500/20 ring-4 ring-emerald-500/5";

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ userId, onComplete }) => {
    const [currentStep, setCurrentStep] = useState<OnboardingStep>('language');
    const [onboardingData, setOnboardingData] = useState<Partial<UserOnboardingData>>({
        userId,
        language: 'pt-BR',
        interests: [],
        age: 0,
        religion: ''
    });

    // Log quando o step muda
    React.useEffect(() => {
        console.log('🎯 ONBOARDING - Step atual:', currentStep);
        console.log('📊 ONBOARDING - Dados:', onboardingData);
    }, [currentStep, onboardingData]);

    const updateData = (key: keyof UserOnboardingData, value: any) => {
        console.log(`📝 ONBOARDING - Atualizando ${key}:`, value);
        setOnboardingData(prev => ({ ...prev, [key]: value }));
    };

    const nextStep = () => {
        const steps: OnboardingStep[] = ['language', 'age', 'interests', 'religion', 'features', 'paywall'];
        const currentIndex = steps.indexOf(currentStep);
        if (currentIndex < steps.length - 1) {
            setCurrentStep(steps[currentIndex + 1]);
        }
    };

    const handleComplete = async () => {
        try {
            console.log('💾 ONBOARDING - Salvando dados no Firebase...');
            await OnboardingService.saveOnboardingData(onboardingData);
            console.log('✅ ONBOARDING - Dados salvos com sucesso:', onboardingData);
            onComplete(onboardingData as UserOnboardingData);
        } catch (error) {
            console.error('❌ ONBOARDING - Erro ao salvar:', error);
        }
    };

    const handleLanguageSelect = (langCode: string) => {
        console.log(`🌍 ONBOARDING - Idioma selecionado: ${langCode}`);
        // Atualiza idioma e avança para o próximo step atomicamente
        setOnboardingData(prev => ({ ...prev, language: langCode }));
        setCurrentStep('age');
    };

    // Renderizar step atual
    const renderStep = () => {
        console.log('🎨 ONBOARDING - Renderizando step:', currentStep);
        console.log('🗣️ ONBOARDING - Idioma atual no render:', onboardingData.language);

        switch (currentStep) {
            case 'language':
                return <LanguageStep onSelect={handleLanguageSelect} />;
            case 'age':
                return <AgeStep data={onboardingData} updateData={updateData} onNext={nextStep} lang={onboardingData.language!} />;
            case 'interests':
                return <InterestsStep data={onboardingData} updateData={updateData} onNext={nextStep} lang={onboardingData.language!} />;
            case 'religion':
                return <ReligionStep data={onboardingData} updateData={updateData} onNext={nextStep} lang={onboardingData.language!} />;
            case 'features':
                return <FeaturesStep data={onboardingData} onNext={nextStep} lang={onboardingData.language!} />;
            case 'paywall':
                console.log('💎 ONBOARDING - Exibindo paywall (último step)');
                // Buscar paywall para novos membros
                const paywallConfig = PAYWALL_CONFIGS.find(p => p.id === 'welcome_premium');
                if (!paywallConfig) {
                    console.warn('⚠️ ONBOARDING - Paywall config não encontrado, completando...');
                    handleComplete();
                    return null;
                }
                return (
                    <PaywallManager
                        config={paywallConfig}
                        userStage="new_member"
                        lang={onboardingData.language! as Language}
                        onDismiss={handleComplete}
                        onPurchaseSuccess={handleComplete}
                    />
                );
            default:
                console.error('❌ ONBOARDING - Step desconhecido:', currentStep);
                return null;
        }
    };

    return <div className={`onboarding-flow fixed inset-0 z-[100] ${BG_THEME} overflow-y-auto`}>
        <div className="min-h-screen w-full flex items-center justify-center p-4 py-8 md:p-6 lg:p-8">
            {renderStep()}
        </div>
    </div>;
};

// ============================================
// STEP 1: LANGUAGE - Initial in English
// ============================================
const LanguageStep: React.FC<{ onSelect: (lang: string) => void }> = ({ onSelect }) => {
    const languages = [
        { code: 'en', flag: '🇺🇸', name: 'English', sub: 'Default' },
        { code: 'pt-BR', flag: '🇧🇷', name: 'Português', sub: 'Brasil' },
        { code: 'es', flag: '🇪🇸', name: 'Español', sub: 'Español' }
    ];

    return (
        <div className={CARD_STYLE}>
            {/* Efeitos de Luz de Fundo */}
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/20 rounded-full blur-[80px] animate-pulse"></div>
            <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-amber-500/10 rounded-full blur-[80px]"></div>

            <div className="text-center mb-10 relative z-10">
                <div className={`${ICON_WRAPPER} !w-24 !h-24`}>
                    <span className="drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">🌍</span>
                </div>
                <h1 className={TITLE_STYLE}>Welcome</h1>
                <p className={SUBTITLE_STYLE}>Select your language to begin your spiritual journey</p>
            </div>

            <div className="space-y-4 relative z-10">
                {languages.map(lang => (
                    <button
                        key={lang.code}
                        onClick={() => onSelect(lang.code)}
                        className="w-full p-4 rounded-2xl bg-gradient-to-r from-emerald-950/80 to-[#0a261d] hover:from-emerald-900 hover:to-emerald-800 border border-emerald-500/20 hover:border-emerald-500/60 transition-all flex items-center gap-5 group active:scale-[0.98] shadow-lg hover:shadow-emerald-900/50"
                    >
                        <span className="text-4xl filter drop-shadow-md grayscale-[0.3] group-hover:grayscale-0 transition-all duration-500">{lang.flag}</span>
                        <div className="flex-1 text-left">
                            <span className="block text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">{lang.name}</span>
                            <span className="block text-xs font-medium text-emerald-500/60 uppercase tracking-wider">{lang.sub}</span>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                            <i className="fa-solid fa-chevron-right text-emerald-500 text-xs group-hover:text-white"></i>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

// ============================================
// STEP 2: AGE
// ============================================
const AgeStep: React.FC<any> = ({ data, updateData, onNext, lang }) => {
    const [age, setAge] = useState(data.age || 25);
    const texts = {
        'pt-BR': { title: 'Sua Idade', subtitle: 'Para personalizar sua jornada', button: 'Continuar' },
        'en': { title: 'Your Age', subtitle: 'To personalize your journey', button: 'Continue' },
        'es': { title: 'Tu Edad', subtitle: 'Para personalizar tu viaje', button: 'Continuar' }
    };
    const t = texts[lang as keyof typeof texts] || texts['en']; // Default to EN if undefined

    return (
        <div className={CARD_STYLE}>
            <div className="text-center mb-8 relative z-10">
                <div className={ICON_WRAPPER}>🎂</div>
                <h1 className={TITLE_STYLE}>{t.title}</h1>
                <p className={SUBTITLE_STYLE}>{t.subtitle}</p>
            </div>

            <div className="mb-12 relative z-10 px-4">
                <div className="text-center mb-8 relative">
                    <span className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-emerald-400 drop-shadow-2xl font-serif italic">
                        {age}
                    </span>
                </div>

                <input
                    type="range"
                    min="13"
                    max="100"
                    value={age}
                    onChange={(e) => setAge(parseInt(e.target.value))}
                    className="w-full h-3 bg-emerald-950/80 rounded-full appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 ring-1 ring-emerald-500/30"
                />
                <div className="flex justify-between text-[10px] font-black text-emerald-600 mt-4 uppercase tracking-[0.2em]">
                    <span>13</span>
                    <span>100+</span>
                </div>
            </div>

            <button
                onClick={() => { updateData('age', age); onNext(); }}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] hover:from-emerald-500 hover:to-emerald-400 shadow-xl shadow-emerald-500/25 transition-all active:scale-[0.98] ring-1 ring-white/20"
            >
                {t.button}
            </button>
        </div>
    );
};

// ============================================
// STEP 3: INTERESTS
// ============================================
const InterestsStep: React.FC<any> = ({ data, updateData, onNext, lang }) => {
    const [selected, setSelected] = useState<string[]>(data.interests || []);
    const texts = {
        'pt-BR': { title: 'Foco Principal', subtitle: 'O que você busca? (Mín. 2)', button: 'Continuar' },
        'en': { title: 'Main Focus', subtitle: 'What are you looking for? (Min. 2)', button: 'Continue' },
        'es': { title: 'Enfoque Principal', subtitle: '¿Qué buscas? (Mín. 2)', button: 'Continuar' }
    };
    const t = texts[lang as keyof typeof texts] || texts['en'];

    const toggleInterest = (id: string) => {
        setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    return (
        <div className="bg-[#0a261d]/90 backdrop-blur-xl rounded-[2.5rem] border border-emerald-500/20 shadow-2xl p-6 w-full max-w-2xl mx-auto flex flex-col h-[85vh] md:h-auto overflow-hidden">
            <div className="text-center mb-6 flex-shrink-0 pt-4">
                <h1 className={TITLE_STYLE}>{t.title}</h1>
                <p className={SUBTITLE_STYLE}>{t.subtitle}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6 overflow-y-auto flex-grow custom-scrollbar pr-2 pb-2">
                {ONBOARDING_INTERESTS.map(interest => (
                    <button
                        key={interest.id}
                        onClick={() => toggleInterest(interest.id)}
                        className={`p-4 rounded-3xl border transition-all flex flex-col items-center justify-center text-center gap-3 aspect-[4/3] group relative overflow-hidden ${selected.includes(interest.id)
                            ? 'bg-gradient-to-br from-emerald-600 to-emerald-800 text-white border-emerald-400 shadow-lg shadow-emerald-500/30'
                            : 'bg-emerald-950/40 border-emerald-500/10 text-emerald-100 hover:bg-emerald-900/60 hover:border-emerald-500/30'
                            }`}
                    >
                        <div className={`text-3xl transition-transform duration-300 ${selected.includes(interest.id) ? 'scale-110' : 'group-hover:scale-110 opacity-70'}`}>
                            {interest.icon}
                        </div>
                        <div className="text-xs md:text-sm font-bold leading-tight z-10">{interest.label[lang as keyof typeof interest.label]}</div>

                        {/* Glow Effect on Selected */}
                        {selected.includes(interest.id) && <div className="absolute inset-0 bg-emerald-400/20 blur-xl"></div>}
                    </button>
                ))}
            </div>

            <button
                onClick={() => { updateData('interests', selected); onNext(); }}
                disabled={selected.length < 2}
                className="w-full py-5 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:from-emerald-500 hover:to-emerald-400 shadow-xl shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex-shrink-0 active:scale-[0.98]"
            >
                {t.button} {selected.length >= 2 && `(${selected.length})`}
            </button>
        </div>
    );
};

// ============================================
// STEP 4: RELIGION
// ============================================
const ReligionStep: React.FC<any> = ({ data, updateData, onNext, lang }) => {
    const texts = {
        'pt-BR': { title: 'Sua Fé', subtitle: 'Para conteúdo mais relevante' },
        'en': { title: 'Your Faith', subtitle: 'For more relevant content' },
        'es': { title: 'Tu Fe', subtitle: 'Para contenido más relevante' }
    };
    const t = texts[lang as keyof typeof texts] || texts['en'];

    return (
        <div className={CARD_STYLE}>
            <div className="text-center mb-8 relative z-10">
                <div className={ICON_WRAPPER}>⛪</div>
                <h1 className={TITLE_STYLE}>{t.title}</h1>
                <p className={SUBTITLE_STYLE}>{t.subtitle}</p>
            </div>

            <div className="space-y-3 relative z-10 max-h-[50vh] overflow-y-auto custom-scrollbar pr-1">
                {ONBOARDING_RELIGIONS.map(religion => (
                    <button
                        key={religion.id}
                        onClick={() => { updateData('religion', religion.id); setTimeout(onNext, 300); }}
                        className="w-full p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 to-[#0a261d] hover:from-emerald-900 hover:to-emerald-800 border border-emerald-500/10 hover:border-emerald-500/40 transition-all text-left flex items-center justify-between group active:scale-[0.98]"
                    >
                        <span className="font-bold text-white/90 group-hover:text-emerald-300 transition-colors pl-2">{religion.label[lang as keyof typeof religion.label]}</span>
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-emerald-500/20 transition-all">
                            <i className="fa-solid fa-chevron-right text-emerald-500/40 group-hover:text-emerald-400"></i>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

// ============================================
// STEP 5: FEATURES TOUR
// ============================================
const FeaturesStep: React.FC<any> = ({ onNext, lang }) => {
    const [currentFeature, setCurrentFeature] = useState(0);
    const texts = {
        'pt-BR': { title: 'Descubra', next: 'Próximo', finish: 'Começar Agora' },
        'en': { title: 'Discover', next: 'Next', finish: 'Start Now' },
        'es': { title: 'Descubre', next: 'Siguiente', finish: 'Empezar Ahora' }
    };
    const t = texts[lang as keyof typeof texts] || texts['en'];
    const feature = APP_FEATURES[currentFeature];

    const handleNext = () => {
        if (currentFeature < APP_FEATURES.length - 1) { setCurrentFeature(prev => prev + 1); } else { onNext(); }
    };

    return (
        <div className={CARD_STYLE}>
            <div className="text-center mb-8 relative z-10">
                <h2 className="text-amber-400 font-bold uppercase tracking-[0.3em] text-[10px] mb-6 animate-pulse">{t.title}</h2>

                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-emerald-500 to-teal-500 rounded-[2rem] flex items-center justify-center text-6xl mb-8 shadow-2xl shadow-emerald-500/40 text-white animate-in zoom-in duration-500 ring-4 ring-emerald-500/20" key={currentFeature}>
                    <div className="drop-shadow-lg">{feature.icon}</div>
                </div>

                <h3 className="text-3xl font-black text-white mb-4 min-h-[4rem] flex items-center justify-center font-serif italic leading-tight px-4">
                    {feature.title[lang as keyof typeof feature.title]}
                </h3>

                <p className="text-emerald-200/70 text-sm min-h-[3rem] leading-relaxed px-4 font-medium">
                    {feature.description[lang as keyof typeof feature.description]}
                </p>
            </div>

            <div className="flex gap-2 justify-center mb-8">
                {APP_FEATURES.map((_, idx) => (
                    <div key={idx} className={`h-1.5 rounded-full transition-all duration-500 ${idx === currentFeature ? 'w-8 bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]' : 'w-2 bg-emerald-900/50'}`} />
                ))}
            </div>

            <button
                onClick={handleNext}
                className="w-full py-4 bg-white text-emerald-950 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-50 shadow-xl shadow-white/10 transition-all active:scale-[0.98]"
            >
                {currentFeature < APP_FEATURES.length - 1 ? t.next : t.finish}
            </button>
        </div>
    );
};

export default OnboardingFlow;
