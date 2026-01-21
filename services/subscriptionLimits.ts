import { doc, getDoc, setDoc, serverTimestamp, updateDoc, increment } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Sistema de Limites de Assinatura
 * Controla o que usuários FREE e PREMIUM podem fazer
 */

export interface SubscriptionLimits {
    tier: 'free' | 'premium';
    studyPlans: {
        max: number;
        current: number;
    };
    chatMessages: {
        dailyMax: number;
        usedToday: number;
        lastResetDate: string; // YYYY-MM-DD
    };
    features: {
        aiGeneration: boolean;
        audioNarration: boolean;
        exportPDF: boolean;
        privatePrayers: boolean;
        unlimitedPlans: boolean;
    };
}

export type FeatureKey = keyof SubscriptionLimits['features'];
export type PaywallTrigger =
    | 'study_plans_limit'
    | 'chat_limit'
    | 'ai_generation'
    | 'audio_narration'
    | 'export_pdf'
    | 'private_prayers';

export interface LimitCheckResult {
    allowed: boolean;
    trigger?: PaywallTrigger;
    remaining?: number;
    message?: string;
}

export class LimitsService {
    /**
     * Limites padrão para plano FREE
     */
    private static readonly FREE_LIMITS: SubscriptionLimits = {
        tier: 'free',
        studyPlans: {
            max: 1,
            current: 0
        },
        chatMessages: {
            dailyMax: 5,
            usedToday: 0,
            lastResetDate: new Date().toISOString().split('T')[0]
        },
        features: {
            aiGeneration: false,
            audioNarration: false,
            exportPDF: false,
            privatePrayers: false,
            unlimitedPlans: false
        }
    };

    /**
     * Limites para plano PREMIUM (ilimitado)
     */
    private static readonly PREMIUM_LIMITS: SubscriptionLimits = {
        tier: 'premium',
        studyPlans: {
            max: 999,
            current: 0
        },
        chatMessages: {
            dailyMax: 999,
            usedToday: 0,
            lastResetDate: new Date().toISOString().split('T')[0]
        },
        features: {
            aiGeneration: true,
            audioNarration: true,
            exportPDF: true,
            privatePrayers: true,
            unlimitedPlans: true
        }
    };

