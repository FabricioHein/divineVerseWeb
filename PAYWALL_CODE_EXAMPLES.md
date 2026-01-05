# 📋 Exemplos de Código - Copy & Paste

## 🚀 Implementações Prontas

### **1. Mostrar Paywall ao Atingir Limite de Features**

```typescript
import React, { useState } from 'react';
import { usePaywall, PaywallManager } from '../paywall';
import { auth } from '../services/firebase';

function FeatureLimitExample() {
    const [featureCount, setFeatureCount] = useState(0);
    const FEATURE_LIMIT = 5;
    const user = auth.currentUser;

    const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
        userId: user?.uid || 'anonymous',
        userStage: 'feature_limit_reached',
        autoShow: false
    });

    const handleUseFeature = () => {
        // Verificar se atingiu limite e não é premium
        if (featureCount >= FEATURE_LIMIT && !user?.isPremium) {
            openPaywall();
            return;
        }

        // Usar feature normalmente
        setFeatureCount(prev => prev + 1);
        console.log(`Feature usada ${featureCount + 1}/${FEATURE_LIMIT}`);
    };

    return (
        <div>
            <button onClick={handleUseFeature}>
                Usar Feature ({featureCount}/{FEATURE_LIMIT})
            </button>

            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="feature_limit_reached"
                    lang="pt-BR"
                    onDismiss={closePaywall}
                    onPurchaseSuccess={() => {
                        console.log('Usuário se tornou premium!');
                        closePaywall();
                    }}
                />
            )}
        </div>
    );
}

export default FeatureLimitExample;
```

---

### **2. Mostrar Paywall para Novos Usuários (Após Delay)**

```typescript
import React, { useEffect } from 'react';
import { usePaywall, PaywallManager } from '../paywall';
import { auth } from '../services/firebase';

function NewUserWelcome() {
    const user = auth.currentUser;

    const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
        userId: user?.uid || 'anonymous',
        userStage: 'new_member',
        autoShow: false
    });

    useEffect(() => {
        // Verificar se é novo usuário
        const checkNewUser = () => {
            if (!user || user.isPremium) return;

            const accountCreated = user.metadata.creationTime;
            const accountAge = Date.now() - new Date(accountCreated).getTime();
            const threeDaysInMs = 3 * 24 * 60 * 60 * 1000;

            // Se conta tem menos de 3 dias
            if (accountAge < threeDaysInMs) {
                // Mostrar paywall após 30 segundos
                setTimeout(() => {
                    openPaywall();
                }, 30000); // 30 segundos
            }
        };

        checkNewUser();
    }, [user, openPaywall]);

    return (
        <>
            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="new_member"
                    lang="pt-BR"
                    onDismiss={closePaywall}
                    onPurchaseSuccess={closePaywall}
                />
            )}
        </>
    );
}

export default NewUserWelcome;
```

---

### **3. Botão "Upgrade" no Menu/Settings**

```typescript
import React from 'react';
import { usePaywall, PaywallManager } from '../paywall';
import { auth } from '../services/firebase';

function UpgradeButton() {
    const user = auth.currentUser;

    const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
        userId: user?.uid || 'anonymous',
        userStage: 'engaged_member',
        autoShow: false
    });

    if (user?.isPremium) {
        return null; // Não mostrar se já é premium
    }

    return (
        <>
            <button
                onClick={openPaywall}
                className="upgrade-button bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
                <i className="fa-solid fa-crown mr-2"></i>
                Upgrade para Premium
            </button>

            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="engaged_member"
                    lang="pt-BR"
                    onDismiss={closePaywall}
                    onPurchaseSuccess={() => {
                        // Atualizar status do usuário
                        window.location.reload(); // ou atualizar estado
                    }}
                />
            )}
        </>
    );
}

export default UpgradeButton;
```

---

### **4. Detectar User Stage Automaticamente**

```typescript
import { PaywallService } from '../paywall';

interface UserData {
    createdAt: Date;
    sessionCount: number;
    lastSessionAt: Date;
    featureUsageCount: number;
}

function detectUserStage(userData: UserData): UserStage {
    const now = Date.now();
    
    // Calcular idade da conta em dias
    const accountAge = Math.floor(
        (now - userData.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    // Calcular dias desde última sessão
    const lastSessionDays = Math.floor(
        (now - userData.lastSessionAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Usar método do serviço
    return PaywallService.determineUserStage(
        accountAge,
        userData.sessionCount,
        lastSessionDays,
        userData.featureUsageCount
    );
}

// Exemplo de uso:
const user = {
    createdAt: new Date('2026-01-03'),
    sessionCount: 5,
    lastSessionAt: new Date(),
    featureUsageCount: 3
};

const stage = detectUserStage(user);
console.log('User stage:', stage); // 'new_member'
```

---

### **5. Mostrar Paywall de Retorno (Welcome Back)**

```typescript
import React, { useEffect } from 'react';
import { usePaywall, PaywallManager } from '../paywall';
import { auth } from '../services/firebase';

function WelcomeBackPaywall() {
    const user = auth.currentUser;

    const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
        userId: user?.uid || 'anonymous',
        userStage: 'returning_member',
        autoShow: false
    });

    useEffect(() => {
        const checkReturningUser = () => {
            if (!user || user.isPremium) return;

            const lastSession = user.metadata.lastSignInTime;
            const daysSinceLastSession = Math.floor(
                (Date.now() - new Date(lastSession).getTime()) / (1000 * 60 * 60 * 24)
            );

            // Se usuário voltou após 7+ dias
            if (daysSinceLastSession >= 7) {
                // Mostrar paywall especial de boas-vindas
                setTimeout(() => {
                    openPaywall();
                }, 2000); // 2 segundos
            }
        };

        checkReturningUser();
    }, [user, openPaywall]);

    return (
        <>
            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="returning_member"
                    lang="pt-BR"
                    onDismiss={closePaywall}
                    onPurchaseSuccess={closePaywall}
                />
            )}
        </>
    );
}

export default WelcomeBackPaywall;
```

