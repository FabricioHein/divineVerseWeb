# ✅ Checklist de Deploy - IAP Nativo

## 📋 Pré-Deploy

### **1. Configuração de Ambiente**

- [ ] `.env.local` criado e configurado
- [ ] Todas as variáveis de ambiente preenchidas:
  - [ ] `FIREBASE_PROJECT_ID`
  - [ ] `FIREBASE_CLIENT_EMAIL`
  - [ ] `FIREBASE_PRIVATE_KEY`
  - [ ] `GOOGLE_PLAY_PACKAGE_NAME`
  - [ ] `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`
  - [ ] `APPLE_BUNDLE_ID`
  - [ ] `APPLE_ISSUER_ID`
  - [ ] `APPLE_KEY_ID`
  - [ ] `APPLE_PRIVATE_KEY`
- [ ] `.env.local` NÃO está no Git (verificar `.gitignore`)

---

### **2. Configuração do Google Play Console**

- [ ] App criado no Google Play Console
- [ ] Package name configurado (ex: `com.yourapp.package`)
- [ ] Service Account criada em **API Access**
- [ ] Permissões concedidas:
  - [ ] View financial data
  - [ ] Manage orders and subscriptions
- [ ] JSON da Service Account baixado
- [ ] Produtos criados em **Monetization > Products**:
  - [ ] `premium_monthly` (Subscription)
  - [ ] `premium_yearly` (Subscription)
  - [ ] `credits_pack_100` (In-app product)
- [ ] Preços configurados
- [ ] Descrições preenchidas
- [ ] Produtos ativados

---

### **3. Configuração do App Store Connect**

- [ ] App criado no App Store Connect
- [ ] Bundle ID configurado (ex: `com.yourapp.bundle`)
- [ ] Chave de API criada em **Users and Access > Keys**
- [ ] Permissões: **App Store Connect API**
- [ ] Chave `.p8` baixada
- [ ] `Issuer ID` e `Key ID` copiados
- [ ] Produtos criados em **In-App Purchases**:
  - [ ] `premium_monthly` (Auto-Renewable Subscription)
  - [ ] `premium_yearly` (Auto-Renewable Subscription)
  - [ ] `credits_pack_100` (Consumable)
- [ ] Preços configurados
- [ ] Descrições preenchidas
- [ ] Produtos aprovados

---

### **4. Configuração do Firebase**

- [ ] Projeto Firebase criado
- [ ] Firebase CLI instalado: `npm install -g firebase-tools`
- [ ] Autenticado: `firebase login`
- [ ] Projeto selecionado: `firebase use --add`
- [ ] Firestore habilitado
- [ ] Firebase Authentication habilitado
- [ ] Cloud Functions habilitadas
- [ ] Plano Blaze ativado (necessário para Cloud Functions)

---

## 🛠️ Deploy do Backend

### **5. Preparação das Cloud Functions**

- [ ] Dependências instaladas:
  ```bash
  cd functions
  npm install
  ```
- [ ] TypeScript compilado sem erros:
  ```bash
  npm run build
  ```
- [ ] `.env` copiado para `/functions`:
  ```bash
  cp ../.env.local .env
  ```
- [ ] Testes locais realizados:
  ```bash
  firebase emulators:start --only functions
  ```

---

### **6. Deploy das Cloud Functions**

- [ ] Deploy executado:
  ```bash
  firebase deploy --only functions
  ```
- [ ] Funções deployadas com sucesso:
  - [ ] `validatePurchase`
  - [ ] `googlePlayWebhook`
  - [ ] `appleWebhook`
- [ ] URLs das funções copiadas:
  ```
  https://REGION-PROJECT.cloudfunctions.net/validatePurchase
  https://REGION-PROJECT.cloudfunctions.net/googlePlayWebhook
  https://REGION-PROJECT.cloudfunctions.net/appleWebhook
  ```
- [ ] Logs verificados:
  ```bash
  firebase functions:log
  ```

---

### **7. Configuração de Webhooks**

#### **Google Play**

- [ ] Acessado **Google Play Console > Monetization > Subscriptions**
- [ ] Configurado **Real-time developer notifications**
- [ ] URL do webhook configurada:
  ```
  https://REGION-PROJECT.cloudfunctions.net/googlePlayWebhook
  ```
