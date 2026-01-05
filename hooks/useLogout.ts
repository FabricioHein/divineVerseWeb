import { useCallback } from 'react';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';
import { ClearDataService } from '../services/clearDataService';

/**
 * Hook para gerenciar logout com limpeza automática de dados
 * 
 * @example
 * const { logout, isLoggingOut } = useLogout();
 * 
 * <button onClick={logout}>Sair</button>
 */
export const useLogout = () => {
    const logout = useCallback(async () => {
        try {
            console.log('🚪 Iniciando logout...');

            // 1. Fazer logout do Firebase
            await signOut(auth);
            console.log('✅ Logout do Firebase concluído');

            // 2. Limpar todos os dados locais
            ClearDataService.clearAllLocalData();

            // 3. Redirecionar para login
            setTimeout(() => {
                window.location.href = '/login';
            }, 500);

        } catch (error) {
            console.error('❌ Erro ao fazer logout:', error);
            // Mesmo com erro, limpar dados e redirecionar
            ClearDataService.clearAndRedirectToLogin();
        }
    }, []);

    return { logout };
};
