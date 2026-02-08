# 📱 Divine Verse - Sistema de Pagamento In-App Nativo

> Aplicativo mobile de estudo bíblico com sistema de assinaturas nativas (Google Play + Apple)

---

## 🎯 Sobre o Projeto

Divine Verse é um aplicativo mobile desenvolvido com **React + CapacitorJS** que oferece:

- 📖 Leitura bíblica personalizada
- 🤖 IA para estudos e conversas
- 🙏 Feed de orações compartilhadas
- 📊 Planos de estudo personalizados
- 💳 **Sistema de assinaturas nativas (IAP)**

---

## 💳 Sistema de Pagamento

### **✅ Compliance Total**

Este projeto implementa **exclusivamente** pagamentos nativos:

- ✅ **Google Play Billing** (Android)
- ✅ **Apple In-App Purchase** (iOS)
- ✅ Validação server-side obrigatória
- ✅ Webhooks automáticos
- ✅ 100% conforme com as políticas das lojas

### **❌ O Que NÃO Usamos**

- ❌ Stripe
- ❌ Gateways externos
- ❌ Checkout fora do app
- ❌ WebView para pagamento

---

## 🚀 Início Rápido

### **1. Pré-requisitos**

- Node.js 18+
- Firebase CLI
- Conta Google Play Console (Android)
- Conta App Store Connect (iOS)

### **2. Instalação**

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/divineVerseWeb.git
cd divineVerseWeb

# Instale as dependências
npm install

# Instale as dependências do backend
cd functions
npm install
cd ..
```

### **3. Configuração**

```bash
# Copie o template de variáveis de ambiente
cp .env.example .env.local

# Edite o .env.local com suas credenciais
# (Firebase, Google Play, Apple)
```

### **4. Deploy**

```bash
# Deploy das Cloud Functions
./DEPLOY_IAP_FUNCTIONS.bat

# Build do app
npm run build

# Sync com Android
npm run cap:sync:android
```

---

## 📚 Documentação

- **[IAP_NATIVE_SYSTEM.md](./IAP_NATIVE_SYSTEM.md)** - Documentação completa do sistema IAP
- **[IAP_QUICK_START.md](./IAP_QUICK_START.md)** - Guia rápido de configuração (10 min)
- **[MIGRACAO_STRIPE_PARA_IAP.md](./MIGRACAO_STRIPE_PARA_IAP.md)** - Migração do Stripe para IAP

---

## 🏗️ Arquitetura

```
/divineVerseWeb
├── /components              # Componentes React
│   ├── Paywall.tsx         # Paywall com IAP nativo
│   └── OnboardingFlow.tsx  # Onboarding com trial
│
├── /services               # Serviços do app
│   ├── iap.service.ts      # Serviço de IAP
│   └── firebase.ts         # Configuração Firebase
│
├── /functions              # Firebase Cloud Functions
│   └── /src
│       ├── /services       # Validação Google/Apple
│       ├── /handlers       # Handler de compras
│       └── /webhooks       # Webhooks automáticos
│
└── /config                 # Configurações
    └── .env.local          # Variáveis de ambiente
```

---

## 🔐 Segurança

### **Variáveis de Ambiente**

Todas as chaves sensíveis estão no `.env.local`:

```env
# Firebase
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

# Google Play
GOOGLE_PLAY_PACKAGE_NAME=
GOOGLE_PLAY_SERVICE_ACCOUNT_JSON=

# Apple
APPLE_BUNDLE_ID=
APPLE_ISSUER_ID=
APPLE_KEY_ID=
APPLE_PRIVATE_KEY=
```

**⚠️ NUNCA commite o `.env.local` no Git!**

### **Firestore Rules**

As regras de segurança estão em `firestore.rules`:

- ✅ Usuários só acessam seus próprios dados
- ✅ Cloud Functions têm permissões administrativas
- ✅ Assinaturas são read-only para usuários

---

## 🧪 Testes

### **Sandbox (Desenvolvimento)**

#### **Android**
```bash
# Adicione contas de teste no Google Play Console
# Teste no dispositivo com a conta de teste
```

#### **iOS**
```bash
# Crie contas sandbox no App Store Connect
# Teste no dispositivo/TestFlight com a conta sandbox
```

### **Emuladores Locais**

```bash
# Inicie os emuladores
firebase emulators:start

# Teste as Cloud Functions localmente
```

---

## 📦 Produtos Disponíveis

Configure os seguintes produtos nas lojas:

| Product ID | Tipo | Descrição |
|------------|------|-----------|
| `premium_monthly` | Subscription | Assinatura mensal |
| `premium_yearly` | Subscription | Assinatura anual |
| `credits_pack_100` | Consumable | Pacote de 100 créditos |

---

## 🔄 Fluxo de Pagamento

```
1. Usuário acessa Paywall/Onboarding
2. Seleciona plano (mensal/anual)
3. Modal nativo aparece (Google/Apple)
4. Usuário confirma com biometria/senha
5. Pagamento processado
6. App recebe purchaseToken/receipt
7. Cloud Function valida nas APIs oficiais
8. Firestore atualizado
9. App libera funcionalidades
```

---

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev                  # Inicia servidor de desenvolvimento

# Build
npm run build               # Build para produção
npm run build:android       # Build completo Android (AAB)

# Deploy
./DEPLOY_IAP_FUNCTIONS.bat  # Deploy das Cloud Functions

# Capacitor
npm run cap:sync:android    # Sync com Android
```

---

## 📊 Estrutura do Firestore

### **Coleção: `users/{userId}`**
```typescript
{
  plan: 'free' | 'premium' | 'credits',
  planStatus: 'active' | 'expired' | 'on_hold',
  platform: 'android' | 'ios' | 'web',
  expiresAt: Timestamp | null,
  updatedAt: Timestamp
}
```

### **Coleção: `subscriptions/{subscriptionId}`**
```typescript
{
  userId: string,
  productId: string,
  platform: 'android' | 'ios',
  purchaseToken: string | null,
  status: 'active' | 'expired' | 'on_hold',
  expiresAt: Timestamp | null,
  isSubscription: boolean,
  createdAt: Timestamp
}
```

---

## 🌐 Webhooks

Configure os webhooks nas lojas:

### **Google Play**
```
https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/googlePlayWebhook
```

### **Apple**
```
https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/appleWebhook
```

---

## 📞 Suporte

- 📖 Documentação: `IAP_NATIVE_SYSTEM.md`
- 🚀 Guia rápido: `IAP_QUICK_START.md`
- 🔄 Migração: `MIGRACAO_STRIPE_PARA_IAP.md`

---

## 📝 Licença

Este projeto é privado e proprietário.

---

## ✅ Checklist de Produção

- [ ] Variáveis de ambiente configuradas
- [ ] Produtos criados no Google Play Console
- [ ] Produtos criados no App Store Connect
- [ ] Cloud Functions deployadas
- [ ] Webhooks configurados
- [ ] Firestore Rules deployadas
- [ ] Testes em sandbox realizados
- [ ] Política de Privacidade atualizada
- [ ] Termos de Uso atualizados
- [ ] App submetido para revisão

---

**✅ Sistema pronto para produção e aprovação nas lojas!** 🚀