- [ ] Webhook testado (enviar notificação de teste)

#### **Apple**

- [ ] Acessado **App Store Connect > Your App > App Information**
- [ ] Configurado **App Store Server Notifications**
- [ ] URL do webhook configurada:
  ```
  https://REGION-PROJECT.cloudfunctions.net/appleWebhook
  ```
- [ ] **Version 2** selecionada
- [ ] Webhook testado (enviar notificação de teste)

---

### **8. Firestore Rules**

- [ ] `firestore.rules` atualizado
- [ ] Deploy das rules:
  ```bash
  firebase deploy --only firestore:rules
  ```
- [ ] Rules testadas no Firebase Console

---

## 📱 Deploy do Mobile

### **9. Preparação do App**

- [ ] Dependências instaladas:
  ```bash
  npm install
  ```
- [ ] `@capacitor-community/in-app-purchase` instalado
- [ ] Product IDs atualizados em `services/iap.service.ts`:
  ```typescript
  export const PRODUCT_IDS = {
    MONTHLY: 'premium_monthly',
    YEARLY: 'premium_yearly',
    CREDITS_100: 'credits_pack_100',
  };
  ```
- [ ] Build do app:
  ```bash
  npm run build
  ```

---

### **10. Android**

- [ ] Capacitor sincronizado:
  ```bash
  npm run cap:sync:android
  ```
- [ ] Package name correto em `android/app/build.gradle`
- [ ] Versão atualizada (`versionCode` e `versionName`)
- [ ] Assinatura configurada (keystore)
- [ ] Build AAB gerado:
  ```bash
  cd android
  ./gradlew bundleRelease
  ```
- [ ] AAB testado localmente
- [ ] AAB enviado para Google Play Console (Internal Testing)

---

### **11. iOS**

- [ ] Capacitor sincronizado:
  ```bash
  npx cap sync ios
  ```
- [ ] Bundle ID correto no Xcode
- [ ] Versão atualizada (Build e Version)
- [ ] Certificados configurados
- [ ] Build gerado no Xcode
- [ ] App testado no TestFlight
- [ ] App enviado para App Store Connect

---

## 🧪 Testes em Sandbox

### **12. Testes Android**

- [ ] Conta de teste adicionada no Google Play Console
- [ ] App instalado no dispositivo de teste
- [ ] Login com conta de teste
- [ ] Teste de compra mensal:
  - [ ] Modal nativo aparece
  - [ ] Compra simulada com sucesso
  - [ ] Firestore atualizado (`users` e `subscriptions`)
  - [ ] App libera funcionalidades
- [ ] Teste de compra anual:
  - [ ] Modal nativo aparece
  - [ ] Compra simulada com sucesso
  - [ ] Firestore atualizado
  - [ ] App libera funcionalidades
- [ ] Teste de restaurar compras:
  - [ ] Desinstalar app
  - [ ] Reinstalar app
  - [ ] Fazer login
  - [ ] Clicar em "Restore Purchases"
  - [ ] Compras restauradas com sucesso

---

### **13. Testes iOS**

- [ ] Conta sandbox criada no App Store Connect
- [ ] App instalado via TestFlight
- [ ] Logout da App Store no dispositivo
- [ ] Teste de compra mensal:
  - [ ] Modal nativo aparece
  - [ ] Login com conta sandbox
  - [ ] Compra simulada com sucesso
  - [ ] Firestore atualizado (`users` e `subscriptions`)
  - [ ] App libera funcionalidades
- [ ] Teste de compra anual:
  - [ ] Modal nativo aparece
  - [ ] Compra simulada com sucesso
  - [ ] Firestore atualizado
  - [ ] App libera funcionalidades
- [ ] Teste de restaurar compras:
  - [ ] Desinstalar app
  - [ ] Reinstalar app
  - [ ] Fazer login
  - [ ] Clicar em "Restore Purchases"
  - [ ] Compras restauradas com sucesso

---

### **14. Testes de Webhooks**

- [ ] Teste de renovação (Google):
  - [ ] Webhook recebido
  - [ ] Firestore atualizado
  - [ ] Logs verificados
