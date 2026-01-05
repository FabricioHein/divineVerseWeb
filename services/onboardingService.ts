import { db } from './firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { UserOnboardingData } from '../types/onboarding';
import { getAgeRange } from '../config/onboardingConfig';

export class OnboardingService {
    private static readonly COLLECTION = 'user_onboarding';
    private static readonly VERSION = '1.0';

    /**
     * Salva dados do onboarding no Firebase
     */
    static async saveOnboardingData(data: Partial<UserOnboardingData>): Promise<void> {
        try {
            if (!data.userId) {
                throw new Error('userId é obrigatório');
            }

            const onboardingData: UserOnboardingData = {
                userId: data.userId,
                language: data.language || 'pt-BR',
                age: data.age || 0,
                ageRange: data.age ? getAgeRange(data.age) : undefined,
                interests: data.interests || [],
                religion: data.religion || 'nao_informado',
                completedAt: serverTimestamp(),
                onboardingVersion: this.VERSION
            };

            const docRef = doc(db, this.COLLECTION, data.userId);
            await setDoc(docRef, onboardingData);

            console.log('✅ Dados de onboarding salvos:', onboardingData);
        } catch (error) {
            console.error('❌ Erro ao salvar onboarding:', error);
            throw error;
        }
    }

    /**
     * Verifica se usuário já completou o onboarding
     */
    static async hasCompletedOnboarding(userId: string): Promise<boolean> {
        try {
            const docRef = doc(db, this.COLLECTION, userId);
            const docSnap = await getDoc(docRef);
            return docSnap.exists();
        } catch (error) {
            console.error('❌ Erro ao verificar onboarding:', error);
            return false;
        }
    }

    /**
     * Busca dados do onboarding do usuário
     */
    static async getOnboardingData(userId: string): Promise<UserOnboardingData | null> {
        try {
            const docRef = doc(db, this.COLLECTION, userId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return docSnap.data() as UserOnboardingData;
            }

            return null;
        } catch (error) {
            console.error('❌ Erro ao buscar onboarding:', error);
            return null;
        }
    }

    /**
     * Atualiza dados parciais do onboarding
     */
    static async updateOnboardingData(
        userId: string,
        updates: Partial<UserOnboardingData>
    ): Promise<void> {
        try {
            const docRef = doc(db, this.COLLECTION, userId);
            await setDoc(docRef, updates, { merge: true });
            console.log('✅ Dados de onboarding atualizados');
        } catch (error) {
            console.error('❌ Erro ao atualizar onboarding:', error);
            throw error;
        }
    }
}
