import React from 'react';
import { usePaywallSystem } from '../contexts/PaywallSystemContext';

const TimerWidget: React.FC = () => {
    const { timeRemaining, isPremium } = usePaywallSystem();

    if (isPremium) return null;

    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;

    // Formatar mm:ss
    const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    // Cor muda quando está acabando (< 1 min)
    const isUrgent = timeRemaining < 60;

    return (
        <div className={`fixed bottom-4 left-4 md:bottom-8 md:left-8 z-40 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-lg border border-emerald-100 flex items-center gap-2 transition-colors ${isUrgent ? 'text-red-500 border-red-200' : 'text-emerald-800'}`}>
            <div className={`w-2 h-2 rounded-full ${isUrgent ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
            <span className="font-mono font-bold text-xs tracking-widest">{formattedTime}</span>
        </div>
    );
};

export default TimerWidget;
