import React from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface SoftPaywallProps {
    type: 'chat_warning' | 'chat_limit' | 'feature_locked';
    remaining?: number;
    featureName?: string;
    onUpgrade: () => void;
    onDismiss: () => void;
    lang: Language;
}

/**
 * Soft Paywall - Aviso contextual não-bloqueante
 * Aparece ANTES do hard paywall para avisar o usuário
 */
const SoftPaywall: React.FC<SoftPaywallProps> = ({
    type,
    remaining = 0,
    featureName,
    onUpgrade,
    onDismiss,
    lang
}) => {
    const t = TRANSLATIONS[lang];

    const getContent = () => {
        switch (type) {
            case 'chat_warning':
                // Aviso quando restam 1-2 mensagens
                return {
                    icon: '⚠️',
                    title: remaining === 1
                        ? (lang === 'pt-BR' ? 'Última mensagem grátis hoje' :
                            lang === 'es' ? 'Último mensaje gratis hoy' :
                                'Last free message today')
                        : (lang === 'pt-BR' ? `${remaining} mensagens restantes hoje` :
                            lang === 'es' ? `${remaining} mensajes restantes hoy` :
                                `${remaining} messages left today`),
                    subtitle: lang === 'pt-BR'
                        ? 'Desbloqueie conversas ilimitadas por apenas R$ 0,66/dia'
                        : lang === 'es'
                            ? 'Desbloquea conversaciones ilimitadas por solo $0.66/día'
                            : 'Unlock unlimited conversations for just $0.66/day',
                    ctaPrimary: lang === 'pt-BR' ? 'Ver Planos' : lang === 'es' ? 'Ver Planes' : 'View Plans',
                    ctaSecondary: lang === 'pt-BR' ? 'Continuar' : lang === 'es' ? 'Continuar' : 'Continue',
                    bgColor: 'from-amber-50 to-orange-50',
                    borderColor: 'border-amber-500',
                    textColor: 'text-amber-900'
                };

            case 'chat_limit':
                // Hard limit atingido
                return {
                    icon: '🚫',
                    title: lang === 'pt-BR'
                        ? 'Limite diário atingido'
                        : lang === 'es'
                            ? 'Límite diario alcanzado'
                            : 'Daily limit reached',
                    subtitle: lang === 'pt-BR'
                        ? 'Você usou suas 5 mensagens grátis. Mensagens recarregam amanhã ou desbloqueie ilimitado agora.'
                        : lang === 'es'
                            ? 'Usaste tus 5 mensajes gratis. Los mensajes se recargan mañana o desbloquea ilimitado ahora.'
                            : 'You used your 5 free messages. Messages reset tomorrow or unlock unlimited now.',
                    ctaPrimary: lang === 'pt-BR' ? 'Desbloquear Agora' : lang === 'es' ? 'Desbloquear Ahora' : 'Unlock Now',
                    ctaSecondary: lang === 'pt-BR' ? 'Voltar' : lang === 'es' ? 'Volver' : 'Go Back',
                    bgColor: 'from-red-50 to-orange-50',
                    borderColor: 'border-red-500',
                    textColor: 'text-red-900'
                };

            case 'feature_locked':
                // Feature bloqueada (ex: IA, Export PDF)
                return {
                    icon: '🔒',
                    title: lang === 'pt-BR'
                        ? `${featureName || 'Este recurso'} é Premium`
                        : lang === 'es'
                            ? `${featureName || 'Esta función'} es Premium`
                            : `${featureName || 'This feature'} is Premium`,
                    subtitle: lang === 'pt-BR'
                        ? 'Desbloqueie recursos avançados e leve sua jornada espiritual ao próximo nível.'
                        : lang === 'es'
                            ? 'Desbloquea funciones avanzadas y lleva tu viaje espiritual al siguiente nivel.'
                            : 'Unlock advanced features and take your spiritual journey to the next level.',
                    ctaPrimary: lang === 'pt-BR' ? 'Começar Teste Grátis' : lang === 'es' ? 'Comenzar Prueba Gratis' : 'Start Free Trial',
                    ctaSecondary: lang === 'pt-BR' ? 'Agora Não' : lang === 'es' ? 'Ahora No' : 'Not Now',
                    bgColor: 'from-emerald-50 to-teal-50',
                    borderColor: 'border-emerald-500',
                    textColor: 'text-emerald-900'
                };

            default:
                return {
                    icon: '💎',
                    title: 'Premium Feature',
                    subtitle: 'Upgrade to unlock',
                    ctaPrimary: 'Upgrade',
                    ctaSecondary: 'Cancel',
                    bgColor: 'from-gray-50 to-gray-100',
                    borderColor: 'border-gray-500',
                    textColor: 'text-gray-900'
                };
        }
    };

    const content = getContent();

    return (
        <div className={`bg-gradient-to-r ${content.bgColor} border-l-4 ${content.borderColor} p-4 rounded-xl shadow-lg animate-in slide-in-from-top-2 fade-in duration-300`}>
            <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="text-2xl shrink-0 mt-0.5">
                    {content.icon}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <h4 className={`font-bold ${content.textColor} text-sm mb-1 leading-tight`}>
                        {content.title}
                    </h4>
                    <p className={`text-xs ${content.textColor} opacity-80 mb-3 leading-relaxed`}>
                        {content.subtitle}
                    </p>

                    {/* Actions */}
                    <div className="flex gap-2 flex-wrap">
                        <button
                            onClick={onUpgrade}
                            className={`px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-lg hover:from-amber-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg active:scale-95`}
                        >
                            {content.ctaPrimary}
                        </button>
                        <button
                            onClick={onDismiss}
                            className={`px-4 py-2 bg-white ${content.textColor} text-xs font-bold rounded-lg border-2 ${content.borderColor} border-opacity-20 hover:bg-opacity-50 transition-all active:scale-95`}
                        >
                            {content.ctaSecondary}
                        </button>
                    </div>
                </div>
            </div>

            {/* Progress bar para chat messages */}
            {type === 'chat_warning' && remaining > 0 && (
                <div className="mt-3 pt-3 border-t border-amber-200">
                    <div className="flex items-center justify-between text-[10px] font-bold text-amber-700 mb-1">
                        <span>
                            {lang === 'pt-BR' ? 'Mensagens grátis hoje' :
                                lang === 'es' ? 'Mensajes gratis hoy' :
                                    'Free messages today'}
                        </span>
                        <span>{remaining}/5</span>
                    </div>
                    <div className="w-full bg-amber-200 rounded-full h-2 overflow-hidden">
                        <div
                            className="bg-gradient-to-r from-amber-500 to-orange-600 h-full rounded-full transition-all duration-500"
                            style={{ width: `${(remaining / 5) * 100}%` }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default SoftPaywall;
