/**
 * Sistema de Paywalls - Exports
 * 
 * Importação centralizada de todos os componentes, hooks e serviços do sistema de paywalls
 */

// Componentes
export { default as PaywallManager } from './components/paywall/PaywallManager';
export { default as PaywallWelcome } from './components/paywall/PaywallWelcome';
export { default as PaywallFeatureUnlock } from './components/paywall/PaywallFeatureUnlock';
export { default as PaywallPowerUser } from './components/paywall/PaywallPowerUser';
export { default as PaywallWelcomeBack } from './components/paywall/PaywallWelcomeBack';
export { default as PaywallSimple } from './components/paywall/PaywallSimple';
export { default as PaywallExample } from './components/PaywallExample';

// Hooks
export { usePaywall } from './hooks/usePaywall';

// Services
export { PaywallService } from './services/paywallService';

// Config
export { PAYWALL_CONFIGS } from './config/paywallConfigs';

// Types
export type {
    UserStage,
    PaywallVariant,
    PaywallEvent,
    PaywallConfig,
    PaywallTrackingEvent,
    PaywallStats,
    PaywallComponentProps
} from './types/paywall';
