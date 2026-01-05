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
        const nextStepName = steps[currentIndex + 1];

        console.log(`➡️ ONBOARDING - Avançando de "${currentStep}" para "${nextStepName}"`);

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

    // Renderizar step atual
    const renderStep = () => {
        console.log('🎨 ONBOARDING - Renderizando step:', currentStep);

        switch (currentStep) {
            case 'language':
                return <LanguageStep data={onboardingData} updateData={updateData} onNext={nextStep} />;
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

    return <div className="onboarding-flow">{renderStep()}</div>;
};

// ============================================
// STEP 1: LANGUAGE
// ============================================
const LanguageStep: React.FC<any> = ({ data, updateData, onNext }) => {
    const languages = [
        { code: 'pt-BR', flag: '🇧🇷', name: 'Português' },
        { code: 'en', flag: '🇺🇸', name: 'English' },
        { code: 'es', flag: '🇪🇸', name: 'Español' }
    ];

    return (
        <div className="fixed inset-0 z-[300] bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-white">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🌍</div>
                    <h1 className="text-3xl font-black mb-2">Choose your language</h1>
                    <p className="text-emerald-200">Escolha seu idioma | Elige tu idioma</p>
                </div>

                <div className="space-y-3">
                    {languages.map(lang => (
                        <button
                            key={lang.code}
                            onClick={() => {
                                updateData('language', lang.code);
                                setTimeout(onNext, 300);
                            }}
                            className="w-full p-5 rounded-2xl bg-white/10 hover:bg-white/20 border-2 border-white/20 hover:border-white/40 transition-all flex items-center gap-4"
                        >
                            <span className="text-4xl">{lang.flag}</span>
                            <span className="text-xl font-bold flex-1 text-left">{lang.name}</span>
                            <i className="fa-solid fa-arrow-right"></i>
                        </button>
                    ))}
                </div>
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
        'pt-BR': { title: 'Qual é a sua idade?', subtitle: 'Isso nos ajuda a personalizar sua experiência', button: 'Continuar' },
        'en': { title: 'What is your age?', subtitle: 'This helps us personalize your experience', button: 'Continue' },
        'es': { title: '¿Cuál es tu edad?', subtitle: 'Esto nos ayuda a personalizar tu experiencia', button: 'Continuar' }
    };

    const t = texts[lang as keyof typeof texts] || texts['pt-BR'];

    return (
        <div className="fixed inset-0 z-[300] bg-gradient-to-br from-purple-900 via-indigo-800 to-blue-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-white">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">🎂</div>
                    <h1 className="text-3xl font-black mb-2">{t.title}</h1>
                    <p className="text-purple-200">{t.subtitle}</p>
                </div>

                <div className="mb-8">
                    <div className="text-center mb-4">
                        <div className="text-6xl font-black text-white">{age}</div>
                    </div>
                    <input
                        type="range"
                        min="13"
                        max="100"
                        value={age}
                        onChange={(e) => setAge(parseInt(e.target.value))}
                        className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-sm text-white/60 mt-2">
                        <span>13</span>
                        <span>100</span>
                    </div>
                </div>

                <button
                    onClick={() => {
                        updateData('age', age);
                        onNext();
                    }}
                    className="w-full bg-white text-purple-900 font-bold py-4 rounded-2xl hover:bg-purple-100 transition-colors"
                >
                    {t.button}
                </button>
            </div>
        </div>
    );
};

// ============================================
// STEP 3: INTERESTS
// ============================================
const InterestsStep: React.FC<any> = ({ data, updateData, onNext, lang }) => {
    const [selected, setSelected] = useState<string[]>(data.interests || []);

    const texts = {
        'pt-BR': { title: 'O que você busca?', subtitle: 'Selecione seus interesses (mínimo 2)', button: 'Continuar' },
        'en': { title: 'What are you looking for?', subtitle: 'Select your interests (minimum 2)', button: 'Continue' },
        'es': { title: '¿Qué buscas?', subtitle: 'Selecciona tus intereses (mínimo 2)', button: 'Continuar' }
    };

    const t = texts[lang as keyof typeof texts] || texts['pt-BR'];

    const toggleInterest = (id: string) => {
        setSelected(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    return (
        <div className="fixed inset-0 z-[300] bg-gradient-to-br from-pink-900 via-rose-800 to-orange-900 flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-2xl w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-white my-8">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">✨</div>
                    <h1 className="text-3xl font-black mb-2">{t.title}</h1>
                    <p className="text-pink-200">{t.subtitle}</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
                    {ONBOARDING_INTERESTS.map(interest => (
                        <button
                            key={interest.id}
                            onClick={() => toggleInterest(interest.id)}
                            className={`p-4 rounded-2xl border-2 transition-all ${selected.includes(interest.id)
                                ? 'bg-white text-pink-900 border-white'
                                : 'bg-white/10 border-white/20 hover:bg-white/20'
                                }`}
                        >
                            <div className="text-3xl mb-2">{interest.icon}</div>
                            <div className="text-sm font-bold">{interest.label[lang as keyof typeof interest.label]}</div>
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => {
                        updateData('interests', selected);
                        onNext();
                    }}
                    disabled={selected.length < 2}
                    className="w-full bg-white text-pink-900 font-bold py-4 rounded-2xl hover:bg-pink-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {t.button} {selected.length >= 2 && `(${selected.length})`}
                </button>
            </div>
        </div>
    );
};

// ============================================
// STEP 4: RELIGION
// ============================================
const ReligionStep: React.FC<any> = ({ data, updateData, onNext, lang }) => {
    const texts = {
        'pt-BR': { title: 'Qual é a sua religião?', subtitle: 'Isso nos ajuda a personalizar o conteúdo' },
        'en': { title: 'What is your religion?', subtitle: 'This helps us personalize the content' },
        'es': { title: '¿Cuál es tu religión?', subtitle: 'Esto nos ayuda a personalizar el contenido' }
    };

    const t = texts[lang as keyof typeof texts] || texts['pt-BR'];

    return (
        <div className="fixed inset-0 z-[300] bg-gradient-to-br from-amber-900 via-yellow-800 to-orange-900 flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-white my-8">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">⛪</div>
                    <h1 className="text-3xl font-black mb-2">{t.title}</h1>
                    <p className="text-amber-200">{t.subtitle}</p>
                </div>

                <div className="space-y-3">
                    {ONBOARDING_RELIGIONS.map(religion => (
                        <button
                            key={religion.id}
                            onClick={() => {
                                updateData('religion', religion.id);
                                setTimeout(onNext, 300);
                            }}
                            className="w-full p-4 rounded-2xl bg-white/10 hover:bg-white/20 border-2 border-white/20 hover:border-white/40 transition-all text-left flex items-center justify-between"
                        >
                            <span className="font-bold">{religion.label[lang as keyof typeof religion.label]}</span>
                            <i className="fa-solid fa-arrow-right"></i>
                        </button>
                    ))}
                </div>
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
        'pt-BR': { title: 'Conheça o DivineVerse', next: 'Próximo', finish: 'Começar' },
        'en': { title: 'Meet DivineVerse', next: 'Next', finish: 'Get Started' },
        'es': { title: 'Conoce DivineVerse', next: 'Siguiente', finish: 'Comenzar' }
    };

    const t = texts[lang as keyof typeof texts] || texts['pt-BR'];
    const feature = APP_FEATURES[currentFeature];

    const handleNext = () => {
        if (currentFeature < APP_FEATURES.length - 1) {
            setCurrentFeature(prev => prev + 1);
        } else {
            onNext();
        }
    };

    return (
        <div className="fixed inset-0 z-[300] bg-gradient-to-br from-cyan-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
            <div className="max-w-lg w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-white">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-black mb-6">{t.title}</h2>
                    <div className="text-8xl mb-6">{feature.icon}</div>
                    <h3 className="text-3xl font-black mb-4">{feature.title[lang as keyof typeof feature.title]}</h3>
                    <p className="text-xl text-cyan-200">{feature.description[lang as keyof typeof feature.description]}</p>
                </div>

                <div className="flex gap-2 justify-center mb-6">
                    {APP_FEATURES.map((_, idx) => (
                        <div
                            key={idx}
                            className={`h-2 rounded-full transition-all ${idx === currentFeature ? 'w-8 bg-white' : 'w-2 bg-white/30'
                                }`}
                        />
                    ))}
                </div>

                <button
                    onClick={handleNext}
                    className="w-full bg-white text-cyan-900 font-bold py-4 rounded-2xl hover:bg-cyan-100 transition-colors"
                >
                    {currentFeature < APP_FEATURES.length - 1 ? t.next : t.finish}
                </button>
            </div>
        </div>
    );
};

export default OnboardingFlow;
