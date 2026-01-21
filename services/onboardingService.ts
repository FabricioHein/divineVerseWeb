import { db } from './firebase';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { UserOnboardingData } from '../types/onboarding';
import { getAgeRange } from '../config/onboardingConfig';

export class OnboardingService {
    private static readonly COLLECTION = 'users';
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
                onboardingVersion: this.VERSION,
                isCompleted: true
            };

            const docRef = doc(db, this.COLLECTION, data.userId);
            // Salva dentro do campo 'onboarding' no documento do usuário
            await setDoc(docRef, { onboarding: onboardingData }, { merge: true });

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

            if (docSnap.exists()) {
                const data = docSnap.data();
                return data.onboarding?.isCompleted === true;
            }

            return false;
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
                const data = docSnap.data();
                return data.onboarding as UserOnboardingData;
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
            // Atualiza apenas os campos dentro do objeto 'onboarding'
            // Precisamos mapear updates para "onboarding.campo" se quisermos atualizar deep fields sem sobrescrever o objeto onboarding inteiro,
            // mas como é merge, se passarmos { onboarding: { ...updates } } com merge: true, ele vai dar merge no objeto onboarding.
            // Porém, cuidado com arrays e objetos aninhados.
            // Para simplificar e garantir segurança, vamos ler e salvar ou usar dot notation.
            // O update do firestore suporta "onboarding.field": value

            // Convertendo updates para dot notation para update atomic
            // Mas setDoc merge funciona bem para top levels.

            // Vamos usar o setDoc com merge NO OBJETO ONBOARDING

            const nestedUpdates: any = {};
            Object.keys(updates).forEach(key => {
                nestedUpdates[`onboarding.${key}`] = (updates as any)[key];
            });

            // Usando updateDoc se tivermos certeza que o doc existe, ou setDoc com merge
            // Aqui estamos usando setDoc com merge no código original, vamos manter mas ajustar a estrutura.

            await setDoc(docRef, { onboarding: updates }, { merge: true });
            console.log('✅ Dados de onboarding atualizados');
        } catch (error) {
            console.error('❌ Erro ao atualizar onboarding:', error);
            throw error;
        }
    }
}
