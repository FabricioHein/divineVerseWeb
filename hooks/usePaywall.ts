import { useState, useEffect, useCallback } from 'react';
import { PaywallConfig, UserStage } from '../types/paywall';
import { PaywallService } from '../services/paywallService';

interface UsePaywallOptions {
    userId: string;
    userStage: UserStage;
    autoShow?: boolean; // Mostrar automaticamente ao detectar stage
}

interface UsePaywallReturn {
    showPaywall: boolean;
    paywallConfig: PaywallConfig | null;
    openPaywall: () => void;
    closePaywall: () => void;
    isLoading: boolean;
}

/**
 * Hook customizado para gerenciar paywalls
 * 
 * @example
 * const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
 *   userId: user.uid,
 *   userStage: 'new_member',
 *   autoShow: true
 * });
 */
export const usePaywall = (options: UsePaywallOptions): UsePaywallReturn => {
    const { userId, userStage, autoShow = false } = options;
    const [showPaywall, setShowPaywall] = useState(false);
    const [paywallConfig, setPaywallConfig] = useState<PaywallConfig | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Selecionar paywall baseado no user stage
    const selectPaywall = useCallback(async () => {
        setIsLoading(true);
        try {
            const config = await PaywallService.selectPaywall(userId, userStage);
            setPaywallConfig(config);
            return config;
        } catch (error) {
            console.error('❌ Erro ao selecionar paywall:', error);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [userId, userStage]);

    // Abrir paywall
    const openPaywall = useCallback(async () => {
        const config = await selectPaywall();
        if (config) {
            setShowPaywall(true);
        }
    }, [selectPaywall]);

    // Fechar paywall
    const closePaywall = useCallback(() => {
        setShowPaywall(false);
    }, []);

    // Auto-show se configurado
    useEffect(() => {
        if (autoShow) {
            openPaywall();
        }
    }, [autoShow, openPaywall]);

    return {
        showPaywall,
        paywallConfig,
        openPaywall,
        closePaywall,
        isLoading
    };
};
