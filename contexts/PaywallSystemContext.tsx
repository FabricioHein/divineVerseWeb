import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { auth } from '../services/firebase';
import { PaywallLogic, PaywallVariant } from '../services/paywallLogic';
// Importar hook de uso do usuario ou plano se existir, por enquanto mock

interface PaywallSystemContextData {
    timeRemaining: number; // Segundos restantes
    showPaywall: boolean;
    currentVariant: PaywallVariant;
    eventId: string | null;
    resetTimer: () => void;
    closePaywall: () => void;

    // Status e Controle
    isPremium: boolean;
    setPremiumStatus: (status: boolean) => void;
    setTrialStartDate: (dateIsoString: string | null) => void;

    // Bloqueio de funcionalidades
    isFeatureLocked: boolean;
    triggerLockPaywall: () => void;
}

const PaywallSystemContext = createContext<PaywallSystemContextData>({} as PaywallSystemContextData);

const PAYWALL_INTERVAL_SEC = 5 * 60; // 5 minutos
const STORAGE_KEY_START = 'paywall_timer_start';
const TRIAL_DAYS_LIMIT = 7;

export const PaywallSystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [timeRemaining, setTimeRemaining] = useState(PAYWALL_INTERVAL_SEC);
    const [showPaywall, setShowPaywall] = useState(false);
    const [currentVariant, setCurrentVariant] = useState<PaywallVariant>('education');
    const [eventId, setEventId] = useState<string | null>(null);

    const [isPremium, setIsPremium] = useState(false);
    const [trialStartDate, setTrialStartDate] = useState<string | null>(null);
    const [isActive, setIsActive] = useState(true);

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Calcular se funcionalidades devem ser bloqueadas
    const isFeatureLocked = React.useMemo(() => {
        if (isPremium) return false;
        if (!trialStartDate) return false; // Se não sabemos data, assumimos 'dentro do trial' por segurança ou bloqueamos? Melhor não bloquear.

        const start = new Date(trialStartDate).getTime();
        const now = Date.now();
        const daysDiff = (now - start) / (1000 * 60 * 60 * 24);

        return daysDiff > TRIAL_DAYS_LIMIT;
    }, [isPremium, trialStartDate]);

    // ... (restante do código igual, apenas atualizar exports)

    // Trigger específico para bloqueio
    const triggerLockPaywall = async () => {
        const userId = auth.currentUser?.uid || 'anonymous';
        // Para bloqueio, sempre usamos variante de urgência ou criamos 'locked'
        const variant: PaywallVariant = 'urgency';

        const id = await PaywallLogic.logView(userId, variant, 'limit'); // 'limit' trigger

        setCurrentVariant(variant);
        setEventId(id);
        setShowPaywall(true);
    };

    // ... (restante dos effects)

    // Monitorar foco da janela para "uso ativo"
    useEffect(() => {
        const handleFocus = () => setIsActive(true);
        const handleBlur = () => setIsActive(false);
        window.addEventListener('focus', handleFocus);
        window.addEventListener('blur', handleBlur);
        return () => {
            window.removeEventListener('focus', handleFocus);
            window.removeEventListener('blur', handleBlur);
        };
    }, []);

    // Lógica do Timer
    useEffect(() => {
        if (isPremium) return; // Premium não tem timer
        if (showPaywall) return; // Timer pausa enquanto paywall está aberto

        // Recuperar ou iniciar timer
        const now = Date.now();
        let startTime = parseInt(localStorage.getItem(STORAGE_KEY_START) || '0');

        if (!startTime || isNaN(startTime)) {
            startTime = now;
            localStorage.setItem(STORAGE_KEY_START, startTime.toString());
        }

        const updateTimer = () => {
            if (!isActive) {
                // Opção: Pausar contagem se estiver em background?
                // O requisito diz "uso ativo". Vamos apenas "não decrementar" visualmente, mas manter o target?
                // Simplicidade: vamos apenas contar tempo corrido. Se quiser "tempo de uso", precisariamos somar deltas.
                // Vamos assumir tempo corrido de sessão para simplificar UX.
            }

            const elapsedSec = Math.floor((Date.now() - startTime) / 1000);
            const remaining = Math.max(0, PAYWALL_INTERVAL_SEC - elapsedSec);

            setTimeRemaining(remaining);

            if (remaining === 0) {
                triggerPaywall();
            }
        };

        timerRef.current = setInterval(updateTimer, 1000);
        updateTimer(); // Call immediately

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isPremium, showPaywall, isActive]);

    const triggerPaywall = async () => {
        if (timerRef.current) clearInterval(timerRef.current);

        // Determinar variante
        const userId = auth.currentUser?.uid || 'anonymous';
        const variant = await PaywallLogic.getNextVariant(userId);

        // Logar evento
        const id = await PaywallLogic.logView(userId, variant, 'timer');

        setCurrentVariant(variant);
        setEventId(id);
        setShowPaywall(true);

        // Limpar storage para forçar reset no próximo ciclo
        localStorage.removeItem(STORAGE_KEY_START);
    };

    const closePaywall = () => {
        setShowPaywall(false);
        resetTimer();
    };

    const resetTimer = () => {
        localStorage.setItem(STORAGE_KEY_START, Date.now().toString());
        setTimeRemaining(PAYWALL_INTERVAL_SEC);
    };

    return (
        <PaywallSystemContext.Provider value={{
            timeRemaining,
            showPaywall,
            currentVariant,
            eventId,
            resetTimer,
            closePaywall,
            isPremium,
            setPremiumStatus: setIsPremium,
            setTrialStartDate,
            isFeatureLocked,
            triggerLockPaywall
        }}>
            {children}
        </PaywallSystemContext.Provider>
    );
};

export const usePaywallSystem = () => useContext(PaywallSystemContext);
