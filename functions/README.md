# 🔥 Firebase Cloud Functions - IAP Validation

## 📋 Visão Geral

Este diretório contém as Firebase Cloud Functions para validação de compras In-App (Google Play e Apple).

---

## 📂 Estrutura

```
/functions
├── src/
│   ├── config/
│   │   └── env.ts                     # Configuração de variáveis de ambiente
│   ├── services/
│   │   ├── googlePlay.service.ts      # Validação Google Play Billing
│   │   └── appleIap.service.ts        # Validação Apple In-App Purchase
│   ├── handlers/
│   │   └── validatePurchase.ts        # Handler de validação de compras
│   ├── webhooks/
│   │   └── index.ts                   # Webhooks do Google Play e Apple
│   └── index.ts                       # Entry point (exporta todas as funções)
├── package.json                       # Dependências
├── tsconfig.json                      # Configuração TypeScript
└── README.md                          # Este arquivo
```

---

## 🚀 Instalação

```bash
# Instalar dependências
npm install
```

---

## 🔐 Configuração

### **1. Variáveis de Ambiente**

Copie o `.env.local` do diretório raiz para este diretório:

```bash
cp ../.env.local .env
```

Ou configure as variáveis no Firebase:

```bash
firebase functions:config:set \
  firebase.project_id="YOUR_PROJECT_ID" \
  firebase.client_email="YOUR_CLIENT_EMAIL" \
  firebase.private_key="YOUR_PRIVATE_KEY" \
  google_play.package_name="com.yourapp.package" \
  google_play.service_account_json='{"type":"service_account",...}' \
  apple.bundle_id="com.yourapp.bundle" \
  apple.issuer_id="YOUR_ISSUER_ID" \
  apple.key_id="YOUR_KEY_ID" \
  apple.private_key="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

---

## 🛠️ Desenvolvimento

### **Compilar TypeScript**

```bash
npm run build
```

### **Executar Localmente (Emulador)**

```bash
# No diretório raiz do projeto
firebase emulators:start --only functions

# Ou neste diretório
npm run serve
```

### **Testar Funções Localmente**

```bash
# validatePurchase
curl -X POST http://localhost:5001/YOUR_PROJECT/us-central1/validatePurchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "data": {
      "userId": "user123",
      "platform": "android",
      "productId": "premium_yearly",
      "purchaseToken": "test_token",
      "isSubscription": true
    }
  }'

# googlePlayWebhook
curl -X POST http://localhost:5001/YOUR_PROJECT/us-central1/googlePlayWebhook \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "data": "BASE64_ENCODED_NOTIFICATION"
    }
  }'

# appleWebhook
curl -X POST http://localhost:5001/YOUR_PROJECT/us-central1/appleWebhook \
  -H "Content-Type: application/json" \
  -d '{
    "signedPayload": "JWT_TOKEN_FROM_APPLE"
  }'
```

---

## 🚀 Deploy

### **Deploy Manual**

```bash
# No diretório raiz
firebase deploy --only functions

# Ou use o script automatizado
../DEPLOY_IAP_FUNCTIONS.bat
```

### **Deploy de Funções Específicas**

```bash
firebase deploy --only functions:validatePurchase
firebase deploy --only functions:googlePlayWebhook
firebase deploy --only functions:appleWebhook
```

---

## 📦 Funções Disponíveis

### **1. validatePurchase**

**Tipo:** HTTPS Callable Function

**Descrição:** Valida uma compra do Google Play ou Apple.

**Entrada:**
```typescript
{
  userId: string,
  platform: 'android' | 'ios',
  productId: string,
  purchaseToken?: string,      // Google Play
  receipt?: string,             // Apple
  transactionId?: string,       // Apple
  isSubscription: boolean
}
```

**Saída:**
```typescript
{
  success: boolean,
  expiresAt: string | null,
  message: string
}
```

**Uso no App:**
```typescript
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

const validatePurchase = httpsCallable(functions, 'validatePurchase');
const result = await validatePurchase({
  userId: 'user123',
  platform: 'android',
  productId: 'premium_yearly',
  purchaseToken: 'token...',
  isSubscription: true
});
```

---

### **2. googlePlayWebhook**

**Tipo:** HTTPS Request Function

**Descrição:** Processa notificações em tempo real do Google Play.

**URL:** `https://REGION-PROJECT.cloudfunctions.net/googlePlayWebhook`

