# 🎨 Diagramas Visuais - Sistema IAP

## 📊 Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────────┐
│                         MOBILE APP                              │
│                    (React + CapacitorJS)                        │
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐     │
│  │  Paywall.tsx │    │ iap.service  │    │  Onboarding  │     │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘     │
│         │                   │                   │              │
│         └───────────────────┴───────────────────┘              │
│                             │                                  │
└─────────────────────────────┼──────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────┐
        │   @capacitor-community/in-app-purchase │
        └─────────────┬───────────────────────┘
                      │
        ┌─────────────┴───────────────┐
        │                             │
        ▼                             ▼
┌───────────────┐             ┌───────────────┐
│  Google Play  │             │  Apple Store  │
│    Billing    │             │      IAP      │
└───────┬───────┘             └───────┬───────┘
        │                             │
        │  purchaseToken              │  receipt/transactionId
        │                             │
        └─────────────┬───────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │   FIREBASE CLOUD FUNCTIONS  │
        │                             │
        │  ┌─────────────────────┐   │
        │  │ validatePurchase    │   │
        │  └──────────┬──────────┘   │
        │             │               │
        │  ┌──────────▼──────────┐   │
        │  │ Google Play Service │   │
        │  │ Apple IAP Service   │   │
        │  └──────────┬──────────┘   │
        │             │               │
        └─────────────┼───────────────┘
                      │
                      ▼
        ┌─────────────────────────────┐
        │       FIRESTORE             │
        │                             │
        │  users/{userId}             │
        │  ├─ plan: 'premium'         │
        │  ├─ planStatus: 'active'    │
        │  └─ expiresAt: Date         │
        │                             │
        │  subscriptions/{id}         │
        │  ├─ userId                  │
        │  ├─ productId               │
        │  ├─ status: 'active'        │
        │  └─ expiresAt: Date         │
        └─────────────────────────────┘
```

---

## 🔄 Fluxo de Compra (Detalhado)

```
┌─────────────┐
│   USUÁRIO   │
└──────┬──────┘
       │
       │ 1. Abre Paywall
       ▼
┌─────────────────────┐
│   Paywall.tsx       │
│                     │
│ ┌─────────────────┐ │
│ │ Plano Mensal    │ │
│ │ R$ 9,90/mês     │ │
│ └─────────────────┘ │
│                     │
│ ┌─────────────────┐ │
│ │ Plano Anual ⭐  │ │
│ │ R$ 59,90/ano    │ │
│ └─────────────────┘ │
│                     │
│ [Assinar Agora]     │
└──────┬──────────────┘
       │
       │ 2. Clica em "Assinar"
       ▼
┌─────────────────────┐
│  iap.service.ts     │
│                     │
│  purchase(          │
│    'premium_yearly' │
│  )                  │
└──────┬──────────────┘
       │
       │ 3. Inicia compra
       ▼
┌─────────────────────────────┐
│  Modal Nativo (Google/Apple)│
│                             │
│  ┌───────────────────────┐  │
│  │  Premium Yearly       │  │
│  │  R$ 59,90/ano         │  │
│  │                       │  │
│  │  [Confirmar]          │  │
│  │  [Cancelar]           │  │
│  └───────────────────────┘  │
└──────┬──────────────────────┘
       │
       │ 4. Usuário confirma (biometria/senha)
       ▼
┌─────────────────────┐
│  Google/Apple       │
│  Processa Pagamento │
└──────┬──────────────┘
       │
       │ 5. Pagamento aprovado
       │    purchaseToken: "abc123..."
       ▼
┌─────────────────────┐
│  iap.service.ts     │
│                     │
│  handlePurchase     │
│  Approved()         │
└──────┬──────────────┘
       │
       │ 6. Envia para validação
       ▼
┌─────────────────────────────┐
│  Cloud Function             │
│  validatePurchase           │
│                             │
│  ┌───────────────────────┐  │
│  │ 1. Recebe dados       │  │
│  │ 2. Valida com API     │  │
│  │ 3. Atualiza Firestore │  │
│  └───────────────────────┘  │
└──────┬──────────────────────┘
       │
       │ 7. Validação bem-sucedida
       ▼
