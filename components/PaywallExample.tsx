import React, { useState } from 'react';
import { usePaywall } from '../hooks/usePaywall';
import PaywallManager from '../components/paywall/PaywallManager';
import { PaywallService } from '../services/paywallService';
import { UserStage } from '../types/paywall';
import { Language } from '../types';

/**
 * Exemplo de uso do sistema de paywalls
 * Este componente demonstra como integrar os paywalls no seu app
 */
const PaywallExample: React.FC = () => {
    const [userId] = useState('user_123'); // Substituir pelo ID real do usuário
    const [currentLanguage] = useState<Language>('pt-BR');
    const [selectedStage, setSelectedStage] = useState<UserStage>('new_member');

    // Usar o hook customizado
    const { showPaywall, paywallConfig, openPaywall, closePaywall, isLoading } = usePaywall({
        userId,
        userStage: selectedStage,
        autoShow: false // Mudar para true para mostrar automaticamente
    });

    // Exemplo de determinação automática de stage
    const determineStage = () => {
        const accountAge = 2; // dias
        const sessionCount = 5;
        const lastSessionDays = 0;
        const featureUsage = 3;

        const stage = PaywallService.determineUserStage(
            accountAge,
            sessionCount,
            lastSessionDays,
            featureUsage
        );

        setSelectedStage(stage);
        console.log(`🎯 User stage determinado: ${stage}`);
    };

    const stages: { value: UserStage; label: string }[] = [
        { value: 'new_member', label: '🆕 Novo Membro' },
        { value: 'engaged_member', label: '✨ Membro Engajado' },
        { value: 'feature_limit_reached', label: '🔒 Limite Atingido' },
        { value: 'returning_member', label: '👋 Retornou' },
        { value: 'high_engagement', label: '🚀 Alto Engajamento' }
    ];

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-4xl font-black mb-8 text-gray-900">
                    🎯 Sistema de Paywalls - Exemplo
                </h1>

                {/* Controles */}
                <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
                    <h2 className="text-2xl font-bold mb-4">Controles</h2>

                    {/* Seletor de Stage */}
                    <div className="mb-4">
                        <label className="block text-sm font-bold mb-2">
                            Etapa do Usuário (User Stage):
                        </label>
                        <select
                            value={selectedStage}
                            onChange={(e) => setSelectedStage(e.target.value as UserStage)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        >
                            {stages.map(stage => (
                                <option key={stage.value} value={stage.value}>
                                    {stage.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Botões */}
                    <div className="flex gap-3">
                        <button
                            onClick={openPaywall}
                            disabled={isLoading}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <i className="fa-solid fa-circle-notch fa-spin mr-2"></i>
                                    Carregando...
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-rocket mr-2"></i>
                                    Abrir Paywall
                                </>
                            )}
                        </button>

                        <button
                            onClick={determineStage}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                        >
                            <i className="fa-solid fa-wand-magic-sparkles mr-2"></i>
                            Auto-Detectar Stage
                        </button>
                    </div>
                </div>

                {/* Informações */}
                <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
                    <h2 className="text-2xl font-bold mb-4">Informações</h2>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="font-semibold">User Stage Atual:</span>
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-bold">
                                {selectedStage}
                            </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="font-semibold">Paywall Selecionado:</span>
                            <span className="text-gray-700">
                                {paywallConfig ? `${paywallConfig.name} (${paywallConfig.variant})` : 'Nenhum'}
                            </span>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="font-semibold">Status:</span>
                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${showPaywall ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                }`}>
                                {showPaywall ? 'Exibindo' : 'Oculto'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Descrição dos Paywalls */}
                <div className="bg-white rounded-2xl p-6 shadow-lg">
                    <h2 className="text-2xl font-bold mb-4">Paywalls Disponíveis</h2>

                    <div className="space-y-3">
                        <div className="p-4 border-l-4 border-emerald-500 bg-emerald-50 rounded">
                            <h3 className="font-bold text-emerald-900">Welcome Premium</h3>
                            <p className="text-sm text-emerald-700">Para novos membros - Design gradient acolhedor</p>
                        </div>

                        <div className="p-4 border-l-4 border-amber-500 bg-amber-50 rounded">
                            <h3 className="font-bold text-amber-900">Feature Unlock</h3>
                            <p className="text-sm text-amber-700">Limite atingido - Design dark urgente</p>
                        </div>

                        <div className="p-4 border-l-4 border-purple-500 bg-purple-50 rounded">
                            <h3 className="font-bold text-purple-900">Power User</h3>
                            <p className="text-sm text-purple-700">Usuários engajados - Design light profissional</p>
                        </div>

                        <div className="p-4 border-l-4 border-pink-500 bg-pink-50 rounded">
                            <h3 className="font-bold text-pink-900">Welcome Back</h3>
                            <p className="text-sm text-pink-700">Retorno - Design premium com timer e desconto</p>
                        </div>

                        <div className="p-4 border-l-4 border-cyan-500 bg-cyan-50 rounded">
                            <h3 className="font-bold text-cyan-900">Simple Upgrade</h3>
                            <p className="text-sm text-cyan-700">Alta atividade - Design minimal direto</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Renderizar Paywall */}
            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage={selectedStage}
                    lang={currentLanguage}
                    onDismiss={closePaywall}
                    onPurchaseSuccess={() => {
                        console.log('✅ Compra realizada com sucesso!');
                        alert('Compra realizada com sucesso!');
                        closePaywall();
                    }}
                />
            )}
        </div>
    );
};

export default PaywallExample;
