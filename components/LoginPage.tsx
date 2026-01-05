import React, { useEffect } from 'react';
import { ClearDataService } from '../services/clearDataService';

/**
 * Componente de Login que limpa dados automaticamente ao carregar
 */
const LoginPage: React.FC = () => {
    useEffect(() => {
        // Limpar dados ao carregar a página de login
        console.log('🧹 Página de login carregada - Limpando dados...');
        ClearDataService.clearAllLocalData();
    }, []);

    const handleLogin = async () => {
        // Implementar lógica de login
        console.log('Login...');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-3xl p-8 text-white shadow-2xl">
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4">📖</div>
                    <h1 className="text-4xl font-black mb-2">DivineVerse</h1>
                    <p className="text-emerald-200">Sua jornada espiritual começa aqui</p>
                </div>

                <div className="space-y-4">
                    <button
                        onClick={handleLogin}
                        className="w-full bg-white text-emerald-900 font-bold py-4 rounded-2xl hover:bg-emerald-100 transition-colors flex items-center justify-center gap-3"
                    >
                        <i className="fa-brands fa-google text-xl"></i>
                        Continuar com Google
                    </button>

                    <button
                        onClick={handleLogin}
                        className="w-full bg-white/10 border-2 border-white/20 text-white font-bold py-4 rounded-2xl hover:bg-white/20 transition-colors flex items-center justify-center gap-3"
                    >
                        <i className="fa-solid fa-envelope text-xl"></i>
                        Continuar com Email
                    </button>
                </div>

                <p className="text-center text-sm text-white/60 mt-8">
                    Ao continuar, você concorda com nossos Termos de Uso e Política de Privacidade
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
