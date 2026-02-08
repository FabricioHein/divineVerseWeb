# 💳 Sistema de Pagamento In-App Nativo (IAP)

## 📋 Visão Geral

Este documento descreve a arquitetura completa de pagamento In-App implementada para o aplicativo, usando **exclusivamente** pagamentos nativos do Google Play e Apple App Store.

**✅ Conformidade Total:**
- ✅ Google Play Billing API v3
- ✅ Apple In-App Purchase (App Store Server API)
- ✅ Validação server-side obrigatória
- ✅ Firestore como fonte única da verdade
- ✅ Webhooks para eventos automáticos
- ❌ **SEM Stripe**
- ❌ **SEM gateways externos**
- ❌ **SEM WebView para pagamento**

---

## 🏗️ Arquitetura

### **Fluxo de Pagamento**

```
1. Usuário acessa Paywall/Onboarding
2. App consulta Firestore (status do plano)
3. Usuário seleciona plano (mensal/anual/créditos)
4. Compra iniciada via In-App Purchase nativo
5. Google/Apple processa o pagamento
6. App recebe purchaseToken (Google) ou receipt (Apple)
7. Token enviado para Cloud Function
8. Backend valida nas APIs oficiais
9. Firestore atualizado (plano, status, validade)
10. App libera funcionalidades
```

### **Webhooks (Automático)**

```
Google/Apple → Webhook → Cloud Function → Firestore → App atualiza
```

---

## 📁 Estrutura de Arquivos

```
/divineVerseWeb
├── .env.local                          # Variáveis de ambiente (NUNCA commitar)
├── .env.example                        # Template de exemplo
│
├── /functions                          # Firebase Cloud Functions
│   ├── package.json
│   ├── tsconfig.json
│   └── /src
│       ├── index.ts                    # Entry point
│       ├── /config
│       │   └── env.ts                  # Configuração de variáveis
│       ├── /services
│       │   ├── googlePlay.service.ts   # Validação Google Play
│       │   └── appleIap.service.ts     # Validação Apple
│       ├── /handlers
│       │   └── validatePurchase.ts     # Handler de validação
│       └── /webhooks
│           └── index.ts                # Webhooks Google/Apple
│
├── /services
│   └── iap.service.ts                  # Serviço IAP mobile
│
└── /components
    ├── Paywall.tsx                     # Paywall nativo
    └── OnboardingFlow.tsx              # Onboarding com IAP
```

---

## 🔐 Configuração de Variáveis de Ambiente

### **1. Copie o template**

```bash
cp .env.example .env.local
```

### **2. Configure as variáveis**

Edite `.env.local` com suas credenciais reais:

#### **Firebase**
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

**Onde obter:**
1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Vá em **Project Settings** > **Service Accounts**
3. Clique em **Generate New Private Key**
4. Copie os valores do JSON gerado

---

#### **Google Play Billing**
```env
GOOGLE_PLAY_PACKAGE_NAME=com.yourapp.package
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
```

