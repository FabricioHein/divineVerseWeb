import { db } from './firebase';
import { collection, addDoc, query, where, getDocs, orderBy, limit, serverTimestamp, doc, getDoc, setDoc } from 'firebase/firestore';
import { PaywallConfig, PaywallTrackingEvent, PaywallStats, UserStage, PaywallVariant, PaywallEvent } from '../types/paywall';
import { PAYWALL_CONFIGS } from '../config/paywallConfigs';

export class PaywallService {
    private static readonly COLLECTION = 'paywall_events';
    private static readonly STATS_COLLECTION = 'paywall_stats';
    private static readonly USER_HISTORY_COLLECTION = 'user_paywall_history';

    /**
     * Registra um evento de paywall no Firebase
     */
    static async trackEvent(
        userId: string,
        paywallId: string,
        userStage: UserStage,
        variant: PaywallVariant,
        event: PaywallEvent,
        metadata?: any
    ): Promise<void> {
        try {
            const trackingEvent: PaywallTrackingEvent = {
                userId,
                paywallId,
                userStage,
                variant,
                event,
                timestamp: serverTimestamp(),
                metadata
            };

            await addDoc(collection(db, this.COLLECTION), trackingEvent);
            console.log(`📊 Paywall event tracked: ${paywallId} - ${event}`);

            // Atualizar estatísticas
            await this.updateStats(paywallId, variant, event);

            // Atualizar histórico do usuário
            await this.updateUserHistory(userId, paywallId);
        } catch (error) {
            console.error('❌ Erro ao registrar evento de paywall:', error);
        }
    }

    /**
     * Atualiza estatísticas do paywall
     */
    private static async updateStats(
        paywallId: string,
        variant: PaywallVariant,
        event: PaywallEvent
    ): Promise<void> {
        try {
            const statsId = `${paywallId}_${variant}`;
            const statsRef = doc(db, this.STATS_COLLECTION, statsId);
            const statsSnap = await getDoc(statsRef);

            let stats: PaywallStats;

            if (statsSnap.exists()) {
                stats = statsSnap.data() as PaywallStats;
            } else {
                stats = {
                    paywallId,
                    variant,
                    views: 0,
                    subscribes: 0,
                    dismisses: 0,
                    conversionRate: 0,
                    lastUpdated: serverTimestamp()
                };
            }

            // Incrementar contador apropriado
            if (event === 'view') stats.views++;
            if (event === 'subscribe') stats.subscribes++;
            if (event === 'dismiss') stats.dismisses++;

            // Calcular taxa de conversão
            stats.conversionRate = stats.views > 0 ? (stats.subscribes / stats.views) * 100 : 0;
            stats.lastUpdated = serverTimestamp();

            await setDoc(statsRef, stats);
        } catch (error) {
            console.error('❌ Erro ao atualizar estatísticas:', error);
        }
    }

    /**
     * Atualiza histórico de paywalls visualizados pelo usuário
     */
    private static async updateUserHistory(userId: string, paywallId: string): Promise<void> {
        try {
            const historyRef = doc(db, this.USER_HISTORY_COLLECTION, userId);
            const historySnap = await getDoc(historyRef);

            let history: { paywalls: string[]; lastSeen: any } = {
                paywalls: [],
                lastSeen: {}
            };

            if (historySnap.exists()) {
                history = historySnap.data() as any;
            }

            // Adicionar paywall ao histórico
            if (!history.paywalls.includes(paywallId)) {
                history.paywalls.push(paywallId);
            }

            // Atualizar timestamp
            history.lastSeen[paywallId] = serverTimestamp();

            await setDoc(historyRef, history);
        } catch (error) {
            console.error('❌ Erro ao atualizar histórico:', error);
        }
    }

