# 💰 Guia: Criar Produtos com Múltiplas Moedas no Stripe

## 📋 Visão Geral

O sistema agora suporta **múltiplas moedas** automaticamente:
- 🇧🇷 **Português (pt-BR)** → Reais (BRL)
- 🇺🇸 **Inglês (en-US)** → Dólares (USD)
- 🇪🇸 **Espanhol (es-ES)** → Euros (EUR)

O preço correto é selecionado automaticamente baseado no idioma do usuário!

---

## 🎯 Como Criar Produtos no Stripe

### **Opção 1: Um Produto com Múltiplos Preços (RECOMENDADO)**

Esta é a abordagem mais organizada e fácil de gerenciar.

#### **Passo 1: Criar o Produto**

1. Acesse: https://dashboard.stripe.com/products
2. Clique em **"+ Adicionar produto"**
3. Preencha:
   - **Nome**: `Premium Mensal`
   - **Descrição**: `Acesso premium mensal ao DivineVerse`
4. **NÃO** adicione preço ainda
5. Clique em **"Criar produto"**

#### **Passo 2: Adicionar Preços em Diferentes Moedas**

1. No produto criado, vá para a seção **"Preços"**
2. Clique em **"+ Adicionar outro preço"**

**Preço 1 - Reais (BRL):**
- **Preço**: R$ 29,90
- **Tipo de cobrança**: Recorrente
- **Intervalo de cobrança**: Mensal
- **Moeda**: BRL (Brazilian Real)
- Clique em **"Adicionar preço"**

**Preço 2 - Dólares (USD):**
- **Preço**: $9.90
- **Tipo de cobrança**: Recorrente
- **Intervalo de cobrança**: Mensal
- **Moeda**: USD (US Dollar)
- Clique em **"Adicionar preço"**

**Preço 3 - Euros (EUR):**
- **Preço**: €8.90
- **Tipo de cobrança**: Recorrente
- **Intervalo de cobrança**: Mensal
- **Moeda**: EUR (Euro)
- Clique em **"Adicionar preço"**

#### **Passo 3: Repetir para o Plano Anual**

Crie outro produto: `Premium Anual`

**Preços sugeridos:**
- **BRL**: R$ 199,90/ano (economia de ~44%)
- **USD**: $99.90/ano (economia de ~17%)
- **EUR**: €89.90/ano (economia de ~17%)

---

### **Opção 2: Produtos Separados por Moeda**

Se preferir, você pode criar produtos separados:

1. `Premium Mensal - BRL` → R$ 29,90
2. `Premium Mensal - USD` → $9.90
3. `Premium Mensal - EUR` → €8.90

**Desvantagem**: Mais difícil de gerenciar.

---

## 💡 Sugestões de Preços

### **Conversão Aproximada (Janeiro 2026)**

| Plano | BRL (Brasil) | USD (EUA) | EUR (Europa) |
|-------|--------------|-----------|--------------|
| **Mensal** | R$ 29,90 | $9.90 | €8.90 |
| **Anual** | R$ 199,90 | $99.90 | €89.90 |

**Dicas:**
- Use preços "psicológicos" (terminados em .90 ou .99)
- Considere o poder de compra de cada região
- Ofereça desconto maior no plano anual (30-50%)

---

## ✅ Verificar Configuração

### **1. Produtos Criados**

Acesse: https://dashboard.stripe.com/products

Você deve ter:
- ✅ 2 produtos ativos (`Premium Mensal` e `Premium Anual`)
- ✅ Cada produto com 3 preços (BRL, USD, EUR)
- ✅ Todos marcados como **Ativos**

### **2. Testar no Console**

```javascript
// No console do navegador (após abrir o Paywall):
// Você deve ver logs como:
🌍 PAYWALL: Carregando produtos para locale: pt-BR
📦 Buscando produtos do Stripe para locale: pt-BR
📦 Processando produto: Premium Mensal
   💰 3 preços encontrados
   ✅ Price ID: price_xxx (brl)
```

---

## 🔧 Configuração Avançada

