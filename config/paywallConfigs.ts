import { PaywallConfig } from '../types/paywall';

/**
 * Configuração dos 5 paywalls com variantes A/B
 * Cada paywall é otimizado para diferentes etapas do usuário
 */
export const PAYWALL_CONFIGS: PaywallConfig[] = [
    // ============================================
    // PAYWALL 1: WELCOME (Novo Membro)
    // ============================================
    {
        id: 'welcome_premium',
        name: 'Welcome Premium',
        variant: 'A',
        targetStages: ['new_member'],
        priority: 10,
        content: {
            'pt-BR': {
                title: 'Bem-vindo ao Divine Verse Premium! 🎉',
                subtitle: 'Comece sua jornada espiritual com recursos ilimitados',
                features: [
                    '✨ Acesso a +100 Histórias Bíblicas Interativas',
                    '🤖 Estudos Personalizados com IA',
                    '💬 Chat Ilimitado com Especialista Bíblico',
                    '🎧 Narrações em Áudio Neural Premium',
                    '📚 Planos de Estudo Personalizados'
                ],
                cta: 'Começar Agora',
                dismissText: 'Continuar com versão gratuita'
            },
            'en': {
                title: 'Welcome to Divine Verse Premium! 🎉',
                subtitle: 'Start your spiritual journey with unlimited resources',
                features: [
                    '✨ Access to +100 Interactive Bible Stories',
                    '🤖 AI-Powered Personalized Studies',
                    '💬 Unlimited Chat with Bible Expert',
                    '🎧 Premium Neural Audio Narrations',
                    '📚 Personalized Study Plans'
                ],
                cta: 'Start Now',
                dismissText: 'Continue with free version'
            },
            'es': {
                title: '¡Bienvenido a Divine Verse Premium! 🎉',
                subtitle: 'Comienza tu viaje espiritual con recursos ilimitados',
                features: [
                    '✨ Acceso a +100 Historias Bíblicas Interactivas',
                    '🤖 Estudios Personalizados con IA',
                    '💬 Chat Ilimitado con Experto Bíblico',
                    '🎧 Narraciones de Audio Neural Premium',
                    '📚 Planes de Estudio Personalizados'
                ],
                cta: 'Comenzar Ahora',
                dismissText: 'Continuar con versión gratuita'
            }
        },
        design: {
            theme: 'gradient',
            accentColor: '#10b981',
            layout: 'vertical',
            showTimer: false,
            showDiscount: false
        }
    },

    // ============================================
    // PAYWALL 2: FEATURE LIMIT (Limite Atingido)
    // ============================================
    {
        id: 'feature_unlock',
        name: 'Feature Unlock',
        variant: 'A',
        targetStages: ['feature_limit_reached'],
        priority: 9,
        content: {
            'pt-BR': {
                title: 'Você atingiu o limite gratuito! 🔒',
                subtitle: 'Desbloqueie acesso ilimitado para continuar crescendo',
                description: 'Continue sua jornada espiritual sem interrupções',
                features: [
                    '🔓 Acesso Ilimitado a Todas as Histórias',
                    '📖 Estudos Bíblicos Sem Limites',
                    '💡 Insights Personalizados com IA',
                    '🎯 Planos de Estudo Avançados',
                    '⚡ Sincronização em Todos os Dispositivos'
                ],
                cta: 'Desbloquear Agora',
                dismissText: 'Voltar'
            },
            'en': {
                title: 'You\'ve reached the free limit! 🔒',
                subtitle: 'Unlock unlimited access to keep growing',
                description: 'Continue your spiritual journey without interruptions',
                features: [
                    '🔓 Unlimited Access to All Stories',
                    '📖 Bible Studies Without Limits',
                    '💡 Personalized AI Insights',
                    '🎯 Advanced Study Plans',
                    '⚡ Sync Across All Devices'
                ],
                cta: 'Unlock Now',
                dismissText: 'Go Back'
            },
            'es': {
                title: '¡Has alcanzado el límite gratuito! 🔒',
                subtitle: 'Desbloquea acceso ilimitado para seguir creciendo',
                description: 'Continúa tu viaje espiritual sin interrupciones',
                features: [
                    '🔓 Acceso Ilimitado a Todas las Historias',
                    '📖 Estudios Bíblicos Sin Límites',
                    '💡 Insights Personalizados con IA',
                    '🎯 Planes de Estudio Avanzados',
                    '⚡ Sincronización en Todos los Dispositivos'
                ],
                cta: 'Desbloquear Ahora',
                dismissText: 'Volver'
            }
        },
        design: {
            theme: 'dark',
            accentColor: '#f59e0b',
            layout: 'card',
            showTimer: false,
            showDiscount: false
        }
    },

    // ============================================
    // PAYWALL 3: ENGAGED (Usuário Engajado)
    // ============================================
    {
        id: 'power_user',
        name: 'Power User',
        variant: 'A',
        targetStages: ['engaged_member', 'high_engagement'],
        priority: 8,
        content: {
            'pt-BR': {
                title: 'Leve seu estudo ao próximo nível! 🚀',
                subtitle: 'Você está indo bem! Desbloqueie todo o potencial',
                features: [
                    '🎓 Cursos Exclusivos de Teologia',
                    '📝 Anotações e Destaques Ilimitados',
                    '👥 Grupos de Estudo Privados',
                    '🔍 Busca Avançada nas Escrituras',
                    '📊 Relatórios de Progresso Detalhados'
                ],
                cta: 'Evoluir Agora',
                dismissText: 'Talvez depois'
            },
            'en': {
                title: 'Take your study to the next level! 🚀',
                subtitle: 'You\'re doing great! Unlock full potential',
                features: [
                    '🎓 Exclusive Theology Courses',
                    '📝 Unlimited Notes and Highlights',
                    '👥 Private Study Groups',
                    '🔍 Advanced Scripture Search',
                    '📊 Detailed Progress Reports'
                ],
                cta: 'Upgrade Now',
                dismissText: 'Maybe later'
            },
            'es': {
                title: '¡Lleva tu estudio al siguiente nivel! 🚀',
                subtitle: '¡Lo estás haciendo bien! Desbloquea todo el potencial',
                features: [
                    '🎓 Cursos Exclusivos de Teología',
                    '📝 Notas y Destacados Ilimitados',
                    '👥 Grupos de Estudio Privados',
                    '🔍 Búsqueda Avanzada en las Escrituras',
                    '📊 Informes de Progreso Detallados'
                ],
                cta: 'Mejorar Ahora',
                dismissText: 'Quizás después'
            }
        },
        design: {
            theme: 'light',
            accentColor: '#8b5cf6',
            layout: 'horizontal',
            showTimer: false,
            showDiscount: true
        }
    },

    // ============================================
    // PAYWALL 4: COMEBACK (Usuário que Voltou)
    // ============================================
    {
        id: 'welcome_back',
        name: 'Welcome Back',
        variant: 'A',
        targetStages: ['returning_member'],
        priority: 9,
        content: {
            'pt-BR': {
                title: 'Que bom ter você de volta! 🙏',
                subtitle: 'Oferta especial de retorno - 30% OFF',
                description: 'Sentimos sua falta! Aproveite esta oferta exclusiva',
                features: [
                    '🎁 30% de Desconto no Primeiro Mês',
                    '📚 Novos Conteúdos Adicionados',
                    '🆕 Recursos Melhorados',
                    '💝 Acesso Vitalício aos Seus Dados',
                    '⭐ Suporte Prioritário'
                ],
                cta: 'Reativar com Desconto',
                dismissText: 'Não, obrigado'
            },
            'en': {
                title: 'Great to have you back! 🙏',
                subtitle: 'Special comeback offer - 30% OFF',
                description: 'We missed you! Take advantage of this exclusive offer',
                features: [
                    '🎁 30% Off First Month',
                    '📚 New Content Added',
                    '🆕 Improved Features',
                    '💝 Lifetime Access to Your Data',
                    '⭐ Priority Support'
                ],
                cta: 'Reactivate with Discount',
                dismissText: 'No, thanks'
            },
            'es': {
                title: '¡Qué bueno tenerte de vuelta! 🙏',
                subtitle: 'Oferta especial de regreso - 30% OFF',
                description: '¡Te extrañamos! Aprovecha esta oferta exclusiva',
                features: [
                    '🎁 30% de Descuento en el Primer Mes',
                    '📚 Nuevo Contenido Agregado',
                    '🆕 Funciones Mejoradas',
                    '💝 Acceso de por Vida a Tus Datos',
                    '⭐ Soporte Prioritario'
                ],
                cta: 'Reactivar con Descuento',
                dismissText: 'No, gracias'
            }
        },
        design: {
            theme: 'gradient',
            accentColor: '#ec4899',
            layout: 'premium',
            showTimer: true,
            showDiscount: true
        }
    },

    // ============================================
    // PAYWALL 5: MINIMAL (Usuário Frequente)
    // ============================================
    {
        id: 'simple_upgrade',
        name: 'Simple Upgrade',
        variant: 'B',
        targetStages: ['high_engagement', 'engaged_member'],
        priority: 7,
        content: {
            'pt-BR': {
                title: 'Premium',
                subtitle: 'Simples. Poderoso. Ilimitado.',
                features: [
                    'Tudo ilimitado',
                    'Sem anúncios',
                    'Suporte premium',
                    'Cancele quando quiser'
                ],
                cta: 'Assinar',
                dismissText: '×'
            },
            'en': {
                title: 'Premium',
                subtitle: 'Simple. Powerful. Unlimited.',
                features: [
                    'Everything unlimited',
                    'No ads',
                    'Premium support',
                    'Cancel anytime'
                ],
                cta: 'Subscribe',
                dismissText: '×'
            },
            'es': {
                title: 'Premium',
                subtitle: 'Simple. Poderoso. Ilimitado.',
                features: [
                    'Todo ilimitado',
                    'Sin anuncios',
                    'Soporte premium',
                    'Cancela cuando quieras'
                ],
                cta: 'Suscribirse',
                dismissText: '×'
            }
        },
        design: {
            theme: 'dark',
            accentColor: '#06b6d4',
            layout: 'minimal',
            showTimer: false,
            showDiscount: false
        }
    }
];
