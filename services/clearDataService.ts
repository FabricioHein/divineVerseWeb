/**
 * Serviço para gerenciar limpeza de dados locais
 * Limpa cache, localStorage, sessionStorage ao fazer logout
 */

export class ClearDataService {
    /**
     * Limpa TODOS os dados locais do navegador
     */
    static clearAllLocalData(): void {
        try {
            console.log('🧹 Limpando dados locais...');

            // 1. Limpar localStorage
            localStorage.clear();
            console.log('✅ localStorage limpo');

            // 2. Limpar sessionStorage
            sessionStorage.clear();
            console.log('✅ sessionStorage limpo');

            // 3. Limpar cookies (se houver)
            this.clearCookies();
            console.log('✅ Cookies limpos');

            // 4. Limpar cache do Service Worker (se houver)
            this.clearServiceWorkerCache();

            console.log('✅ Todos os dados locais foram limpos!');
        } catch (error) {
            console.error('❌ Erro ao limpar dados:', error);
        }
    }

    /**
     * Limpa apenas dados específicos do app (mantém outros dados)
     */
    static clearAppData(): void {
        try {
            console.log('🧹 Limpando dados do app...');

            // Lista de chaves para remover do localStorage
            const keysToRemove = [
                'user',
                'authToken',
                'userPreferences',
                'cachedPlans',
                'onboardingData',
                'paywallHistory',
                'lastSession',
                // Adicione outras chaves específicas do seu app
            ];

            keysToRemove.forEach(key => {
                localStorage.removeItem(key);
                sessionStorage.removeItem(key);
            });

            console.log('✅ Dados do app limpos!');
        } catch (error) {
            console.error('❌ Erro ao limpar dados do app:', error);
        }
    }

    /**
     * Limpa todos os cookies
     */
    private static clearCookies(): void {
        const cookies = document.cookie.split(';');

        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i];
            const eqPos = cookie.indexOf('=');
            const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
            document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
        }
    }

    /**
     * Limpa cache do Service Worker
     */
    private static async clearServiceWorkerCache(): Promise<void> {
        if ('caches' in window) {
            try {
                const cacheNames = await caches.keys();
                await Promise.all(
                    cacheNames.map(cacheName => caches.delete(cacheName))
                );
                console.log('✅ Cache do Service Worker limpo');
            } catch (error) {
                console.error('❌ Erro ao limpar cache do Service Worker:', error);
            }
        }
    }

    /**
     * Limpa dados e recarrega a página
     */
    static clearAndReload(): void {
        this.clearAllLocalData();
        setTimeout(() => {
            window.location.href = '/login'; // ou sua rota de login
        }, 500);
    }

    /**
     * Limpa dados e redireciona para login
     */
    static clearAndRedirectToLogin(): void {
        this.clearAllLocalData();
        window.location.href = '/login';
    }
}