┌─────────────────────────────┐
│  Firestore                  │
│                             │
│  users/user123              │
│  ├─ plan: 'premium'         │
│  ├─ planStatus: 'active'    │
│  ├─ platform: 'android'     │
│  └─ expiresAt: 2027-02-02   │
│                             │
│  subscriptions/sub456       │
│  ├─ userId: 'user123'       │
│  ├─ productId: 'premium_y'  │
│  ├─ status: 'active'        │
│  └─ purchaseToken: 'abc...' │
└──────┬──────────────────────┘
       │
       │ 8. App sincroniza
       ▼
┌─────────────────────┐
│   MOBILE APP        │
│                     │
│  ✅ Premium Ativo   │
│  🎉 Funcionalidades │
│     Liberadas       │
└─────────────────────┘
```

---

## 🔔 Fluxo de Webhooks

### **Renovação Automática**

```
┌─────────────────┐
│  Google/Apple   │
│                 │
│  Data de        │
│  Renovação      │
│  Chegou         │
└────────┬────────┘
         │
         │ 1. Processa renovação
         ▼
┌─────────────────┐
│  Pagamento      │
│  Aprovado       │
└────────┬────────┘
         │
         │ 2. Envia webhook
         ▼
┌─────────────────────────────┐
│  Cloud Function             │
│  googlePlayWebhook /        │
│  appleWebhook               │
│                             │
│  ┌───────────────────────┐  │
│  │ 1. Recebe notificação │  │
│  │ 2. Decodifica payload │  │
│  │ 3. Busca assinatura   │  │
│  │ 4. Atualiza status    │  │
│  └───────────────────────┘  │
└──────┬──────────────────────┘
       │
       │ 3. Atualiza Firestore
       ▼
┌─────────────────────────────┐
│  Firestore                  │
│                             │
│  subscriptions/sub456       │
│  ├─ status: 'active'        │
│  ├─ expiresAt: 2027-03-02   │ ← Atualizado
│  └─ lastNotification: 2     │
│                             │
│  users/user123              │
│  ├─ planStatus: 'active'    │
│  └─ expiresAt: 2027-03-02   │ ← Atualizado
└──────┬──────────────────────┘
       │
       │ 4. App sincroniza automaticamente
       ▼
┌─────────────────────┐
│   MOBILE APP        │
│                     │
│  ✅ Renovado        │
│  📅 Válido até      │
│     03/03/2027      │
└─────────────────────┘
```

### **Cancelamento**

```
┌─────────────────┐
│   USUÁRIO       │
│                 │
│  Cancela no     │
│  Google/Apple   │
└────────┬────────┘
         │
         │ 1. Solicita cancelamento
         ▼
┌─────────────────┐
│  Google/Apple   │
│  Processa       │
│  Cancelamento   │
└────────┬────────┘
         │
         │ 2. Envia webhook
         ▼
┌─────────────────────────────┐
│  Cloud Function             │
│  Webhook Handler            │
│                             │
│  notificationType:          │
│  SUBSCRIPTION_CANCELED      │
└──────┬──────────────────────┘
       │
       │ 3. Atualiza status
       ▼
┌─────────────────────────────┐
│  Firestore                  │
│                             │
│  subscriptions/sub456       │
│  ├─ status: 'canceled'      │ ← Atualizado
│  └─ expiresAt: 2027-02-15   │ (mantém até expirar)
│                             │
│  users/user123              │
│  └─ planStatus: 'active'    │ (mantém até expiresAt)
└──────┬──────────────────────┘
       │
       │ 4. Após expiresAt
       ▼
┌─────────────────────────────┐
│  Firestore                  │
│                             │
│  users/user123              │
│  ├─ planStatus: 'expired'   │ ← Expirado
│  └─ expiresAt: 2027-02-15   │
└──────┬──────────────────────┘
       │
       │ 5. App sincroniza
       ▼
┌─────────────────────┐
│   MOBILE APP        │
│                     │
│  ❌ Plano Expirado  │
│  🔒 Funcionalidades │
│     Bloqueadas      │
└─────────────────────┘
```

---

## 🔐 Segurança e Validação

```
┌─────────────────────────────────────────────────────────┐
│                    CAMADAS DE SEGURANÇA                 │
└─────────────────────────────────────────────────────────┘

┌─────────────────┐
│  1. APP         │  ← Apenas inicia compra
│  (Mobile)       │    (não confia em dados locais)
└────────┬────────┘
         │
         │ purchaseToken/receipt
         ▼