    /**
     * Seleciona o melhor paywall para exibir baseado no user stage e performance
     */
    static async selectPaywall(userId: string, userStage: UserStage): Promise<PaywallConfig | null> {
        try {
            console.log(`🎯 Selecionando paywall para stage: ${userStage}`);

            // Buscar histórico do usuário
            const userHistory = await this.getUserHistory(userId);

            // Filtrar paywalls aplicáveis ao stage atual
            const applicablePaywalls = PAYWALL_CONFIGS.filter(config =>
                config.targetStages.includes(userStage)
            );

            if (applicablePaywalls.length === 0) {
                console.warn('⚠️ Nenhum paywall encontrado para este stage');
                return null;
            }

            // Buscar estatísticas de todos os paywalls aplicáveis
            const paywallsWithStats = await Promise.all(
                applicablePaywalls.map(async (config) => {
                    const stats = await this.getPaywallStats(config.id, config.variant);
                    return { config, stats };
                })
            );

            // Filtrar paywalls já vistos recentemente (últimos 3)
            const recentPaywalls = userHistory.paywalls.slice(-3);
            const freshPaywalls = paywallsWithStats.filter(
                ({ config }) => !recentPaywalls.includes(config.id)
            );

            // Se todos foram vistos recentemente, usar todos
            const candidatePaywalls = freshPaywalls.length > 0 ? freshPaywalls : paywallsWithStats;

            // Ordenar por taxa de conversão (maior primeiro) e prioridade
            candidatePaywalls.sort((a, b) => {
                // Priorizar por conversão
                if (a.stats && b.stats) {
                    const conversionDiff = b.stats.conversionRate - a.stats.conversionRate;
                    if (Math.abs(conversionDiff) > 5) return conversionDiff > 0 ? 1 : -1;
                }
                // Se conversão similar, usar prioridade
                return b.config.priority - a.config.priority;
            });

            const selectedPaywall = candidatePaywalls[0]?.config || applicablePaywalls[0];

            console.log(`✅ Paywall selecionado: ${selectedPaywall.id} (variant ${selectedPaywall.variant})`);
            if (candidatePaywalls[0]?.stats) {
                console.log(`   Taxa de conversão: ${candidatePaywalls[0].stats.conversionRate.toFixed(2)}%`);
            }

            return selectedPaywall;
        } catch (error) {
            console.error('❌ Erro ao selecionar paywall:', error);
            // Fallback: retornar primeiro paywall aplicável
            return PAYWALL_CONFIGS.find(config => config.targetStages.includes(userStage)) || null;
        }
    }

    /**
     * Busca histórico de paywalls do usuário
     */
    private static async getUserHistory(userId: string): Promise<{ paywalls: string[]; lastSeen: any }> {
        try {
            const historyRef = doc(db, this.USER_HISTORY_COLLECTION, userId);
            const historySnap = await getDoc(historyRef);

            if (historySnap.exists()) {
                return historySnap.data() as any;
            }

            return { paywalls: [], lastSeen: {} };
        } catch (error) {
            console.error('❌ Erro ao buscar histórico:', error);
            return { paywalls: [], lastSeen: {} };
        }
    }

    /**
     * Busca estatísticas de um paywall
     */
    private static async getPaywallStats(
        paywallId: string,
        variant: PaywallVariant
    ): Promise<PaywallStats | null> {
        try {
            const statsId = `${paywallId}_${variant}`;
            const statsRef = doc(db, this.STATS_COLLECTION, statsId);
            const statsSnap = await getDoc(statsRef);

            if (statsSnap.exists()) {
                return statsSnap.data() as PaywallStats;
            }

            return null;
        } catch (error) {
            console.error('❌ Erro ao buscar estatísticas:', error);
            return null;
        }
    }

    /**
     * Busca ranking de paywalls por taxa de conversão
     */
    static async getPaywallRanking(): Promise<PaywallStats[]> {
        try {
            const statsQuery = query(
                collection(db, this.STATS_COLLECTION),
                orderBy('conversionRate', 'desc'),
                limit(10)
            );

            const snapshot = await getDocs(statsQuery);
            return snapshot.docs.map(doc => doc.data() as PaywallStats);
        } catch (error) {
            console.error('❌ Erro ao buscar ranking:', error);
            return [];
        }
    }

    /**
     * Determina o stage do usuário baseado em seu comportamento
     */
    static determineUserStage(
        accountAge: number, // em dias
        sessionCount: number,
        lastSessionDays: number,
        featureUsage: number
    ): UserStage {
        // Novo membro (primeiros 3 dias)
        if (accountAge <= 3) {
            return 'new_member';
        }

        // Usuário que voltou após inatividade (7+ dias sem usar)
        if (lastSessionDays >= 7) {
            return 'returning_member';
        }

        // Alto engajamento (10+ sessões)
        if (sessionCount >= 10) {
            return 'high_engagement';
        }

        // Limite de features atingido
        if (featureUsage >= 5) {
            return 'feature_limit_reached';
        }

        // Usuário engajado (padrão)
        return 'engaged_member';
    }
}