- [ ] Teste de renovação (Apple):
  - [ ] Webhook recebido
  - [ ] Firestore atualizado
  - [ ] Logs verificados
- [ ] Teste de cancelamento (Google):
  - [ ] Webhook recebido
  - [ ] Status atualizado para `canceled`
  - [ ] Logs verificados
- [ ] Teste de cancelamento (Apple):
  - [ ] Webhook recebido
  - [ ] Status atualizado para `canceled`
  - [ ] Logs verificados

---

## 📄 Documentação e Compliance

### **15. Políticas e Termos**

- [ ] Política de Privacidade atualizada
- [ ] Menção a pagamentos In-App
- [ ] Menção a dados coletados (Firebase, Google/Apple)
- [ ] Termos de Uso atualizados
- [ ] Política de reembolso definida
- [ ] Política de cancelamento definida
- [ ] Links acessíveis no app:
  - [ ] Tela de login
  - [ ] Tela de configurações
  - [ ] Paywall

---

### **16. Descrição nas Lojas**

- [ ] Screenshots atualizados (mostrando paywall)
- [ ] Descrição menciona assinaturas
- [ ] Preços claros
- [ ] Benefícios do premium listados
- [ ] Vídeo de demonstração (opcional)

---

## 🚀 Submissão para Revisão

### **17. Google Play**

- [ ] App em **Internal Testing** aprovado
- [ ] Promovido para **Closed Testing** (opcional)
- [ ] Promovido para **Open Testing** (opcional)
- [ ] Submetido para **Production**
- [ ] Questionário de conteúdo preenchido
- [ ] Classificação etária definida
- [ ] Categoria selecionada
- [ ] Aguardando revisão

---

### **18. App Store**

- [ ] App em **TestFlight** aprovado
- [ ] Submetido para **App Review**
- [ ] Informações de revisão preenchidas:
  - [ ] Conta de teste fornecida
  - [ ] Instruções de teste
  - [ ] Notas para o revisor
- [ ] Screenshots atualizados
- [ ] Descrição atualizada
- [ ] Aguardando revisão

---

## 📊 Monitoramento Pós-Deploy

### **19. Monitoramento**

- [ ] Firebase Console monitorado
- [ ] Logs das Cloud Functions verificados diariamente
- [ ] Firestore verificado:
  - [ ] Assinaturas ativas
  - [ ] Usuários premium
  - [ ] Erros de validação
- [ ] Google Play Console monitorado:
  - [ ] Relatórios de assinaturas
  - [ ] Relatórios financeiros
  - [ ] Cancelamentos
- [ ] App Store Connect monitorado:
  - [ ] Relatórios de assinaturas
  - [ ] Relatórios financeiros
  - [ ] Cancelamentos

---

### **20. Suporte**

- [ ] Canal de suporte configurado (email/chat)
- [ ] FAQ criado
- [ ] Documentação interna atualizada
- [ ] Equipe treinada para suporte

---

## ✅ Checklist Final

- [ ] Todos os itens acima verificados
- [ ] Testes em sandbox bem-sucedidos
- [ ] Webhooks funcionando
- [ ] Firestore atualizado corretamente
- [ ] App submetido para revisão
- [ ] Monitoramento ativo
- [ ] Equipe preparada

---

**🎉 Parabéns! Sistema pronto para produção!** 🚀

---

## 📞 Próximos Passos

1. **Aguardar aprovação** nas lojas (1-7 dias)
2. **Monitorar** logs e métricas
3. **Responder** a feedbacks de usuários
4. **Iterar** com base em dados

---

## 🐛 Troubleshooting Comum

### **Problema: Purchase validation failed**
- ✅ Verificar credenciais no `.env.local`
- ✅ Verificar Product IDs (devem ser idênticos)
- ✅ Verificar logs: `firebase functions:log`

### **Problema: Webhook não recebido**
- ✅ Verificar URL configurada
- ✅ Testar com emulador local
- ✅ Verificar logs da Cloud Function

### **Problema: Firestore não atualizado**
- ✅ Verificar Firestore Rules
- ✅ Verificar logs da Cloud Function
- ✅ Verificar autenticação do usuário

---

**✅ Checklist completo!** Use este documento para garantir que nada foi esquecido.
