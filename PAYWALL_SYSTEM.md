# 🎯 Sistema de Paywalls com A/B Testing

## 📋 Visão Geral

Sistema completo de paywalls inteligentes com:
- ✅ **5 paywalls distintos** otimizados para diferentes etapas do usuário
- ✅ **A/B Testing** automático
- ✅ **Tracking completo** no Firebase
- ✅ **Seleção inteligente** baseada em performance
- ✅ **Suporte multilíngue** (pt-BR, en, es)
- ✅ **Designs variados** para maximizar conversão

---

## 🎨 Paywalls Disponíveis

### 1. **Welcome Premium** (`welcome_premium`)
- **Target**: Novos membros (primeiros 3 dias)
- **Design**: Gradient verde, vertical, acolhedor
- **Foco**: Apresentar benefícios premium de forma amigável
- **Variante**: A

### 2. **Feature Unlock** (`feature_unlock`)
- **Target**: Usuários que atingiram limite de features
- **Design**: Dark, card layout, urgente
- **Foco**: Desbloquear acesso imediato
- **Variante**: A

### 3. **Power User** (`power_user`)
- **Target**: Usuários engajados e alta atividade
- **Design**: Light, horizontal, profissional
- **Foco**: Recursos avançados para usuários ativos
- **Variante**: A

### 4. **Welcome Back** (`welcome_back`)
- **Target**: Usuários que retornaram após inatividade
- **Design**: Gradient pink, premium, com timer
- **Foco**: Oferta especial de retorno (30% OFF)
- **Variante**: A

### 5. **Simple Upgrade** (`simple_upgrade`)
- **Target**: Usuários frequentes e alta atividade
- **Design**: Minimal, dark, direto ao ponto
- **Foco**: Conversão rápida sem distrações
- **Variante**: B

---

## 🚀 Como Usar

### **Opção 1: Hook Customizado (Recomendado)**

```typescript
import { usePaywall } from '../hooks/usePaywall';
import PaywallManager from '../components/paywall/PaywallManager';

function MyComponent() {
    const { showPaywall, paywallConfig, openPaywall, closePaywall } = usePaywall({
        userId: user.uid,
        userStage: 'new_member', // ou determinar dinamicamente
        autoShow: false // true para mostrar automaticamente
    });

    return (
        <>
            <button onClick={openPaywall}>Assinar Premium</button>

            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="new_member"
                    lang={currentLanguage}
                    onDismiss={closePaywall}
                    onPurchaseSuccess={() => {
                        console.log('Compra realizada!');
                        closePaywall();
                    }}
                />
            )}
        </>
    );
}
```

### **Opção 2: Uso Direto**

```typescript
import { useState, useEffect } from 'react';
import { PaywallService } from '../services/paywallService';
import PaywallManager from '../components/paywall/PaywallManager';

function MyComponent() {
    const [paywallConfig, setPaywallConfig] = useState(null);
    const [showPaywall, setShowPaywall] = useState(false);

    const openPaywall = async () => {
        const config = await PaywallService.selectPaywall(
            user.uid,
            'feature_limit_reached'
        );
        setPaywallConfig(config);
        setShowPaywall(true);
    };

    return (
        <>
            <button onClick={openPaywall}>Upgrade</button>

            {showPaywall && paywallConfig && (
                <PaywallManager
                    config={paywallConfig}
                    userStage="feature_limit_reached"
                    lang="pt-BR"
                    onDismiss={() => setShowPaywall(false)}
                    onPurchaseSuccess={() => setShowPaywall(false)}
                />
            )}
        </>
    );
}
```

---

## 🎯 Determinando o User Stage

Use o método `determineUserStage` para calcular automaticamente:

```typescript
import { PaywallService } from '../services/paywallService';

const userStage = PaywallService.determineUserStage(
    accountAge,      // dias desde criação da conta
    sessionCount,    // número de sessões
    lastSessionDays, // dias desde última sessão
    featureUsage     // número de features usadas
);

// Exemplos:
// accountAge = 2 → 'new_member'
// lastSessionDays = 10 → 'returning_member'
// sessionCount = 15 → 'high_engagement'
// featureUsage = 6 → 'feature_limit_reached'
// padrão → 'engaged_member'
```

---

## 📊 Tracking e Analytics

### **Eventos Rastreados Automaticamente**

Todos os paywalls rastreiam automaticamente:

1. **View** - Quando o paywall é exibido
2. **Subscribe** - Quando usuário clica em assinar
3. **Dismiss** - Quando usuário fecha o paywall

### **Estrutura dos Dados no Firebase**

**Coleção: `paywall_events`**
```json
{
  "userId": "abc123",
  "paywallId": "welcome_premium",
  "userStage": "new_member",
  "variant": "A",
  "event": "view",
  "timestamp": "2026-01-05T14:00:00Z",
  "metadata": {
    "sessionDuration": 120,
    "planSelected": "Premium Mensal"
  }
}
```

**Coleção: `paywall_stats`**
```json
{
  "paywallId": "welcome_premium",
  "variant": "A",
  "views": 1000,
  "subscribes": 150,
  "dismisses": 850,
  "conversionRate": 15.0,
  "lastUpdated": "2026-01-05T14:00:00Z"
}
```

**Coleção: `user_paywall_history`**
```json
{
  "paywalls": ["welcome_premium", "feature_unlock"],
  "lastSeen": {
    "welcome_premium": "2026-01-05T14:00:00Z",
    "feature_unlock": "2026-01-04T10:00:00Z"
  }
}
```

