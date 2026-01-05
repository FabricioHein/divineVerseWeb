import { OnboardingInterest, OnboardingReligion, AppFeature } from '../types/onboarding';

/**
 * Interesses disponíveis para o usuário selecionar
 */
export const ONBOARDING_INTERESTS: OnboardingInterest[] = [
    {
        id: 'estudos',
        icon: '📚',
        label: {
            'pt-BR': 'Estudos Bíblicos',
            'en': 'Bible Studies',
            'es': 'Estudios Bíblicos'
        }
    },
    {
        id: 'oracao',
        icon: '🙏',
        label: {
            'pt-BR': 'Oração',
            'en': 'Prayer',
            'es': 'Oración'
        }
    },
    {
        id: 'meditacao',
        icon: '🧘',
        label: {
            'pt-BR': 'Meditação',
            'en': 'Meditation',
            'es': 'Meditación'
        }
    },
    {
        id: 'comunidade',
        icon: '👥',
        label: {
            'pt-BR': 'Comunidade',
            'en': 'Community',
            'es': 'Comunidad'
        }
    },
    {
        id: 'devocional',
        icon: '✨',
        label: {
            'pt-BR': 'Devocional Diário',
            'en': 'Daily Devotional',
            'es': 'Devocional Diario'
        }
    },
    {
        id: 'historias',
        icon: '📖',
        label: {
            'pt-BR': 'Histórias Bíblicas',
            'en': 'Bible Stories',
            'es': 'Historias Bíblicas'
        }
    },
    {
        id: 'audio',
        icon: '🎧',
        label: {
            'pt-BR': 'Áudio e Podcasts',
            'en': 'Audio & Podcasts',
            'es': 'Audio y Podcasts'
        }
    },
    {
        id: 'crescimento',
        icon: '🌱',
        label: {
            'pt-BR': 'Crescimento Espiritual',
            'en': 'Spiritual Growth',
            'es': 'Crecimiento Espiritual'
        }
    }
];

/**
 * Religiões disponíveis
 */
export const ONBOARDING_RELIGIONS: OnboardingReligion[] = [
    {
        id: 'catolica',
        label: {
            'pt-BR': 'Católica',
            'en': 'Catholic',
            'es': 'Católica'
        }
    },
    {
        id: 'evangelica',
        label: {
            'pt-BR': 'Evangélica',
            'en': 'Evangelical',
            'es': 'Evangélica'
        }
    },
    {
        id: 'protestante',
        label: {
            'pt-BR': 'Protestante',
            'en': 'Protestant',
            'es': 'Protestante'
        }
    },
    {
        id: 'pentecostal',
        label: {
            'pt-BR': 'Pentecostal',
            'en': 'Pentecostal',
            'es': 'Pentecostal'
        }
    },
    {
        id: 'batista',
        label: {
            'pt-BR': 'Batista',
            'en': 'Baptist',
            'es': 'Bautista'
        }
    },
    {
        id: 'adventista',
        label: {
            'pt-BR': 'Adventista',
            'en': 'Adventist',
            'es': 'Adventista'
        }
    },
    {
        id: 'outra',
        label: {
            'pt-BR': 'Outra',
            'en': 'Other',
            'es': 'Otra'
        }
    },
    {
        id: 'nao_informado',
        label: {
            'pt-BR': 'Prefiro não informar',
            'en': 'Prefer not to say',
            'es': 'Prefiero no decir'
        }
    }
];

/**
 * Features do app para mostrar no tour
 */
export const APP_FEATURES: AppFeature[] = [
    {
        id: 'bible_stories',
        icon: '📖',
        title: {
            'pt-BR': 'Histórias Bíblicas Interativas',
            'en': 'Interactive Bible Stories',
            'es': 'Historias Bíblicas Interactivas'
        },
        description: {
            'pt-BR': 'Explore mais de 100 histórias bíblicas com narrativas envolventes e ilustrações',
            'en': 'Explore over 100 Bible stories with engaging narratives and illustrations',
            'es': 'Explora más de 100 historias bíblicas con narrativas atractivas e ilustraciones'
        }
    },
    {
        id: 'ai_studies',
        icon: '🤖',
        title: {
            'pt-BR': 'Estudos Personalizados com IA',
            'en': 'AI-Powered Personalized Studies',
            'es': 'Estudios Personalizados con IA'
        },
        description: {
            'pt-BR': 'Receba planos de estudo adaptados ao seu nível e interesses',
            'en': 'Get study plans adapted to your level and interests',
            'es': 'Obtén planes de estudio adaptados a tu nivel e intereses'
        }
    },
    {
        id: 'bible_chat',
        icon: '💬',
        title: {
            'pt-BR': 'Chat com Especialista Bíblico',
            'en': 'Chat with Bible Expert',
            'es': 'Chat con Experto Bíblico'
        },
        description: {
            'pt-BR': 'Tire dúvidas e aprofunde seu conhecimento com IA especializada',
            'en': 'Ask questions and deepen your knowledge with specialized AI',
            'es': 'Haz preguntas y profundiza tu conocimiento con IA especializada'
        }
    },
    {
        id: 'audio',
        icon: '🎧',
        title: {
            'pt-BR': 'Narrações em Áudio Premium',
            'en': 'Premium Audio Narrations',
            'es': 'Narraciones de Audio Premium'
        },
        description: {
            'pt-BR': 'Ouça histórias e estudos com vozes neurais de alta qualidade',
            'en': 'Listen to stories and studies with high-quality neural voices',
            'es': 'Escucha historias y estudios con voces neurales de alta calidad'
        }
    },
    {
        id: 'daily_devotional',
        icon: '✨',
        title: {
            'pt-BR': 'Devocional Diário',
            'en': 'Daily Devotional',
            'es': 'Devocional Diario'
        },
        description: {
            'pt-BR': 'Comece cada dia com reflexões e versículos inspiradores',
            'en': 'Start each day with inspiring reflections and verses',
            'es': 'Comienza cada día con reflexiones y versículos inspiradores'
        }
    },
    {
        id: 'community',
        icon: '👥',
        title: {
            'pt-BR': 'Comunidade de Oração',
            'en': 'Prayer Community',
            'es': 'Comunidad de Oración'
        },
        description: {
            'pt-BR': 'Compartilhe e ore junto com outros membros da comunidade',
            'en': 'Share and pray together with other community members',
            'es': 'Comparte y ora junto con otros miembros de la comunidad'
        }
    }
];

/**
 * Faixas etárias
 */
export const AGE_RANGES = [
    { id: '18-25', min: 18, max: 25, label: '18-25' },
    { id: '26-35', min: 26, max: 35, label: '26-35' },
    { id: '36-45', min: 36, max: 45, label: '36-45' },
    { id: '46-60', min: 46, max: 60, label: '46-60' },
    { id: '60+', min: 60, max: 150, label: '60+' }
];

/**
 * Determina a faixa etária baseada na idade
 */
export function getAgeRange(age: number): string {
    const range = AGE_RANGES.find(r => age >= r.min && age <= r.max);
    return range?.id || '18-25';
}