    /**
     * Obtém os limites atuais do usuário
     */
    static async getUserLimits(userId: string): Promise<SubscriptionLimits> {
        try {
            const userRef = doc(db, 'users', userId);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                // Usuário novo - criar com limites FREE
                await this.initializeUserLimits(userId, 'free');
                return { ...this.FREE_LIMITS };
            }

            const data = userSnap.data();
            const limits = data.subscription?.limits || this.FREE_LIMITS;

            // Reset diário de mensagens do chat
            const today = new Date().toISOString().split('T')[0];
            if (limits.chatMessages.lastResetDate !== today) {
                limits.chatMessages.usedToday = 0;
                limits.chatMessages.lastResetDate = today;
                await this.resetDailyLimits(userId);
            }

            return limits;
        } catch (error) {
            console.error('❌ Erro ao obter limites:', error);
            return { ...this.FREE_LIMITS };
        }
    }

    /**
     * Inicializa limites para novo usuário
     */
    static async initializeUserLimits(
        userId: string,
        tier: 'free' | 'premium' = 'free'
    ): Promise<void> {
        const limits = tier === 'premium' ? this.PREMIUM_LIMITS : this.FREE_LIMITS;

        const userRef = doc(db, 'users', userId);
        await setDoc(userRef, {
            subscription: {
                tier,
                limits,
                createdAt: serverTimestamp()
            }
        }, { merge: true });

        console.log(`✅ Limites inicializados para usuário ${userId} (${tier})`);
    }

    /**
     * Verifica se usuário pode usar uma feature
     */
    static async checkFeature(
        userId: string,
        feature: FeatureKey
    ): Promise<LimitCheckResult> {
        const limits = await this.getUserLimits(userId);

        if (limits.tier === 'premium') {
            return { allowed: true };
        }

        // Verificar se feature está disponível no FREE
        if (!limits.features[feature]) {
            return {
                allowed: false,
                trigger: this.getFeatureTrigger(feature),
                message: `Feature ${feature} requer Premium`
            };
        }

        return { allowed: true };
    }

    /**
     * Verifica se usuário pode criar mais um plano de estudo
     */
    static async checkStudyPlanLimit(userId: string): Promise<LimitCheckResult> {
        const limits = await this.getUserLimits(userId);

        if (limits.tier === 'premium') {
            return { allowed: true };
        }

        if (limits.studyPlans.current >= limits.studyPlans.max) {
            return {
                allowed: false,
                trigger: 'study_plans_limit',
                remaining: 0,
                message: `Limite de ${limits.studyPlans.max} plano(s) atingido`
            };
        }

        return {
            allowed: true,
            remaining: limits.studyPlans.max - limits.studyPlans.current
        };
    }

    /**
     * Verifica se usuário pode enviar mensagem no chat
     */
    static async checkChatMessageLimit(userId: string): Promise<LimitCheckResult> {
        const limits = await this.getUserLimits(userId);

        if (limits.tier === 'premium') {
            return { allowed: true };
        }

        const remaining = limits.chatMessages.dailyMax - limits.chatMessages.usedToday;

        if (remaining <= 0) {
            return {
                allowed: false,
                trigger: 'chat_limit',
                remaining: 0,
                message: 'Limite diário de mensagens atingido'
            };
        }

        return {
            allowed: true,
            remaining
        };
    }

    /**
     * Incrementa contador de planos de estudo
     */
    static async incrementStudyPlans(userId: string): Promise<void> {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            'subscription.limits.studyPlans.current': increment(1)
        });
        console.log(`📊 Planos de estudo incrementados para usuário ${userId}`);
    }

    /**
     * Decrementa contador de planos de estudo (quando usuário deleta)
     */
    static async decrementStudyPlans(userId: string): Promise<void> {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            'subscription.limits.studyPlans.current': increment(-1)
        });
        console.log(`📊 Planos de estudo decrementados para usuário ${userId}`);
    }

    /**
     * Incrementa contador de mensagens do chat
     */
    static async incrementChatMessages(userId: string): Promise<void> {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            'subscription.limits.chatMessages.usedToday': increment(1)
        });
        console.log(`💬 Mensagens do chat incrementadas para usuário ${userId}`);
    }

    /**
     * Reset diário de mensagens do chat
     */
    private static async resetDailyLimits(userId: string): Promise<void> {
        const today = new Date().toISOString().split('T')[0];
        const userRef = doc(db, 'users', userId);

        await updateDoc(userRef, {
            'subscription.limits.chatMessages.usedToday': 0,
            'subscription.limits.chatMessages.lastResetDate': today
        });

        console.log(`🔄 Limites diários resetados para usuário ${userId}`);
    }

    /**
     * Upgrade para Premium
     */
    static async upgradeToPremium(userId: string): Promise<void> {
        const userRef = doc(db, 'users', userId);

        await updateDoc(userRef, {
            'subscription.tier': 'premium',
            'subscription.limits': this.PREMIUM_LIMITS,
            'subscription.upgradedAt': serverTimestamp()
        });

        console.log(`🎉 Usuário ${userId} atualizado para Premium!`);
    }

    /**
     * Downgrade para Free (quando assinatura cancela)
     */
    static async downgradeToFree(userId: string): Promise<void> {
        const userRef = doc(db, 'users', userId);

        await updateDoc(userRef, {
            'subscription.tier': 'free',
            'subscription.limits': this.FREE_LIMITS,
            'subscription.downgradedAt': serverTimestamp()
        });

        console.log(`⬇️ Usuário ${userId} retornou para Free`);
    }

    /**
     * Mapeia feature para trigger de paywall
     */
    private static getFeatureTrigger(feature: FeatureKey): PaywallTrigger {
        const map: Record<FeatureKey, PaywallTrigger> = {
            aiGeneration: 'ai_generation',
            audioNarration: 'audio_narration',
            exportPDF: 'export_pdf',
            privatePrayers: 'private_prayers',
            unlimitedPlans: 'study_plans_limit'
        };
        return map[feature] || 'study_plans_limit';
    }

    /**
     * Verifica se usuário é Premium
     */
    static async isPremium(userId: string): Promise<boolean> {
        const limits = await this.getUserLimits(userId);
        return limits.tier === 'premium';
    }

    /**
     * Obtém estatísticas de uso do usuário
     */
    static async getUsageStats(userId: string): Promise<{
        studyPlansUsed: number;
        studyPlansMax: number;
        chatMessagesUsed: number;
        chatMessagesMax: number;
        tier: 'free' | 'premium';
    }> {
        const limits = await this.getUserLimits(userId);

        return {
            studyPlansUsed: limits.studyPlans.current,
            studyPlansMax: limits.studyPlans.max,
            chatMessagesUsed: limits.chatMessages.usedToday,
            chatMessagesMax: limits.chatMessages.dailyMax,
            tier: limits.tier
        };
    }
}
