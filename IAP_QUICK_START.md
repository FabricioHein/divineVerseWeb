# 🚀 Guia Rápido - Configuração IAP Nativo

## ⏱️ Setup em 10 Minutos

### **Passo 1: Instalar Dependências**

```bash
# Mobile
npm install

# Backend
cd functions
npm install
cd ..
```

---

### **Passo 2: Configurar Variáveis de Ambiente**

Copie e edite o `.env.local`:

```bash
cp .env.example .env.local
```

**Preencha as seguintes variáveis:**

```env
# Firebase (obtenha em Firebase Console > Service Accounts)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Google Play (obtenha em Play Console > API Access)
GOOGLE_PLAY_PACKAGE_NAME=
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON=

# Apple (obtenha em App Store Connect > Keys)
APPLE_BUNDLE_ID=
APPLE_ISSUER_ID=
APPLE_KEY_ID=
APPLE_PRIVATE_KEY=
```

---

### **Passo 3: Criar Produtos nas Lojas**

#### **Google Play Console**

1. Acesse: https://play.google.com/console/
2. Vá em **Monetization** > **Products** > **Subscriptions**
3. Crie os produtos:
   - `premium_monthly` - Assinatura mensal
   - `premium_yearly` - Assinatura anual
   - `credits_pack_100` - Pacote de créditos (in-app product)

#### **App Store Connect**

1. Acesse: https://appstoreconnect.apple.com/
2. Vá em **Your App** > **In-App Purchases**
3. Crie os produtos com os **mesmos IDs**:
   - `premium_monthly` - Auto-Renewable Subscription
   - `premium_yearly` - Auto-Renewable Subscription
   - `credits_pack_100` - Consumable

---

### **Passo 4: Atualizar Product IDs no Código**

Edite `services/iap.service.ts`:

```typescript
export const PRODUCT_IDS = {
  MONTHLY: 'premium_monthly',      // ✅ Mesmo ID das lojas
  YEARLY: 'premium_yearly',        // ✅ Mesmo ID das lojas
  CREDITS_100: 'credits_pack_100', // ✅ Mesmo ID das lojas
};
```

---

### **Passo 5: Deploy das Cloud Functions**

```bash
# Opção 1: Usando variáveis de ambiente do Firebase
firebase functions:config:set \
  firebase.project_id="YOUR_PROJECT_ID" \
  google_play.package_name="com.yourapp.package" \
  apple.bundle_id="com.yourapp.bundle"

# Opção 2: Usando .env local (recomendado)
cd functions
cp ../.env.local .env
cd ..

# Deploy
firebase deploy --only functions
```

**Funções deployadas:**
- ✅ `validatePurchase` - Valida compras
- ✅ `googlePlayWebhook` - Webhook do Google
- ✅ `appleWebhook` - Webhook da Apple

---

### **Passo 6: Configurar Webhooks**

#### **Google Play**

1. Acesse: https://play.google.com/console/
2. Vá em **Monetization** > **Subscriptions**
3. Configure **Real-time developer notifications**:
   ```
   https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/googlePlayWebhook
   ```

#### **Apple**

1. Acesse: https://appstoreconnect.apple.com/
2. Vá em **Your App** > **App Information**
3. Configure **App Store Server Notifications**:
   ```
   https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/appleWebhook
   ```
4. Selecione **Version 2**

---

### **Passo 7: Testar em Sandbox**

#### **Android (Google Play)**

1. Adicione contas de teste em **Play Console** > **License testing**
2. Instale o app no dispositivo
3. Faça login com a conta de teste
4. Teste a compra (será simulada, sem cobrança)

#### **iOS (Apple)**

1. Crie contas de teste em **App Store Connect** > **Sandbox Testers**
2. No dispositivo iOS, faça logout da App Store
3. Instale o app via TestFlight ou Xcode
4. Ao comprar, use a conta de teste sandbox

---

### **Passo 8: Verificar Firestore**

Após uma compra bem-sucedida, verifique no Firestore:

**Coleção `users/{userId}`:**
```json
{
  "plan": "premium",
  "planStatus": "active",
  "platform": "android",
  "expiresAt": "2026-03-02T10:00:00Z",
  "updatedAt": "2026-02-02T10:00:00Z"
}
```

**Coleção `subscriptions/{subscriptionId}`:**
```json
{
  "userId": "user123",
  "productId": "premium_yearly",
  "platform": "android",
  "purchaseToken": "token...",
  "status": "active",
  "expiresAt": "2026-03-02T10:00:00Z",
  "isSubscription": true,
  "createdAt": "2026-02-02T10:00:00Z"
}
```

---

## ✅ Checklist Final

- [ ] Dependências instaladas
- [ ] `.env.local` configurado
- [ ] Produtos criados no Google Play Console
- [ ] Produtos criados no App Store Connect
- [ ] Product IDs atualizados no código
- [ ] Cloud Functions deployadas
- [ ] Webhooks configurados (Google + Apple)
- [ ] Teste em sandbox realizado
- [ ] Firestore atualizado corretamente

---

## 🐛 Troubleshooting

### **Erro: "Purchase validation failed"**
- ✅ Verifique se as credenciais estão corretas no `.env.local`
- ✅ Verifique se os Product IDs são idênticos nas lojas e no código
- ✅ Verifique os logs das Cloud Functions: `firebase functions:log`

### **Erro: "IAP not available on web"**
- ✅ IAP só funciona em plataformas nativas (Android/iOS)
- ✅ Para testar na web, use o emulador ou mock data

### **Webhook não está funcionando**
- ✅ Verifique se a URL está correta
- ✅ Teste localmente com `firebase emulators:start`
- ✅ Verifique os logs: `firebase functions:log`

---

## 📞 Próximos Passos

1. **Teste extensivamente em sandbox**
2. **Configure políticas de privacidade e termos de uso**
3. **Submeta o app para revisão nas lojas**
4. **Monitore os logs e métricas de conversão**

---

**✅ Sistema pronto para produção!**
