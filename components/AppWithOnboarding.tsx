import React, { useState, useEffect } from 'react';
import { auth } from './services/firebase';
import { useOnboarding } from './hooks/useOnboarding';
import OnboardingFlow from './components/OnboardingFlow';

/**
 * Exemplo de integração completa do Onboarding no App
 * 
 * Este componente demonstra como:
 * 1. Verificar se usuário está autenticado
 * 2. Verificar se precisa de onboarding
 * 3. Mostrar onboarding para novos usuários
 * 4. Usar dados do onboarding para personalizar app
 */
function AppWithOnboarding() {
    const [user, setUser] = useState<any>(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Monitorar autenticação
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
            setUser(firebaseUser);
            setAuthLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Hook de onboarding
    const { needsOnboarding, onboardingData, isLoading, markAsCompleted } = useOnboarding(user?.uid || null);

    // Loading inicial (autenticação)
    if (authLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <i className="fa-solid fa-circle-notch fa-spin text-5xl text-emerald-500 mb-4"></i>
                    <p className="text-white text-xl">Carregando...</p>
                </div>
            </div>
        );
    }

    // Usuário não autenticado
    if (!user) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center text-white">
                    <h1 className="text-4xl font-bold mb-4">DivineVerse</h1>
                    <p className="mb-8">Faça login para continuar</p>
                    <button
                        onClick={() => {
                            // Implementar login
                            console.log('Login');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-lg"
                    >
                        Entrar
                    </button>
                </div>
            </div>
        );
    }

    // Loading do onboarding
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <i className="fa-solid fa-circle-notch fa-spin text-5xl text-emerald-500 mb-4"></i>
                    <p className="text-white text-xl">Preparando sua experiência...</p>
                </div>
            </div>
        );
    }

    // Mostrar onboarding para novos usuários
    if (needsOnboarding) {
        return (
            <OnboardingFlow
                userId={user.uid}
                onComplete={(data) => {
                    console.log('✅ Onboarding completo!', data);
                    console.log('📊 Dados coletados:');
                    console.log('   - Idioma:', data.language);
                    console.log('   - Idade:', data.age, `(${data.ageRange})`);
                    console.log('   - Interesses:', data.interests.join(', '));
                    console.log('   - Religião:', data.religion);

                    markAsCompleted(data);

                    // Aqui você pode:
                    // - Redirecionar para home
                    // - Atualizar estado global
                    // - Mostrar mensagem de boas-vindas
                    // - Etc.
                }}
            />
        );
    }

    // App normal (usuário já completou onboarding)
    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <header className="bg-gray-800 p-4">
                <div className="container mx-auto flex items-center justify-between">
                    <h1 className="text-2xl font-bold">DivineVerse</h1>
                    <div className="flex items-center gap-4">
                        {onboardingData && (
                            <span className="text-sm text-gray-400">
                                {onboardingData.language === 'pt-BR' && '🇧🇷'}
                                {onboardingData.language === 'en' && '🇺🇸'}
                                {onboardingData.language === 'es' && '🇪🇸'}
                            </span>
                        )}
                        <button
                            onClick={() => auth.signOut()}
                            className="text-sm text-gray-400 hover:text-white"
                        >
                            Sair
                        </button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto p-8">
                <h2 className="text-3xl font-bold mb-6">Bem-vindo de volta!</h2>

                {/* Mostrar informações do onboarding */}
                {onboardingData && (
                    <div className="bg-gray-800 rounded-2xl p-6 mb-8">
                        <h3 className="text-xl font-bold mb-4">Seu Perfil</h3>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-400">Idioma</p>
                                <p className="font-bold">{onboardingData.language}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-400">Idade</p>
                                <p className="font-bold">{onboardingData.age} anos ({onboardingData.ageRange})</p>
                            </div>
                            <div className="md:col-span-2">
                                <p className="text-sm text-gray-400 mb-2">Interesses</p>
                                <div className="flex flex-wrap gap-2">
                                    {onboardingData.interests.map(interest => (
                                        <span
                                            key={interest}
                                            className="px-3 py-1 bg-emerald-600 rounded-full text-sm"
                                        >
                                            {interest}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-gray-400">Religião</p>
                                <p className="font-bold capitalize">{onboardingData.religion.replace('_', ' ')}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Conteúdo personalizado baseado nos interesses */}
                {onboardingData && (
                    <div className="bg-gray-800 rounded-2xl p-6">
                        <h3 className="text-xl font-bold mb-4">Recomendado para você</h3>
                        <p className="text-gray-400">
                            Baseado nos seus interesses: {onboardingData.interests.join(', ')}
                        </p>
                        {/* Aqui você pode mostrar conteúdo personalizado */}
                    </div>
                )}
            </main>
        </div>
    );
}

export default AppWithOnboarding;