### **Adicionar Features aos Produtos**

1. No produto, vá em **"Metadata"**
2. Adicione a chave: `features`
3. Valor (JSON array):

```json
["Acesso ilimitado a +100 Histórias Bíblicas","Estudos Personalizados com IA","Chat Ilimitado com Especialista Bíblico","Narrações em Áudio Neural Premium"]
```

### **Marcar Preço como Padrão**

1. No produto, clique nos **3 pontos** ao lado do preço BRL
2. Selecione **"Definir como preço padrão"**
3. Isso ajuda na organização

---

## 🧪 Testando

### **Teste 1: Verificar Moedas**

1. Abra o app em português → Deve mostrar **R$**
2. Mude para inglês → Deve mostrar **$**
3. Mude para espanhol → Deve mostrar **€**

### **Teste 2: Verificar Price IDs**

Abra o console do navegador e verifique:

```
✅ PAYWALL: Produtos carregados: 
[
  {
    id: "monthly",
    name: "Premium Mensal",
    priceId: "price_1AbCdEf...",  // ← Deve estar preenchido!
    price: "R$ 29,90",
    interval: "month"
  }
]
```

**Se `priceId` estiver vazio:**
- ❌ Produto não tem preços ativos
- ❌ Preços não estão na moeda correta
- ❌ Cloud Function não foi deployada

---

## 🐛 Troubleshooting

### **Problema: Price ID vazio**

**Causa**: Produto não tem preços na moeda solicitada.

**Solução**:
1. Verifique se o produto tem preços em BRL, USD e EUR
2. Confirme que os preços estão **ativos**
3. Redeploy das functions: `firebase deploy --only functions`

### **Problema: Moeda errada**

**Causa**: Mapeamento de locale incorreto.

**Solução**:
Verifique o mapeamento em `functions/index.js`:
```javascript
const currencyMap = {
    'pt-BR': 'brl',
    'en-US': 'usd',
    'en': 'usd',
    'es-ES': 'eur',
    'es': 'eur'
};
```

### **Problema: Preço não formatado corretamente**

**Causa**: Formatação de moeda incorreta.

**Solução**:
Verifique `stripeService.ts` → método `formatPrice()`:
```typescript
case 'brl': return `R$ ${amount.toFixed(2).replace('.', ',')}`;
case 'usd': return `$${amount.toFixed(2)}`;
case 'eur': return `€${amount.toFixed(2).replace('.', ',')}`;
```

---

## 📊 Exemplo Completo

### **Estrutura no Stripe Dashboard**

```
📦 Premium Mensal
   💰 price_abc123 → R$ 29,90 (BRL) - Mensal
   💰 price_def456 → $9.90 (USD) - Mensal
   💰 price_ghi789 → €8.90 (EUR) - Mensal

📦 Premium Anual
   💰 price_jkl012 → R$ 199,90 (BRL) - Anual
   💰 price_mno345 → $99.90 (USD) - Anual
   💰 price_pqr678 → €89.90 (EUR) - Anual
```

### **Resultado no App**

**Usuário em Português:**
```
Premium Mensal: R$ 29,90
Premium Anual: R$ 199,90
```

**Usuário em Inglês:**
```
Premium Monthly: $9.90
Premium Annual: $99.90
```

**Usuário em Espanhol:**
```
Premium Mensual: €8.90
Premium Anual: €89.90
```

---

## 🚀 Próximos Passos

1. ✅ Criar produtos no Stripe com múltiplas moedas
2. ✅ Deploy das Cloud Functions: `firebase deploy --only functions`
3. ✅ Testar em diferentes idiomas
4. ✅ Verificar logs para confirmar Price IDs
5. ✅ Fazer uma compra de teste

---

## 📚 Recursos

- [Stripe Products](https://dashboard.stripe.com/products)
- [Stripe Pricing](https://stripe.com/docs/products-prices/pricing-models)
- [Multi-Currency](https://stripe.com/docs/currencies)
- [Price IDs](https://stripe.com/docs/api/prices)
