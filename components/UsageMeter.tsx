import React from 'react';
import { Language } from '../types';

interface UsageMeterProps {
    current: number;
    max: number;
    label: string;
    type: 'chat' | 'plans';
    onUpgrade?: () => void;
    lang: Language;
    showUpgradeButton?: boolean;
}

/**
 * Indicador visual de uso de recursos
 * Mostra progresso e incentiva upgrade quando próximo do limite
 */
const UsageMeter: React.FC<UsageMeterProps> = ({
    current,
    max,
    label,
    type,
    onUpgrade,
    lang,
    showUpgradeButton = true
}) => {
    const percentage = max > 0 ? (current / max) * 100 : 0;
    const isNearLimit = percentage >= 80;
    const isAtLimit = current >= max;
    const isPremium = max >= 999; // Premium tem limite "infinito"

    const getStatusColor = () => {
        if (isPremium) return 'emerald';
        if (isAtLimit) return 'red';
        if (isNearLimit) return 'amber';
        return 'emerald';
    };

    const statusColor = getStatusColor();

    const getUpgradeText = () => {
        if (lang === 'pt-BR') return '⚡ Upgrade para Ilimitado';
        if (lang === 'es') return '⚡ Actualizar a Ilimitado';
        return '⚡ Upgrade to Unlimited';
    };

    const getResetText = () => {
        if (type === 'chat') {
            if (lang === 'pt-BR') return 'Recarrega amanhã';
            if (lang === 'es') return 'Se recarga mañana';
            return 'Resets tomorrow';
        }
        return '';
    };

    return (
        <div className={`bg-gradient-to-br from-white to-${statusColor}-50/30 backdrop-blur-sm rounded-2xl p-4 border-2 ${isPremium ? 'border-emerald-400 shadow-lg shadow-emerald-500/10' :
                isAtLimit ? 'border-red-200' :
                    isNearLimit ? 'border-amber-200' :
                        'border-emerald-100'
            } transition-all duration-300`}>

            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className={`text-lg ${isPremium ? '✨' : type === 'chat' ? '💬' : '📚'}`}>
                        {isPremium ? '✨' : type === 'chat' ? '💬' : '📚'}
                    </span>
                    <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                        {label}
                    </span>
                </div>

                {/* Counter */}
                <div className="flex flex-col items-end">
                    <span className={`text-sm font-black ${isPremium ? 'text-emerald-600' :
                            isAtLimit ? 'text-red-600' :
                                isNearLimit ? 'text-amber-600' :
                                    'text-emerald-600'
                        }`}>
                        {isPremium ? '∞' : `${current}/${max}`}
                    </span>
                    {type === 'chat' && !isPremium && (
                        <span className="text-[9px] text-gray-500 font-medium">
                            {getResetText()}
                        </span>
                    )}
                </div>
            </div>

            {/* Progress Bar */}
            {!isPremium && (
                <div className="relative w-full bg-gray-100 rounded-full h-2.5 overflow-hidden mb-3 shadow-inner">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${isAtLimit ? 'bg-gradient-to-r from-red-500 to-red-600' :
                                isNearLimit ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
                                    'bg-gradient-to-r from-emerald-500 to-teal-500'
                            }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                    >
                        {/* Shimmer effect */}
                        <div className="h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>
                </div>
            )}

            {/* Premium Badge */}
            {isPremium && (
                <div className="flex items-center justify-center gap-2 py-2 px-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl">
                    <i className="fa-solid fa-crown text-amber-300 text-xs"></i>
                    <span className="text-white text-[10px] font-black uppercase tracking-widest">
                        {lang === 'pt-BR' ? 'Ilimitado' : lang === 'es' ? 'Ilimitado' : 'Unlimited'}
                    </span>
                </div>
            )}

            {/* Warning Message */}
            {!isPremium && isNearLimit && !isAtLimit && (
                <div className="flex items-center gap-2 mb-2 p-2 bg-amber-50 rounded-lg border border-amber-200">
                    <i className="fa-solid fa-triangle-exclamation text-amber-600 text-xs"></i>
                    <span className="text-[10px] font-bold text-amber-800">
                        {lang === 'pt-BR' ? 'Próximo do limite' :
                            lang === 'es' ? 'Cerca del límite' :
                                'Near limit'}
                    </span>
                </div>
            )}

            {/* Limit Reached Message */}
            {!isPremium && isAtLimit && (
                <div className="flex items-center gap-2 mb-2 p-2 bg-red-50 rounded-lg border border-red-200">
                    <i className="fa-solid fa-ban text-red-600 text-xs"></i>
                    <span className="text-[10px] font-bold text-red-800">
                        {lang === 'pt-BR' ? 'Limite atingido' :
                            lang === 'es' ? 'Límite alcanzado' :
                                'Limit reached'}
                    </span>
                </div>
            )}

            {/* Upgrade CTA */}
            {!isPremium && isNearLimit && onUpgrade && showUpgradeButton && (
                <button
                    onClick={onUpgrade}
                    className="w-full mt-2 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-black uppercase tracking-wider rounded-xl hover:from-amber-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-2"
                >
                    <i className="fa-solid fa-bolt text-xs"></i>
                    {getUpgradeText()}
                </button>
            )}
        </div>
    );
};

export default UsageMeter;
