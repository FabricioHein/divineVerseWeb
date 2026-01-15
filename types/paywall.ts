import { Language } from '../types';

// Etapas do usuário
export type UserStage =
    | 'new_member'           // Novo usuário (primeiros 3 dias)
    | 'engaged_member'       // Usuário engajado (usa regularmente)
    | 'feature_limit_reached' // Atingiu limite de features gratuitas
    | 'returning_member'     // Usuário que voltou após inatividade
    | 'high_engagement';     // Usuário muito ativo

// Variantes A/B
export type PaywallVariant = 'A' | 'B';

// Eventos de tracking
export type PaywallEvent = 'view' | 'subscribe' | 'dismiss';

// Configuração de um paywall
export interface PaywallConfig {
    id: string;
    name: string;
    variant: PaywallVariant;
    targetStages: UserStage[];
    priority: number; // Maior = mais prioritário
    content: {
        [key in Language]: {
            title: string;
            subtitle: string;
            description?: string;
            features: string[];
            cta: string;
            dismissText?: string;
        };
    };
    design: {
        theme: 'dark' | 'light' | 'gradient';
        accentColor: string;
        showTimer?: boolean;
        showDiscount?: boolean;
        layout: 'vertical' | 'horizontal' | 'card' | 'minimal' | 'premium';
    };
}

// Evento de tracking do paywall
export interface PaywallTrackingEvent {
    userId: string;
    paywallId: string;
    userStage: UserStage;
    variant: PaywallVariant;
    event: PaywallEvent;
    timestamp: any; // Firebase serverTimestamp
    metadata?: {
        sessionDuration?: number;
        previousPaywalls?: string[];
        planSelected?: string;
    };
}

// Estatísticas de um paywall
export interface PaywallStats {
    paywallId: string;
    variant: PaywallVariant;
    views: number;
    subscribes: number;
    dismisses: number;
    conversionRate: number;
    lastUpdated: any;
}

// Props do componente Paywall
export interface PaywallComponentProps {
    config: PaywallConfig;
    userStage: UserStage;
    lang: Language;
    onDismiss?: () => void;
    onPurchaseSuccess: () => void;
    onLogout?: () => void;
}