**Configuração:**
- Google Play Console → Monetization → Subscriptions
- Real-time developer notifications → Configure URL

**Eventos Processados:**
- Renovação de assinatura
- Cancelamento
- Expiração
- Reembolso
- Período de graça

---

### **3. appleWebhook**

**Tipo:** HTTPS Request Function

**Descrição:** Processa notificações de servidor da Apple (V2).

**URL:** `https://REGION-PROJECT.cloudfunctions.net/appleWebhook`

**Configuração:**
- App Store Connect → Your App → App Information
- App Store Server Notifications → Configure URL
- Selecione Version 2

**Eventos Processados:**
- Renovação de assinatura
- Cancelamento
- Expiração
- Reembolso
- Falha de pagamento

---

## 🔍 Logs

### **Ver Logs em Tempo Real**

```bash
# Todos os logs
firebase functions:log

# Logs de uma função específica
firebase functions:log --only validatePurchase
firebase functions:log --only googlePlayWebhook
firebase functions:log --only appleWebhook

# Últimas 50 linhas
firebase functions:log --lines 50
```

### **Logs no Firebase Console**

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Vá em **Functions**
3. Clique em **Logs**

---

## 🧪 Testes

### **Testes Unitários (TODO)**

```bash
npm test
```

### **Testes de Integração**

Use o emulador local:

```bash
firebase emulators:start --only functions
```

---

## 📊 Monitoramento

### **Métricas**

- **Invocações:** Número de vezes que cada função foi chamada
- **Erros:** Número de erros
- **Duração:** Tempo médio de execução
- **Memória:** Uso de memória

**Ver no Firebase Console:**
1. Functions → Dashboard
2. Selecione a função
3. Veja as métricas

---

## 🔐 Segurança

### **Autenticação**

- `validatePurchase`: Requer autenticação do usuário
- `googlePlayWebhook`: Público (validação via Pub/Sub)
- `appleWebhook`: Público (validação via JWT assinado)

### **Validação**

- ✅ Validação server-side obrigatória
- ✅ Tokens validados nas APIs oficiais
- ✅ Firestore atualizado apenas após validação
- ✅ Webhooks processam eventos automaticamente

---

## 🐛 Troubleshooting

### **Erro: "Environment validation failed"**

**Solução:**
- Verifique se o `.env` existe no diretório `/functions`
- Verifique se todas as variáveis estão preenchidas
- Execute: `cp ../.env.local .env`

---

### **Erro: "Cannot find module 'googleapis'"**

**Solução:**
```bash
npm install
```

---

### **Erro: "Purchase validation failed"**

**Solução:**
- Verifique as credenciais no `.env`
- Verifique os logs: `firebase functions:log`
- Teste em sandbox primeiro

---

### **Webhook não está sendo recebido**

**Solução:**
- Verifique se a URL está correta
- Verifique se a função está deployada
- Verifique os logs: `firebase functions:log`
- Teste localmente com o emulador

---

## 📚 Documentação

Para documentação completa, consulte:

- `../IAP_NATIVE_SYSTEM.md` - Documentação completa do sistema
- `../IAP_QUICK_START.md` - Guia rápido
- `../IAP_EXEMPLOS_PRATICOS.md` - Exemplos de código
- `../IAP_FAQ.md` - Perguntas frequentes

---

## 🔗 Links Úteis

- [Firebase Cloud Functions](https://firebase.google.com/docs/functions)
- [Google Play Billing API](https://developers.google.com/android-publisher)
- [Apple App Store Server API](https://developer.apple.com/documentation/appstoreserverapi)
- [Google Play Real-time Notifications](https://developer.android.com/google/play/billing/rtdn-reference)
- [Apple Server Notifications V2](https://developer.apple.com/documentation/appstoreservernotifications)

---

## ✅ Checklist de Deploy

- [ ] Dependências instaladas (`npm install`)
- [ ] `.env` configurado
- [ ] TypeScript compilado sem erros (`npm run build`)
- [ ] Testado localmente (`firebase emulators:start`)
- [ ] Deployado (`firebase deploy --only functions`)
- [ ] Webhooks configurados (Google + Apple)
- [ ] Logs verificados (`firebase functions:log`)

---

**✅ Cloud Functions prontas para produção!** 🚀