**Onde obter:**
1. Acesse [Google Play Console](https://play.google.com/console/)
2. Vá em **Setup** > **API access**
3. Crie uma **Service Account** (ou use existente)
4. Baixe o JSON da service account
5. Cole o conteúdo **em uma linha** (escape as aspas se necessário)

**Permissões necessárias:**
- View financial data
- Manage orders and subscriptions

---

#### **Apple In-App Purchase**
```env
APPLE_BUNDLE_ID=com.yourapp.bundle
APPLE_ISSUER_ID=your-issuer-id
APPLE_KEY_ID=your-key-id
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

**Onde obter:**
1. Acesse [App Store Connect](https://appstoreconnect.apple.com/)
2. Vá em **Users and Access** > **Keys** (tab)
3. Clique em **+** para criar uma nova chave
4. Selecione **App Store Connect API**
5. Baixe a chave `.p8`
6. Copie:
   - **Issuer ID** (no topo da página)
   - **Key ID** (na lista de chaves)
   - **Private Key** (conteúdo do arquivo .p8)

---

## 🛠️ Instalação e Deploy

### **1. Instale as dependências do mobile**

```bash
npm install
```

### **2. Instale as dependências do backend**

```bash
cd functions
npm install
cd ..
```

### **3. Configure os Product IDs**

Edite `services/iap.service.ts`:

```typescript
export const PRODUCT_IDS = {
  MONTHLY: 'premium_monthly',      // Seu ID no Google/Apple
  YEARLY: 'premium_yearly',        // Seu ID no Google/Apple
  CREDITS_100: 'credits_pack_100', // Seu ID no Google/Apple
};
```

**⚠️ IMPORTANTE:** Os IDs devem ser **idênticos** nos dois lugares:
- Google Play Console > Products > Subscriptions/In-app products
- App Store Connect > Your App > In-App Purchases

---

### **4. Deploy das Cloud Functions**

```bash
# Configure as variáveis de ambiente no Firebase
firebase functions:config:set \
  firebase.project_id="your-project-id" \
  firebase.client_email="..." \
  firebase.private_key="..." \
  google_play.package_name="..." \
  google_play.service_account_json="..." \
  apple.bundle_id="..." \
  apple.issuer_id="..." \
  apple.key_id="..." \
  apple.private_key="..."

# Deploy
firebase deploy --only functions
```

**Ou use variáveis de ambiente locais:**

```bash
# No diretório /functions, crie um .env
cp ../.env.local .env

# Deploy
firebase deploy --only functions
```

---

### **5. Configure os Webhooks**

#### **Google Play**

1. Acesse [Google Play Console](https://play.google.com/console/)
2. Vá em **Monetization** > **Subscriptions**
3. Clique em **Real-time developer notifications**
4. Configure a URL:
   ```
   https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/googlePlayWebhook
   ```

#### **Apple**

1. Acesse [App Store Connect](https://appstoreconnect.apple.com/)
2. Vá em **Your App** > **App Information**
3. Role até **App Store Server Notifications**
4. Configure a URL:
   ```
   https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/appleWebhook
   ```
5. Selecione **Version 2**

---

## 🗃️ Estrutura do Firestore

### **Coleção: `users/{userId}`**

```typescript
{
  plan: 'free' | 'premium' | 'credits',
  planStatus: 'active' | 'expired' | 'on_hold',
  platform: 'android' | 'ios' | 'web',
  expiresAt: Timestamp | null,
  updatedAt: Timestamp,
}
```

### **Coleção: `subscriptions/{subscriptionId}`**

```typescript
{
  userId: string,
  productId: string,
  platform: 'android' | 'ios',
  purchaseToken: string | null,      // Google
  receipt: string | null,             // Apple
  transactionId: string | null,       // Apple
  status: 'active' | 'expired' | 'on_hold' | 'canceled',
  startedAt: Timestamp,
  expiresAt: Timestamp | null,
  isSubscription: boolean,
  lastNotification: number | string | null,
  createdAt: Timestamp,
  updatedAt: Timestamp,
}
```

---

## 🧪 Testes

### **Teste em Sandbox (Desenvolvimento)**

#### **Google Play**

1. Adicione contas de teste em **Google Play Console** > **Setup** > **License testing**
2. Use essas contas no dispositivo Android
3. As compras serão simuladas (sem cobrança real)

#### **Apple**

1. Crie contas de teste em **App Store Connect** > **Users and Access** > **Sandbox Testers**
2. No dispositivo iOS, faça logout da App Store
3. Ao fazer uma compra, use a conta de teste
4. As compras serão simuladas (sem cobrança real)

---

### **Teste de Webhooks (Local)**

Use o Firebase Emulator:

```bash
firebase emulators:start --only functions
```

Envie requisições de teste:

```bash
# Google Play
curl -X POST http://localhost:5001/YOUR_PROJECT/us-central1/googlePlayWebhook \
  -H "Content-Type: application/json" \
  -d '{"message":{"data":"BASE64_ENCODED_NOTIFICATION"}}'

# Apple
curl -X POST http://localhost:5001/YOUR_PROJECT/us-central1/appleWebhook \
  -H "Content-Type: application/json" \
  -d '{"signedPayload":"JWT_TOKEN"}'
```

---

## 📱 Uso no App

### **Inicializar IAP**

```typescript
import { iapService } from './services/iap.service';

// No App.tsx ou componente principal
useEffect(() => {
  iapService.initialize();
}, []);
```

### **Exibir Paywall**

```typescript
import Paywall from './components/Paywall';

<Paywall
  lang={prefs.language}
  onPurchaseSuccess={() => {
    // Atualiza o estado do app
    console.log('Purchase successful!');
  }}
  onDismiss={() => setShowPaywall(false)}
/>
```

### **Restaurar Compras**

```typescript
await iapService.restorePurchases();
```

---

## ⚠️ Regras Críticas

### **❌ PROIBIDO**
- ❌ Usar Stripe ou qualquer gateway externo
- ❌ Redirecionar para checkout fora do app
- ❌ Usar WebView para pagamento
- ❌ Hardcoded de chaves no código
- ❌ Commitar `.env.local` no Git

### **✅ OBRIGATÓRIO**
- ✅ Usar apenas Google Play Billing e Apple IAP
- ✅ Validar SEMPRE no backend
- ✅ Firestore como fonte única da verdade
- ✅ Variáveis de ambiente no `.env.local`
- ✅ Webhooks configurados para renovações/cancelamentos

---

## 🚀 Checklist de Produção

- [ ] Variáveis de ambiente configuradas
- [ ] Product IDs criados no Google Play Console
- [ ] Product IDs criados no App Store Connect
- [ ] Cloud Functions deployadas
- [ ] Webhooks configurados (Google + Apple)
- [ ] Firestore Rules configuradas
- [ ] Testes em sandbox realizados
- [ ] Contas de teste criadas
- [ ] Política de Privacidade atualizada
- [ ] Termos de Uso atualizados

---

## 📞 Suporte

Para dúvidas ou problemas:

1. Verifique os logs do Firebase Functions
2. Verifique os logs do app (console do dispositivo)
3. Teste em sandbox antes de produção
4. Consulte a documentação oficial:
   - [Google Play Billing](https://developer.android.com/google/play/billing)
   - [Apple In-App Purchase](https://developer.apple.com/in-app-purchase/)

---

## 📝 Notas Finais

- **Portabilidade:** Todo o código está organizado para rodar em qualquer máquina
- **Segurança:** Todas as chaves estão no `.env.local` (nunca no código)
- **Compliance:** 100% conforme com as políticas do Google e Apple
- **Manutenibilidade:** Código modular e bem documentado

**✅ Sistema pronto para produção e aprovação nas lojas!**
