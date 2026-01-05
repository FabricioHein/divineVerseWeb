import { useState, useEffect } from 'react';
import { OnboardingService } from '../services/onboardingService';
import { UserOnboardingData } from '../types/onboarding';

interface UseOnboardingReturn {
    needsOnboarding: boolean;
    onboardingData: UserOnboardingData | null;
    isLoading: boolean;
    markAsCompleted: (data: UserOnboardingData) => void;
}

/**
 * Hook para gerenciar o estado do onboarding do usuário
 * 
 * @example
 * const { needsOnboarding, onboardingData, markAsCompleted } = useOnboarding(user.uid);
 * 
 * if (needsOnboarding) {
 *   return <OnboardingFlow userId={user.uid} onComplete={markAsCompleted} />;
 * }
 */
export const useOnboarding = (userId: string | null): UseOnboardingReturn => {
    const [needsOnboarding, setNeedsOnboarding] = useState(false);
    const [onboardingData, setOnboardingData] = useState<UserOnboardingData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkOnboarding = async () => {
            if (!userId) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                const hasCompleted = await OnboardingService.hasCompletedOnboarding(userId);

                if (hasCompleted) {
                    const data = await OnboardingService.getOnboardingData(userId);
                    setOnboardingData(data);
                    setNeedsOnboarding(false);
                } else {
                    setNeedsOnboarding(true);
                }
            } catch (error) {
                console.error('Erro ao verificar onboarding:', error);
                setNeedsOnboarding(false);
            } finally {
                setIsLoading(false);
            }
        };

        checkOnboarding();
    }, [userId]);

    const markAsCompleted = (data: UserOnboardingData) => {
        setOnboardingData(data);
        setNeedsOnboarding(false);
    };

    return {
        needsOnboarding,
        onboardingData,
        isLoading,
        markAsCompleted
    };
};