---

## 📈 Visualizar Estatísticas

```typescript
import { PaywallService } from '../services/paywallService';

// Buscar ranking de paywalls por conversão
const ranking = await PaywallService.getPaywallRanking();

ranking.forEach(stat => {
    console.log(`${stat.paywallId} (${stat.variant}): ${stat.conversionRate}%`);
    console.log(`  Views: ${stat.views}`);
    console.log(`  Subscribes: ${stat.subscribes}`);
});
```

---

## 🎨 Personalizar Paywalls

### **Editar Configuração**

Arquivo: `config/paywallConfigs.ts`

```typescript
{
    id: 'my_custom_paywall',
    name: 'My Custom Paywall',
    variant: 'A',
    targetStages: ['new_member', 'engaged_member'],
    priority: 10, // Maior = mais prioritário
    content: {
        'pt-BR': {
            title: 'Meu Título',
            subtitle: 'Meu Subtítulo',
            features: ['Feature 1', 'Feature 2'],
            cta: 'Assinar Agora',
            dismissText: 'Não, obrigado'
        },
        // ... outros idiomas
    },
    design: {
        theme: 'dark', // 'dark' | 'light' | 'gradient'
        accentColor: '#10b981',
        layout: 'vertical', // 'vertical' | 'horizontal' | 'card' | 'minimal' | 'premium'
        showTimer: false,
        showDiscount: true
    }
}
```

### **Criar Novo Componente de Paywall**

1. Criar arquivo: `components/paywall/PaywallMyCustom.tsx`
2. Implementar seguindo o padrão dos outros paywalls
3. Adicionar no `PaywallManager.tsx`:

```typescript
case 'my_custom_paywall':
    return <PaywallMyCustom {...props} />;
```

---

## 🔍 Lógica de Seleção Inteligente

O sistema seleciona o melhor paywall baseado em:

1. **User Stage** - Filtra paywalls aplicáveis
2. **Histórico** - Evita repetir paywalls recentes (últimos 3)
3. **Taxa de Conversão** - Prioriza paywalls com melhor performance
4. **Prioridade** - Usa prioridade configurada como desempate

```typescript
// Exemplo de seleção:
// User stage: 'new_member'
// Paywalls aplicáveis: welcome_premium (A)
// Histórico: [] (primeiro paywall)
// Resultado: welcome_premium será exibido

// Próxima vez:
// Histórico: [welcome_premium]
// Se houver outro paywall para 'new_member', será exibido
// Caso contrário, welcome_premium pode ser exibido novamente
```

---

## 🧪 Testando

### **Teste Manual**

```typescript
// Forçar exibição de um paywall específico
import { PAYWALL_CONFIGS } from '../config/paywallConfigs';

const config = PAYWALL_CONFIGS.find(p => p.id === 'welcome_premium');

<PaywallManager
    config={config}
    userStage="new_member"
    lang="pt-BR"
    onDismiss={() => console.log('Dismissed')}
    onPurchaseSuccess={() => console.log('Success')}
/>
```

### **Testar Diferentes Stages**

```typescript
const stages: UserStage[] = [
    'new_member',
    'engaged_member',
    'feature_limit_reached',
    'returning_member',
    'high_engagement'
];

stages.forEach(async (stage) => {
    const config = await PaywallService.selectPaywall(userId, stage);
    console.log(`Stage ${stage}: ${config?.id}`);
});
```

---

## 📊 Regras de Firestore

Adicione estas regras no Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Paywall events - apenas escrita autenticada
    match /paywall_events/{eventId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
    }
    
    // Paywall stats - leitura pública, escrita apenas via functions
    match /paywall_stats/{statsId} {
      allow read: if true;
      allow write: if false; // Apenas via Cloud Functions
    }
    
    // User paywall history - apenas o próprio usuário
    match /user_paywall_history/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 🎯 Melhores Práticas

### ✅ **DO**

- Use `usePaywall` hook para gerenciamento simplificado
- Determine user stage dinamicamente baseado em comportamento real
- Monitore estatísticas regularmente para otimizar conversão
- Teste diferentes variantes (A/B testing)
- Personalize conteúdo para cada idioma

### ❌ **DON'T**

- Não mostre o mesmo paywall repetidamente (sistema já evita)
- Não force paywalls em momentos inapropriados
- Não ignore as estatísticas de conversão
- Não use paywalls genéricos para todos os usuários

---

## 📚 Estrutura de Arquivos

```
divineVerseWeb/
├── components/
│   └── paywall/
│       ├── PaywallWelcome.tsx          # Paywall 1
│       ├── PaywallFeatureUnlock.tsx    # Paywall 2
│       ├── PaywallPowerUser.tsx        # Paywall 3
│       ├── PaywallWelcomeBack.tsx      # Paywall 4
│       ├── PaywallSimple.tsx           # Paywall 5
│       └── PaywallManager.tsx          # Gerenciador
├── config/
│   └── paywallConfigs.ts               # Configurações
├── hooks/
│   └── usePaywall.ts                   # Hook customizado
├── services/
│   └── paywallService.ts               # Lógica de negócio
└── types/
    └── paywall.ts                      # TypeScript types
```

---

## 🚀 Próximos Passos

1. ✅ Configurar Price IDs no `stripeService.ts`
2. ✅ Adicionar regras de Firestore
3. ✅ Testar cada paywall individualmente
4. ✅ Implementar em pontos estratégicos do app
5. ✅ Monitorar conversões e ajustar conforme necessário

---

**Sistema pronto para uso! 🎉**
