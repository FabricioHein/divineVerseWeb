# ❓ FAQ - Sistema IAP Nativo

## 📋 Perguntas Frequentes

### **Geral**

#### **1. Por que não posso usar Stripe?**

**Resposta:** As políticas do Google Play e Apple App Store **proíbem** o uso de gateways de pagamento externos para conteúdo digital dentro do app. Você **deve** usar exclusivamente:
- Google Play Billing (Android)
- Apple In-App Purchase (iOS)

Usar Stripe resultaria em:
- ❌ Rejeição do app
- ❌ Suspensão da conta de desenvolvedor
- ❌ Remoção do app das lojas

**Referências:**
- [Google Play Billing Policy](https://support.google.com/googleplay/android-developer/answer/9858738)
- [Apple App Store Review Guidelines 3.1.1](https://developer.apple.com/app-store/review/guidelines/#payments)

---

#### **2. Qual é a taxa cobrada?**

**Resposta:**

| Plataforma | Taxa Padrão | Taxa Reduzida |
|------------|-------------|---------------|
| Google Play | 30% | 15% (após 1 ano ou < $1M/ano) |
| Apple App Store | 30% | 15% (< $1M/ano) |

**Exemplo:**
- Assinatura de R$ 59,90/ano
- Taxa de 30%: Você recebe R$ 41,93
- Taxa de 15%: Você recebe R$ 50,92

**Stripe (proibido):**
- Taxa: 2.9% + $0.30 + 30% da loja = ~33%
- Você receberia menos e ainda violaria as políticas

---

#### **3. Como funciona o período de teste (trial)?**

**Resposta:** Existem duas opções:

**Opção 1: Trial sem cartão (7 dias)**
- Usuário se cadastra
- Tem 7 dias de acesso gratuito
- Após 7 dias, aparece o paywall
- Não precisa cadastrar cartão

**Opção 2: Trial com cartão (Google/Apple)**
- Configure o trial no Google Play Console / App Store Connect
- Usuário cadastra cartão ao assinar
- Período de teste gratuito (ex: 7 dias)
- Após o trial, é cobrado automaticamente

**Recomendação:** Use a Opção 1 para melhor conversão (sem fricção).

---

### **Configuração**

#### **4. Como obtenho as credenciais do Google Play?**

**Passo a passo:**

1. Acesse [Google Play Console](https://play.google.com/console/)
2. Vá em **Setup** > **API access**
3. Clique em **Create new service account**
4. Siga o link para o Google Cloud Console
5. Crie uma service account
6. Baixe o JSON da chave
7. Volte ao Play Console e conceda permissões:
   - View financial data
   - Manage orders and subscriptions
8. Cole o conteúdo do JSON no `.env.local`:
   ```env
   GOOGLE_PLAY_SERVICE_ACCOUNT_JSON={"type":"service_account",...}
   ```

---

#### **5. Como obtenho as credenciais da Apple?**

**Passo a passo:**

1. Acesse [App Store Connect](https://appstoreconnect.apple.com/)
2. Vá em **Users and Access** > **Keys**
3. Clique em **+** para criar uma nova chave
4. Selecione **App Store Connect API**
5. Baixe a chave `.p8`
6. Copie:
   - **Issuer ID** (no topo da página)
   - **Key ID** (na lista de chaves)
   - **Private Key** (conteúdo do arquivo .p8)
7. Cole no `.env.local`:
   ```env
   APPLE_ISSUER_ID=your-issuer-id
   APPLE_KEY_ID=your-key-id
   APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

---

#### **6. Os Product IDs precisam ser iguais no Google e Apple?**

**Resposta:** **Sim!** Os Product IDs devem ser **idênticos** em:
- Google Play Console
- App Store Connect
- Código do app (`services/iap.service.ts`)

**Exemplo:**
```typescript
// ✅ CORRETO
Google Play: premium_yearly
Apple:       premium_yearly
Código:      PRODUCT_IDS.YEARLY = 'premium_yearly'

// ❌ ERRADO
Google Play: premium_yearly
Apple:       yearly_premium
Código:      PRODUCT_IDS.YEARLY = 'premium_year'
```

---

### **Desenvolvimento e Testes**

#### **7. Como testar sem gastar dinheiro?**

**Resposta:** Use **contas sandbox**:

**Android:**
1. Adicione contas de teste em **Google Play Console** > **License testing**
2. Instale o app no dispositivo
3. Faça login com a conta de teste
4. As compras serão **simuladas** (sem cobrança real)

**iOS:**
1. Crie contas sandbox em **App Store Connect** > **Sandbox Testers**
2. No dispositivo, faça **logout** da App Store
3. Instale o app via TestFlight
4. Ao comprar, use a conta sandbox
5. As compras serão **simuladas** (sem cobrança real)

---

#### **8. Como testar as Cloud Functions localmente?**

**Resposta:**

```bash
# Inicie o emulador
firebase emulators:start --only functions

# Em outro terminal, teste a função
curl -X POST http://localhost:5001/YOUR_PROJECT/us-central1/validatePurchase \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "userId": "test123",
      "platform": "android",
      "productId": "premium_yearly",
      "purchaseToken": "test_token",
      "isSubscription": true
    }
  }'
```

---

#### **9. Como debugar erros de validação?**

**Resposta:**

1. **Verifique os logs:**
   ```bash
   firebase functions:log --only validatePurchase
   ```

2. **Verifique as credenciais:**
   - `.env.local` está preenchido?
   - JSON do Google Play está correto?
   - Chave da Apple está correta?

3. **Verifique os Product IDs:**
   - São idênticos nas lojas e no código?

4. **Teste em sandbox primeiro:**
   - Nunca teste em produção diretamente

---

### **Produção**

#### **10. Como configurar os webhooks?**

**Google Play:**
1. Acesse **Google Play Console** > **Monetization** > **Subscriptions**
2. Clique em **Real-time developer notifications**
3. Configure a URL:
   ```
   https://REGION-PROJECT.cloudfunctions.net/googlePlayWebhook
   ```
4. Salve

**Apple:**
1. Acesse **App Store Connect** > **Your App** > **App Information**
2. Role até **App Store Server Notifications**
3. Configure a URL:
   ```
   https://REGION-PROJECT.cloudfunctions.net/appleWebhook
   ```
4. Selecione **Version 2**
5. Salve

---

#### **11. O que acontece se o webhook falhar?**

**Resposta:**

- **Google/Apple tentam reenviar** o webhook várias vezes
- **Você deve retornar HTTP 200** para confirmar recebimento
- **Logs das Cloud Functions** mostram erros
- **Firestore pode ficar desatualizado** temporariamente

**Solução:**
- Monitore os logs: `firebase functions:log`
- Implemente retry logic se necessário
- Teste webhooks localmente antes de produção

---

#### **12. Como lidar com reembolsos?**

**Resposta:**

**Google Play:**
- Webhook enviado com `notificationType = 12` (REVOKED)
- Cloud Function atualiza status para `revoked`
- Usuário perde acesso imediatamente

**Apple:**
- Webhook enviado com `notificationType = REVOKE`
- Cloud Function atualiza status para `revoked`
- Usuário perde acesso imediatamente

**Firestore:**
```typescript
{
  status: 'revoked',
  updatedAt: Timestamp
}
```

**App:**
- Sincroniza automaticamente
- Bloqueia funcionalidades premium

---

### **Firestore**

#### **13. Por que usar Firestore como "fonte da verdade"?**

**Resposta:**

**Vantagens:**
- ✅ **Sincronização em tempo real** entre dispositivos
- ✅ **Offline-first** (funciona sem internet)
- ✅ **Seguro** (protegido com Rules)
- ✅ **Escalável** (milhões de usuários)
- ✅ **Auditável** (histórico completo)

**Alternativas (não recomendadas):**
- ❌ Armazenar no app (inseguro, pode ser manipulado)
- ❌ Consultar Google/Apple toda vez (lento, caro)

---

#### **14. Como proteger os dados no Firestore?**

**Resposta:** Use **Firestore Security Rules**:

```javascript
// Usuários só acessam seus próprios dados
match /users/{userId} {
  allow read, write: if request.auth.uid == userId;
}

// Assinaturas são read-only para usuários
match /subscriptions/{subscriptionId} {
  allow read: if request.auth.uid == resource.data.userId;
  allow write: if request.auth.token.admin == true; // Apenas Cloud Functions
}
```

**Deploy:**
```bash
firebase deploy --only firestore:rules
```

---

### **Troubleshooting**

#### **15. Erro: "Purchase validation failed"**

**Possíveis causas:**

1. **Credenciais incorretas:**
   - Verifique `.env.local`
   - Verifique JSON do Google Play
   - Verifique chave da Apple

2. **Product ID incorreto:**
   - Verifique se é idêntico nas lojas e no código

3. **Sandbox vs Produção:**
   - Use credenciais de sandbox para testes
   - Use credenciais de produção para produção

4. **Token expirado:**
   - Tokens de teste expiram rapidamente
   - Gere um novo token

**Solução:**
```bash
# Verifique os logs
firebase functions:log --only validatePurchase

# Teste localmente
firebase emulators:start --only functions
```

---

#### **16. Erro: "IAP not available on web"**

**Resposta:**

IAP **só funciona em plataformas nativas** (Android/iOS).

**Para desenvolvimento web:**
- Use produtos mock (já implementado no `iap.service.ts`)
- Teste em dispositivo real ou emulador

**Código:**
```typescript
if (!Capacitor.isNativePlatform()) {
  console.warn('IAP not available on web');
  return this.getMockProducts(); // Retorna produtos fake
}
```

---

#### **17. Webhook não está sendo recebido**

**Checklist:**

1. **URL está correta?**
   - Copie a URL exata do Firebase Console
   - Verifique se não tem espaços ou caracteres extras

2. **Função está deployada?**
   ```bash
   firebase deploy --only functions
   ```

3. **Função retorna HTTP 200?**
   - Verifique os logs: `firebase functions:log`

4. **Teste localmente:**
   ```bash
   firebase emulators:start --only functions
   
   # Envie um webhook de teste
   curl -X POST http://localhost:5001/PROJECT/REGION/googlePlayWebhook \
     -H "Content-Type: application/json" \
     -d '{"message":{"data":"BASE64_DATA"}}'
   ```

---

### **Migração**

#### **18. Tenho usuários com assinaturas Stripe. Como migrar?**

**Resposta:**

**Opção 1: Migração gradual**
1. Mantenha o Stripe ativo temporariamente
2. Novos usuários usam IAP nativo
3. Usuários Stripe migram quando renovarem
4. Após 1 ano, desative o Stripe

**Opção 2: Migração forçada**
1. Cancele todas as assinaturas Stripe
2. Ofereça desconto/crédito para migrar para IAP
3. Comunique com antecedência (30 dias)

**Recomendação:** Use a Opção 1 para evitar churn.

---

#### **19. Posso usar IAP e Stripe juntos?**

**Resposta:** **NÃO!**

- ❌ Viola as políticas do Google/Apple
- ❌ App será rejeitado
- ❌ Risco de suspensão

**Exceção:**
- ✅ Stripe para produtos físicos (ex: e-commerce)
- ✅ Stripe para serviços fora do app (ex: consultoria)
- ❌ Stripe para conteúdo digital **dentro** do app

---

### **Compliance**

#### **20. Meu app será aprovado nas lojas?**

**Resposta:** **Sim**, se você:

✅ Usar **apenas** IAP nativo (Google Play + Apple)
✅ **Não** mencionar preços fora do app
✅ **Não** redirecionar para sites externos para pagamento
✅ **Não** usar WebView para checkout
✅ Ter Política de Privacidade e Termos de Uso atualizados
✅ Descrever claramente os benefícios da assinatura
✅ Implementar "Restaurar Compras"

❌ Usar Stripe ou gateways externos
❌ Oferecer desconto fora do app
❌ Bypass do sistema de pagamento nativo

---

#### **21. Preciso de Política de Privacidade?**

**Resposta:** **Sim!** É **obrigatório** ter:

- ✅ Política de Privacidade
- ✅ Termos de Uso
- ✅ Política de Reembolso
- ✅ Política de Cancelamento

**Deve mencionar:**
- Dados coletados (Firebase, Google/Apple)
- Como os dados são usados
- Direitos do usuário (LGPD/GDPR)
- Como cancelar assinatura
- Como solicitar reembolso

**Links devem estar:**
- Tela de login
- Tela de configurações
- Paywall
- Descrição nas lojas

---

### **Custos**

#### **22. Quanto custa implementar IAP?**

**Resposta:**

**Custos únicos:**
- Google Play Developer: $25 (uma vez)
- Apple Developer: $99/ano

**Custos recorrentes:**
- Firebase (Plano Blaze): ~$0-50/mês (depende do uso)
- Taxas das lojas: 15-30% por transação

**Total estimado (primeiro ano):**
- Google: $25 + Firebase
- Apple: $99 + Firebase
- **Total: ~$124 + Firebase**

**Firebase (estimativa):**
- Cloud Functions: $0.40 por milhão de invocações
- Firestore: $0.18 por 100k leituras
- **Estimativa para 1000 usuários: ~$10-20/mês**

---

#### **23. Vale a pena pagar 30% para as lojas?**

**Resposta:** **Sim!**

**Benefícios:**
- ✅ Acesso a bilhões de usuários
- ✅ Infraestrutura de pagamento global
- ✅ Suporte a 100+ moedas
- ✅ Gerenciamento de assinaturas
- ✅ Proteção contra fraude
- ✅ Compliance automático
- ✅ Confiança do usuário

**Alternativas:**
- ❌ Criar sua própria loja (custo muito maior)
- ❌ Usar apenas web (menor alcance)

**Taxa reduzida (15%):**
- Faturamento < $1M/ano
- Após 1 ano de assinatura (Google)

---

## 📞 Ainda tem dúvidas?

Consulte a documentação completa:
- `IAP_NATIVE_SYSTEM.md` - Documentação completa
- `IAP_QUICK_START.md` - Guia rápido
- `IAP_EXEMPLOS_PRATICOS.md` - Exemplos de código
- `IAP_DEPLOY_CHECKLIST.md` - Checklist de deploy

Ou verifique os logs:
```bash
firebase functions:log
```

---

**✅ FAQ completo!** Se sua dúvida não está aqui, consulte a documentação oficial do Google/Apple.
