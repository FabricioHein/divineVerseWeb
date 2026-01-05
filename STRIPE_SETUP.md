# 🎯 Configuração do Stripe Checkout - Guia Completo

## ✅ **Vantagens desta Solução**
- Sem intermediários (RevenueCat removido)
- Configuração mais simples
- Controle total sobre pagamentos
- Funciona perfeitamente em web
- Custo: apenas 2.9% + R$ 0,39 por transação

---

## 📋 **Passo a Passo**

### **1. Criar Conta no Stripe** (5 minutos)

1. Acesse: https://stripe.com
2. Clique em **"Start now"** ou **"Criar conta"**
3. Preencha seus dados:
   - Email
   - Nome completo
   - País: **Brasil**
   - Senha
4. Confirme seu email
5. **Ative o modo de teste** (você verá "Test Mode" no canto superior direito)

---

### **2. Criar Produtos de Assinatura** (10 minutos)

#### **Produto 1: Premium Mensal**

1. No painel do Stripe, vá em **Products** → **+ Add product**
2. Preencha:
   - **Name**: `DivineVerse Premium Mensal`
   - **Description**: `Acesso mensal ao DivineVerse Premium`
   - **Pricing model**: `Standard pricing`
   - **Price**: `29.90` BRL
   - **Billing period**: `Monthly`
   - **Payment type**: `Recurring`
3. Clique em **Save product**
4. **COPIE o Price ID** (começa com `price_...`) - Exemplo: `price_1ABC123xyz`

#### **Produto 2: Premium Anual**

1. Clique em **+ Add product** novamente
2. Preencha:
   - **Name**: `DivineVerse Premium Anual`
   - **Description**: `Acesso anual ao DivineVerse Premium (economize 45%)`
   - **Pricing model**: `Standard pricing`
   - **Price**: `199.90` BRL
   - **Billing period**: `Yearly`
   - **Payment type**: `Recurring`
3. Clique em **Save product**
4. **COPIE o Price ID** (começa com `price_...`) - Exemplo: `price_2DEF456abc`

---

### **3. Obter Chave Pública** (2 minutos)

1. No painel do Stripe, vá em **Developers** → **API keys**
2. Você verá duas chaves:
   - **Publishable key** (começa com `pk_test_...`) ← **ESTA É A QUE VOCÊ PRECISA**
   - **Secret key** (começa com `sk_test_...`) ← NÃO use no frontend
3. **COPIE a Publishable key**

---

### **4. Configurar no Código** (3 minutos)

Abra o arquivo `services/stripeService.ts` e atualize:

```typescript
// LINHA 4: Cole sua chave pública
const STRIPE_PUBLIC_KEY = 'pk_test_SUA_CHAVE_AQUI';

// LINHAS 7-10: Cole os Price IDs
const PRICE_IDS = {
  monthly: 'price_SEU_ID_MENSAL_AQUI',  // Do Produto 1
  annual: 'price_SEU_ID_ANUAL_AQUI'     // Do Produto 2
};
```

**Exemplo real:**
```typescript
const STRIPE_PUBLIC_KEY = 'pk_test_51ABC123xyz...';

const PRICE_IDS = {
  monthly: 'price_1MensalXYZ123',
  annual: 'price_1AnualABC456'
};
```

---

### **5. Testar o Fluxo** (5 minutos)

1. **Recarregue o app**
2. **Abra o Paywall**
3. **Clique em "Assinar"**
4. Você será redirecionado para o **Stripe Checkout**
5. Use um **cartão de teste**:
   - Número: `4242 4242 4242 4242`
   - Data: Qualquer data futura (ex: `12/34`)
   - CVC: Qualquer 3 dígitos (ex: `123`)
   - CEP: Qualquer (ex: `12345`)
6. Complete o pagamento
7. Você será redirecionado de volta com **Premium ativado!** ✅

---

## 🎉 **Pronto!**

Seu sistema de assinatura está funcionando!

### **Próximos Passos (Opcional):**

#### **Para Produção:**
1. Ative sua conta Stripe (forneça documentos)
2. Troque para **Live Mode** no Stripe
3. Copie as chaves de **produção** (`pk_live_...`)
4. Atualize `stripeService.ts` com as chaves live

#### **Para Webhooks (Recomendado):**
- Configure webhooks para confirmar pagamentos automaticamente
- Salve status de assinatura no Firebase
- Veja: https://stripe.com/docs/webhooks

---

## 🆘 **Problemas Comuns**

### **"Stripe não carregado"**
- Verifique se instalou: `npm install @stripe/stripe-js`
- Verifique se a chave pública está correta

### **"Price ID inválido"**
- Certifique-se de copiar o **Price ID**, não o Product ID
- O Price ID começa com `price_`, não `prod_`

### **Pagamento não confirma**
- Verifique se está usando cartão de teste em Test Mode
- Veja os logs no console do navegador

---

## 📚 **Recursos Úteis**

- **Dashboard Stripe**: https://dashboard.stripe.com/test/dashboard
- **Documentação**: https://stripe.com/docs
- **Cartões de Teste**: https://stripe.com/docs/testing
- **Suporte**: https://support.stripe.com/

---

**Configuração estimada: 20 minutos total** ⏱️