---

### **6. Visualizar Estatísticas de Conversão**

```typescript
import React, { useEffect, useState } from 'react';
import { PaywallService, PaywallStats } from '../paywall';

function PaywallStatsView() {
    const [stats, setStats] = useState<PaywallStats[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadStats = async () => {
            setLoading(true);
            try {
                const ranking = await PaywallService.getPaywallRanking();
                setStats(ranking);
            } catch (error) {
                console.error('Erro ao carregar stats:', error);
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, []);

    if (loading) {
        return <div>Carregando estatísticas...</div>;
    }

    return (
        <div className="stats-container">
            <h2>Ranking de Paywalls por Conversão</h2>
            
            <table className="stats-table">
                <thead>
                    <tr>
                        <th>Paywall</th>
                        <th>Variante</th>
                        <th>Views</th>
                        <th>Conversões</th>
                        <th>Taxa</th>
                    </tr>
                </thead>
                <tbody>
                    {stats.map((stat, idx) => (
                        <tr key={`${stat.paywallId}_${stat.variant}`}>
                            <td>{stat.paywallId}</td>
                            <td>{stat.variant}</td>
                            <td>{stat.views}</td>
                            <td>{stat.subscribes}</td>
                            <td className={stat.conversionRate > 10 ? 'high' : 'normal'}>
                                {stat.conversionRate.toFixed(2)}%
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default PaywallStatsView;
```

---

### **7. Integração Completa no App.tsx**

```typescript
import React, { useState, useEffect } from 'react';
import { usePaywall, PaywallManager, PaywallService } from './paywall';
import { auth } from './services/firebase';
import { UserStage } from './types/paywall';

function App() {
    const [user, setUser] = useState(null);
    const [userStage, setUserStage] = useState<UserStage>('new_member');
    const [currentLanguage, setCurrentLanguage] = useState('pt-BR');

    // Monitorar autenticação
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
            setUser(firebaseUser);
        });

        return () => unsubscribe();
    }, []);

    // Determinar user stage automaticamente
    useEffect(() => {
        if (user) {
            // Buscar dados do usuário do Firestore
            const userData = {
                accountAgeDays: 2,
                sessionCount: 5,
                daysSinceLastSession: 0,
                featureUsageCount: 3
            };

            const stage = PaywallService.determineUserStage(
                userData.accountAgeDays,
                userData.sessionCount,
                userData.daysSinceLastSession,
                userData.featureUsageCount
            );

            setUserStage(stage);
        }
    }, [user]);

    // Hook do paywall
    const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
        userId: user?.uid || 'anonymous',
        userStage,
        autoShow: false
    });

    return (
        <div className="app">
            {/* Seu app aqui */}
            <header>
                <button onClick={openPaywall}>
                    <i className="fa-solid fa-crown"></i>
                    Upgrade
                </button>
            </header>

            <main>
                {/* Conteúdo do app */}
            </main>

            {/* Paywall */}
            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage={userStage}
                    lang={currentLanguage}
                    onDismiss={closePaywall}
                    onPurchaseSuccess={() => {
                        console.log('✅ Compra realizada!');
                        // Atualizar status premium
                        setUser({ ...user, isPremium: true });
                        closePaywall();
                    }}
                />
            )}
        </div>
    );
}

export default App;
```

---

### **8. Forçar Exibição de Paywall Específico (Para Testes)**

```typescript
import React, { useState } from 'react';
import { PAYWALL_CONFIGS, PaywallManager } from '../paywall';

function PaywallTester() {
    const [selectedPaywallId, setSelectedPaywallId] = useState('welcome_premium');
    const [showPaywall, setShowPaywall] = useState(false);

    const paywallConfig = PAYWALL_CONFIGS.find(p => p.id === selectedPaywallId);

    return (
        <div className="paywall-tester">
            <h2>Testar Paywalls</h2>

            <select
                value={selectedPaywallId}
                onChange={(e) => setSelectedPaywallId(e.target.value)}
            >
                {PAYWALL_CONFIGS.map(config => (
                    <option key={config.id} value={config.id}>
                        {config.name} ({config.variant})
                    </option>
                ))}
            </select>

            <button onClick={() => setShowPaywall(true)}>
                Mostrar Paywall
            </button>

            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="new_member"
                    lang="pt-BR"
                    onDismiss={() => setShowPaywall(false)}
                    onPurchaseSuccess={() => {
                        alert('Teste: Compra realizada!');
                        setShowPaywall(false);
                    }}
                />
            )}
        </div>
    );
}

export default PaywallTester;
```

---

## 🎯 Dicas de Uso

1. **Copie o exemplo** que mais se adequa ao seu caso
2. **Ajuste os parâmetros** (userId, userStage, lang)
3. **Teste localmente** antes de colocar em produção
4. **Monitore as métricas** no Firebase Console

---

**Todos os exemplos estão prontos para usar! 🚀**
