/**
 * Types para o fluxo de Onboarding
 */

export type OnboardingStep =
    | 'language'      // Seleção de idioma
    | 'age'           // Idade
    | 'interests'     // Interesses/Tags
    | 'religion'      // Religião
    | 'features'      // Tour de funcionalidades
    | 'paywall';      // Oferta premium

export interface UserOnboardingData {
    userId: string;
    language: 'pt-BR' | 'en' | 'es';
    age: number;
    ageRange?: string; // '18-25', '26-35', '36-45', '46-60', '60+'
    interests: string[]; // ['estudos', 'oracao', 'meditacao', 'comunidade', etc]
    religion: string; // 'catolica', 'evangelica', 'protestante', 'outra', 'nao_informado'
    completedAt: any; // Firebase timestamp
    onboardingVersion: string; // Para tracking de versões
    isCompleted?: boolean;
}

export interface OnboardingInterest {
    id: string;
    icon: string;
    label: {
        'pt-BR': string;
        'en': string;
        'es': string;
    };
}

export interface OnboardingReligion {
    id: string;
    label: {
        'pt-BR': string;
        'en': string;
        'es': string;
    };
}

export interface AppFeature {
    id: string;
    icon: string;
    title: {
        'pt-BR': string;
        'en': string;
        'es': string;
    };
    description: {
        'pt-BR': string;
        'en': string;
        'es': string;
    };
}
