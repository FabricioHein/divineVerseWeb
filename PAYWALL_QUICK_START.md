# 🚀 Guia Rápido - Implementação de Paywalls

## ✅ Checklist de Implementação

### **1. Configurar Firebase** ⚙️

Adicione as regras de segurança no Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /paywall_events/{eventId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
    
    match /paywall_stats/{statsId} {
      allow read: if true;
      allow write: if false;
    }
    
    match /user_paywall_history/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

### **2. Testar Componente de Exemplo** 🧪

Adicione a rota no seu app para testar:

```typescript
// Em App.tsx ou router
import PaywallExample from './components/PaywallExample';

// Adicionar rota:
<Route path="/paywall-test" element={<PaywallExample />} />
```

Acesse: `http://localhost:5173/paywall-test`

---

### **3. Implementar no App Real** 💻

#### **Exemplo 1: Mostrar ao atingir limite**

```typescript
import { usePaywall } from './hooks/usePaywall';
import PaywallManager from './components/paywall/PaywallManager';

function FeatureComponent() {
    const [featureCount, setFeatureCount] = useState(0);
    const FEATURE_LIMIT = 5;

    const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
        userId: user.uid,
        userStage: 'feature_limit_reached',
        autoShow: false
    });

    const useFeature = () => {
        if (featureCount >= FEATURE_LIMIT && !user.isPremium) {
            openPaywall(); // Mostrar paywall
            return;
        }
        setFeatureCount(prev => prev + 1);
        // ... usar feature
    };

    return (
        <>
            <button onClick={useFeature}>Usar Feature</button>

            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="feature_limit_reached"
                    lang={currentLanguage}
                    onDismiss={closePaywall}
                    onPurchaseSuccess={() => {
                        // Atualizar status premium
                        user.isPremium = true;
                        closePaywall();
                    }}
                />
            )}
        </>
    );
}
```

#### **Exemplo 2: Mostrar para novos usuários**

```typescript
function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Quando usuário fizer login
        const checkNewUser = async () => {
            if (user && !user.isPremium) {
                const accountAge = calculateAccountAge(user.createdAt);
                
                if (accountAge <= 3) {
                    // Mostrar paywall após 30 segundos
                    setTimeout(() => {
                        openPaywall();
                    }, 30000);
                }
            }
        };

        checkNewUser();
    }, [user]);

    // ... resto do código
}
```

#### **Exemplo 3: Botão "Upgrade" no menu**

```typescript
function SettingsMenu() {
    const { openPaywall } = usePaywall({
        userId: user.uid,
        userStage: 'engaged_member',
        autoShow: false
    });

    return (
        <div className="menu">
            <button onClick={openPaywall} className="upgrade-btn">
                <i className="fa-solid fa-crown"></i>
                Upgrade para Premium
            </button>
        </div>
    );
}
```

---

### **4. Determinar User Stage Automaticamente** 🎯

```typescript
import { PaywallService } from './services/paywallService';

function determineUserStage(user: User): UserStage {
    const now = Date.now();
    const accountCreated = user.createdAt.toMillis();
    const accountAge = Math.floor((now - accountCreated) / (1000 * 60 * 60 * 24)); // dias

    const sessionCount = user.sessionCount || 0;
    const lastSession = user.lastSessionAt?.toMillis() || now;
    const lastSessionDays = Math.floor((now - lastSession) / (1000 * 60 * 60 * 24));

    const featureUsage = user.featureUsageCount || 0;

    return PaywallService.determineUserStage(
        accountAge,
        sessionCount,
        lastSessionDays,
        featureUsage
    );
}

// Usar:
const userStage = determineUserStage(currentUser);
```

---

### **5. Monitorar Conversões** 📊

```typescript
import { PaywallService } from './services/paywallService';

async function showPaywallStats() {
    const ranking = await PaywallService.getPaywallRanking();

    console.table(ranking.map(stat => ({
        Paywall: stat.paywallId,
        Variante: stat.variant,
        Views: stat.views,
        Conversões: stat.subscribes,
        Taxa: `${stat.conversionRate.toFixed(2)}%`
    })));
}

// Chamar periodicamente ou criar dashboard
showPaywallStats();
```

---

## 📍 Pontos Estratégicos para Mostrar Paywalls

### **1. Ao atingir limites** 🔒
- Limite de histórias lidas
- Limite de estudos gerados
- Limite de mensagens no chat
- Limite de áudios ouvidos

### **2. Ao tentar acessar features premium** ⭐
- Planos de estudo avançados
- Grupos privados
- Recursos exclusivos
- Conteúdo premium

### **3. Após engajamento positivo** 💚
- Completar primeiro estudo
- Usar app por 3 dias seguidos
- Compartilhar conteúdo
- Dar feedback positivo

### **4. Retorno após inatividade** 👋
- Usuário volta após 7+ dias
- Oferta especial de boas-vindas
- Timer de urgência

### **5. Momentos de alto valor** 🎯
- Após completar objetivo
- Ao atingir marco importante
- Durante experiência positiva

---

## 🎨 Customizar Paywalls

### **Editar Textos**

Arquivo: `config/paywallConfigs.ts`

```typescript
content: {
    'pt-BR': {
        title: 'Seu Novo Título Aqui',
        subtitle: 'Seu Novo Subtítulo',
        features: [
            '✨ Nova Feature 1',
            '🚀 Nova Feature 2',
            // ...
        ],
        cta: 'Seu Novo CTA',
        dismissText: 'Não, obrigado'
    }
}
```

### **Editar Cores e Design**

```typescript
design: {
    theme: 'gradient', // 'dark' | 'light' | 'gradient'
    accentColor: '#10b981', // Cor principal
    layout: 'vertical', // Layout do paywall
    showTimer: true, // Mostrar timer
    showDiscount: true // Mostrar badge de desconto
}
```

---

## 🧪 Testar Localmente

### **1. Testar Paywall Específico**

```typescript
import { PAYWALL_CONFIGS } from './config/paywallConfigs';

const config = PAYWALL_CONFIGS.find(p => p.id === 'welcome_premium');

<PaywallManager
    config={config}
    userStage="new_member"
    lang="pt-BR"
    onDismiss={() => console.log('Fechado')}
    onPurchaseSuccess={() => console.log('Sucesso')}
/>
```

### **2. Testar Todos os Paywalls**

Use o componente `PaywallExample.tsx` criado:

```bash
# Acessar no navegador:
http://localhost:5173/paywall-test
```

### **3. Testar Tracking**

```typescript
// Abrir console do Firebase
// Ir para Firestore
// Verificar coleções:
// - paywall_events
// - paywall_stats
// - user_paywall_history
```

---

## 🔥 Dicas de Otimização

### **1. Timing Perfeito** ⏰
- Não mostre paywall imediatamente
- Espere usuário ter experiência positiva
- Use delays estratégicos (30s, 1min, etc)

### **2. Contexto Relevante** 🎯
- Mostre paywall relacionado ao que usuário está fazendo
- Use user stage apropriado
- Personalize mensagem

### **3. Teste A/B** 🧪
- Compare variantes A e B
- Monitore taxas de conversão
- Ajuste baseado em dados

### **4. Não Seja Invasivo** 🚫
- Permita fechar facilmente
- Não mostre repetidamente
- Respeite escolha do usuário

### **5. Ofereça Valor Claro** 💎
- Destaque benefícios específicos
- Use linguagem clara
- Mostre o que usuário ganha

---

## 📱 Exemplo Completo de Integração

```typescript
import React, { useState, useEffect } from 'react';
import { usePaywall } from './hooks/usePaywall';
import PaywallManager from './components/paywall/PaywallManager';
import { PaywallService } from './services/paywallService';
import { auth } from './services/firebase';

function App() {
    const [user, setUser] = useState(null);
    const [userStage, setUserStage] = useState('new_member');

    // Determinar stage automaticamente
    useEffect(() => {
        if (user) {
            const stage = PaywallService.determineUserStage(
                user.accountAgeDays,
                user.sessionCount,
                user.daysSinceLastSession,
                user.featureUsageCount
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

    // Mostrar paywall em pontos estratégicos
    const handleFeatureLimit = () => {
        if (!user?.isPremium) {
            openPaywall();
        }
    };

    return (
        <div className="app">
            {/* Seu app aqui */}
            <button onClick={openPaywall}>Upgrade</button>

            {/* Paywall */}
            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage={userStage}
                    lang={user?.language || 'pt-BR'}
                    onDismiss={closePaywall}
                    onPurchaseSuccess={() => {
                        // Atualizar status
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

## ✅ Pronto para Produção!

Após seguir este guia:

- ✅ 5 paywalls funcionais
- ✅ Tracking completo no Firebase
- ✅ Seleção inteligente baseada em performance
- ✅ Suporte multilíngue
- ✅ A/B testing automático
- ✅ Fácil de customizar e expandir

**Boa sorte com suas conversões! 🚀**
