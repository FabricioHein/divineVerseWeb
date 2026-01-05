import React from 'react';
import { PaywallConfig, UserStage } from '../../types/paywall';
import { Language } from '../../types';
import PaywallWelcome from './PaywallWelcome';
import PaywallFeatureUnlock from './PaywallFeatureUnlock';
import PaywallPowerUser from './PaywallPowerUser';
import PaywallWelcomeBack from './PaywallWelcomeBack';
import PaywallSimple from './PaywallSimple';

interface PaywallManagerProps {
    config: PaywallConfig;
    userStage: UserStage;
    lang: Language;
    onDismiss?: () => void;
    onPurchaseSuccess: () => void;
}

/**
 * Gerenciador de Paywalls
 * Renderiza o paywall correto baseado no ID da configuração
 */
const PaywallManager: React.FC<PaywallManagerProps> = (props) => {
    const { config } = props;

    // Mapear paywall ID para componente
    switch (config.id) {
        case 'welcome_premium':
            return <PaywallWelcome {...props} />;

        case 'feature_unlock':
            return <PaywallFeatureUnlock {...props} />;

        case 'power_user':
            return <PaywallPowerUser {...props} />;

        case 'welcome_back':
            return <PaywallWelcomeBack {...props} />;

        case 'simple_upgrade':
            return <PaywallSimple {...props} />;

        default:
            console.warn(`⚠️ Paywall desconhecido: ${config.id}`);
            return <PaywallWelcome {...props} />;
    }
};

export default PaywallManager;
