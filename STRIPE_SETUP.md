# 🔧 Configuração do Stripe - Guia Rápido

## ❌ Problema Atual
O erro que você está vendo acontece porque as chaves do Stripe não estão configuradas:
```
❌ Chave pública do Stripe não encontrada. Verifique o arquivo .env.local
```

## ✅ Solução - Passo a Passo

### 1️⃣ Criar o arquivo `.env.local`

Copie o arquivo `.env.example` para `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

### 2️⃣ Obter suas chaves do Stripe

1. Acesse o [Dashboard do Stripe](https://dashboard.stripe.com/apikeys)
2. Faça login ou crie uma conta
3. Copie sua **Chave Pública** (começa com `pk_test_` para teste ou `pk_live_` para produção)

### 3️⃣ Criar produtos no Stripe

1. Acesse [Produtos do Stripe](https://dashboard.stripe.com/products)
2. Clique em **"+ Adicionar produto"**
3. Crie dois produtos:
   - **Premium Mensal**: R$ 29,90/mês
   - **Premium Anual**: R$ 199,90/ano
4. Para cada produto, copie o **Price ID** (começa com `price_`)

### 4️⃣ Configurar o arquivo `.env.local`

Abra o arquivo `.env.local` e preencha com suas chaves reais:

```env
# Chave Pública do Stripe
VITE_STRIPE_PUBLIC_KEY=pk_test_51AbCdEfGhIjKlMnOpQrStUvWxYz...

# IDs dos Preços
VITE_STRIPE_PRICE_MONTHLY=price_1AbCdEfGhIjKlMnO
VITE_STRIPE_PRICE_ANNUAL=price_1XyZaBcDeFgHiJkL
```

### 5️⃣ Reiniciar o servidor de desenvolvimento

Após configurar o `.env.local`, **reinicie** o servidor:

```powershell
# Pare o servidor (Ctrl+C) e execute novamente:
npm run dev
```

## 📋 Checklist

- [ ] Arquivo `.env.local` criado
- [ ] Chave pública do Stripe configurada (`VITE_STRIPE_PUBLIC_KEY`)
- [ ] Price ID mensal configurado (`VITE_STRIPE_PRICE_MONTHLY`)
- [ ] Price ID anual configurado (`VITE_STRIPE_PRICE_ANNUAL`)
- [ ] Servidor reiniciado

## 🔒 Segurança

⚠️ **IMPORTANTE**: 
- O arquivo `.env.local` já está no `.gitignore` e **NÃO** será enviado para o Git
- **NUNCA** compartilhe suas chaves secretas do Stripe
- Use chaves de **teste** (`pk_test_`) durante o desenvolvimento
- Use chaves de **produção** (`pk_live_`) apenas quando for publicar

## 🧪 Testando

Após configurar, você pode testar com cartões de teste do Stripe:
- **Sucesso**: `4242 4242 4242 4242`
- **Data de validade**: Qualquer data futura
- **CVC**: Qualquer 3 dígitos
- **CEP**: Qualquer CEP válido

Mais cartões de teste: https://stripe.com/docs/testing

## 📚 Recursos

- [Dashboard do Stripe](https://dashboard.stripe.com)
- [Documentação do Stripe](https://stripe.com/docs)
- [Cartões de Teste](https://stripe.com/docs/testing)
