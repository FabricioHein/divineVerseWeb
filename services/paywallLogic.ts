import { db, auth } from './firebase';
import { collection, addDoc, query, where, getDocs, orderBy, limit, Timestamp } from 'firebase/firestore';

export type PaywallVariant = 'education' | 'benefits' | 'urgency';

export interface PaywallEvent {
    userId: string;
    plan: 'free' | 'premium';
    paywall_id: string;
    paywall_variant: PaywallVariant;
    trigger_type: 'timer' | 'action' | 'limit';
    shown_at: Timestamp;
    clicked_subscribe: boolean;
    converted: boolean;
}

const PAYWALL_COLLECTION = 'paywall_events';

// Regras de escalada baseadas no número de visualizações
const VARIANT_RULES = [
    { maxViews: 1, variant: 'education' },     // 1ª exibição
    { maxViews: 3, variant: 'benefits' },      // 2ª e 3ª exibições
    { maxViews: Infinity, variant: 'urgency' } // 4ª em diante
];

export const PaywallLogic = {
    /**
     * Determina qual variante exibir para o usuário baseada no histórico.
     */
    async getNextVariant(userId: string): Promise<PaywallVariant> {
        try {
            // Buscar quantas vezes o paywall de timer já foi mostrado hoje/total
            const q = query(
                collection(db, PAYWALL_COLLECTION),
                where('userId', '==', userId),
                where('trigger_type', '==', 'timer'),
                orderBy('shown_at', 'desc') // Mais recentes primeiro
            );

            const snapshot = await getDocs(q);
            const viewCount = snapshot.size;

            // Determinar variante baseada na contagem (viewCount + 1 seria a atual)
            const currentAttempt = viewCount + 1;

            for (const rule of VARIANT_RULES) {
                if (currentAttempt <= rule.maxViews) {
                    return rule.variant as PaywallVariant;
                }
            }

            return 'urgency'; // Fallback
        } catch (error) {
            console.error('Error determining paywall variant:', error);
            return 'education'; // Fallback seguro
        }
    },

    /**
     * Registra a exibição do paywall.
     */
    async logView(userId: string, variant: PaywallVariant, trigger: 'timer' | 'action' | 'limit' = 'timer'): Promise<string> {
        try {
            const event: Omit<PaywallEvent, 'id'> = {
                userId,
                plan: 'free', // Assumimos free se chegou até aqui, mas idealmente viria do contexto de usuário
                paywall_id: `dynamic_5min_${variant}`,
                paywall_variant: variant,
                trigger_type: trigger,
                shown_at: Timestamp.now(),
                clicked_subscribe: false,
                converted: false
            };

            const docRef = await addDoc(collection(db, PAYWALL_COLLECTION), event);
            return docRef.id;
        } catch (error) {
            console.error('Error logging paywall view:', error);
            return '';
        }
    },

    /**
     * Atualiza o evento para marcar que houve clique em assinar.
     */
    async logClick(eventId: string) {
        if (!eventId) return;
        // Implementar updateDoc se necessário, ou apenas criar novo evento de clique
        console.log(`User clicked subscribe on event ${eventId}`);
        // Em produção: updateDoc(doc(db, PAYWALL_COLLECTION, eventId), { clicked_subscribe: true });
    },

    /**
     * Retorna os textos para cada variante (poderia vir do Remote Config)
     */
    getVariantContent(variant: PaywallVariant) {
        switch (variant) {
            case 'education':
                return {
                    title: 'Descubra o Poder da Fé Profunda',
                    subtitle: 'Sabia que 15 minutos de oração diária podem transformar sua semana? O plano Premium guia você nessa jornada.',
                    cta: 'Começar Jornada Premium'
                };
            case 'benefits':
                return {
                    title: 'Acelere seu Crescimento Espiritual',
                    subtitle: 'Desbloqueie leituras ilimitadas, áudio-bíblia completa e planos de estudo exclusivos que se adaptam à sua rotina.',
                    cta: 'Desbloquear Tudo Agora'
                };
            case 'urgency':
                return {
                    title: 'Não Deixe para Depois',
                    subtitle: 'Sua caminhada espiritual é prioridade. Junte-se a milhares de fiéis que já transformaram suas vidas. Aproveite hoje.',
                    cta: 'Assinar Premium'
                };
            default:
                return {
                    title: 'Seja Premium',
                    subtitle: 'Acesse todo o conteúdo.',
                    cta: 'Assinar'
                };
        }
    }
};