┌─────────────────┐
│  2. CLOUD       │  ← Valida com APIs oficiais
│  FUNCTION       │    (Google Play API / Apple API)
└────────┬────────┘
         │
         │ Validação OK
         ▼
┌─────────────────┐
│  3. FIRESTORE   │  ← Fonte única da verdade
│  (Database)     │    (protegido com Rules)
└────────┬────────┘
         │
         │ Sincronização
         ▼
┌─────────────────┐
│  4. APP         │  ← Libera funcionalidades
│  (Mobile)       │    (baseado no Firestore)
└─────────────────┘

✅ Nenhuma validação acontece apenas no app
✅ Todas as compras são validadas server-side
✅ Firestore é a única fonte confiável
✅ Webhooks mantêm dados atualizados
```

---

## 📊 Estados de Assinatura

```
┌──────────────────────────────────────────────────────────┐
│              CICLO DE VIDA DA ASSINATURA                 │
└──────────────────────────────────────────────────────────┘

    ┌─────────┐
    │  FREE   │ ← Estado inicial
    └────┬────┘
         │
         │ Compra
         ▼
    ┌─────────┐
    │ ACTIVE  │ ← Assinatura ativa
    └────┬────┘
         │
         ├─────────────┬─────────────┬──────────────┐
         │             │             │              │
         │ Renovação   │ Cancelamento│ Falha        │ Reembolso
         ▼             ▼             ▼              ▼
    ┌─────────┐  ┌──────────┐  ┌─────────┐   ┌──────────┐
    │ ACTIVE  │  │ CANCELED │  │ ON_HOLD │   │ REVOKED  │
    └─────────┘  └────┬─────┘  └────┬────┘   └────┬─────┘
                      │             │              │
                      │ expiresAt   │ grace period │
                      ▼             ▼              ▼
                 ┌─────────┐   ┌─────────┐   ┌─────────┐
                 │ EXPIRED │   │ EXPIRED │   │ EXPIRED │
                 └─────────┘   └─────────┘   └─────────┘

Estados:
• FREE     - Sem assinatura
• ACTIVE   - Assinatura ativa e válida
• CANCELED - Cancelada, mas ainda válida até expiresAt
• ON_HOLD  - Falha no pagamento, período de graça
• REVOKED  - Reembolsada pelo Google/Apple
• EXPIRED  - Expirada, sem acesso premium
```

---

## 🌐 Integração Completa

```
┌─────────────────────────────────────────────────────────────┐
│                    ECOSSISTEMA COMPLETO                     │
└─────────────────────────────────────────────────────────────┘

┌──────────────┐
│   USUÁRIO    │
└──────┬───────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│                      MOBILE APP                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐         │
│  │ Onboarding │  │  Paywall   │  │  Settings  │         │
│  └────────────┘  └────────────┘  └────────────┘         │
└──────┬───────────────────┬───────────────┬──────────────┘
       │                   │               │
       │                   │               │
       ▼                   ▼               ▼
┌─────────────┐    ┌─────────────┐   ┌─────────────┐
│   Google    │    │    Apple    │   │  Firebase   │
│    Play     │    │     App     │   │    Auth     │
│   Billing   │    │    Store    │   │             │
└──────┬──────┘    └──────┬──────┘   └──────┬──────┘
       │                  │                  │
       └──────────┬───────┴──────────────────┘
                  │
                  ▼
       ┌──────────────────────┐
       │  FIREBASE FUNCTIONS  │
       │                      │
       │  ┌────────────────┐  │
       │  │ validatePurchase│ │
       │  └────────────────┘  │
       │  ┌────────────────┐  │
       │  │ googlePlayWH   │  │
       │  └────────────────┘  │
       │  ┌────────────────┐  │
       │  │ appleWebhook   │  │
       │  └────────────────┘  │
       └──────────┬───────────┘
                  │
                  ▼
       ┌──────────────────────┐
       │     FIRESTORE        │
       │                      │
       │  users/              │
       │  subscriptions/      │
       │  studyPlans/         │
       │  prayers/            │
       │  conversations/      │
       └──────────────────────┘
```

---

**✅ Diagramas completos!** Use estes diagramas para entender visualmente o fluxo do sistema.
