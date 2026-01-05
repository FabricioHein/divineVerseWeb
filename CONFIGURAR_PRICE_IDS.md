# 🔧 Guia Rápido: Configurar Price IDs no Frontend

## 📋 Visão Geral

Os produtos agora estão **configurados diretamente no frontend** no arquivo:
```
services/stripeService.ts
```

Você só precisa **substituir os Price IDs** pelos seus do Stripe Dashboard.

---

## 🎯 Passo a Passo

### **1. Criar Produtos no Stripe**

Acesse: https://dashboard.stripe.com/products

#### **Produto 1: Premium Mensal**

1. Clique em **"+ Adicionar produto"**
2. **Nome**: `Premium Mensal` (ou qualquer nome)
3. **Descrição**: Acesso premium mensal

**Adicionar 3 preços:**

| Moeda | Valor | Intervalo | Price ID (copiar) |
|-------|-------|-----------|-------------------|
| BRL | R$ 29,90 | Mensal | `price_abc123...` |
| USD | $9.90 | Mensal | `price_def456...` |
| EUR | €8.90 | Mensal | `price_ghi789...` |

#### **Produto 2: Premium Anual**

1. Clique em **"+ Adicionar produto"**
2. **Nome**: `Premium Anual`
3. **Descrição**: Acesso premium anual com desconto

**Adicionar 3 preços:**

| Moeda | Valor | Intervalo | Price ID (copiar) |
|-------|-------|-----------|-------------------|
| BRL | R$ 199,90 | Anual | `price_jkl012...` |
| USD | $99.90 | Anual | `price_mno345...` |
| EUR | €89.90 | Anual | `price_pqr678...` |

---

### **2. Copiar Price IDs**

Para cada preço criado:

1. Clique no preço
2. Copie o **Price ID** (começa com `price_`)
3. Anote qual moeda e intervalo

---

### **3. Editar o Arquivo `stripeService.ts`**

Abra o arquivo:
```
services/stripeService.ts
```

Procure por `PRODUCTS_CONFIG` (linha ~40) e substitua os Price IDs:

```typescript
const PRODUCTS_CONFIG: ProductConfig[] = [
    {
        id: 'monthly',
        // ... (não mexer)
        prices: {
            brl: {
                priceId: 'price_1AbCdEf...', // ← Cole seu Price ID BRL Mensal
                amount: 2990 // R$ 29,90
            },
            usd: {
                priceId: 'price_2XyZaBc...', // ← Cole seu Price ID USD Mensal
                amount: 990 // $9.90
            },
            eur: {
                priceId: 'price_3QwErTy...', // ← Cole seu Price ID EUR Mensal
                amount: 890 // €8.90
            }
        },
        // ... (não mexer)
    },
    {
        id: 'annual',
        // ... (não mexer)
        prices: {
            brl: {
                priceId: 'price_4UiOpAs...', // ← Cole seu Price ID BRL Anual
                amount: 19990 // R$ 199,90
            },
            usd: {
                priceId: 'price_5DfGhJk...', // ← Cole seu Price ID USD Anual
                amount: 9990 // $99.90
            },
            eur: {
                priceId: 'price_6LzXcVb...', // ← Cole seu Price ID EUR Anual
                amount: 8990 // €89.90
            }
        },
        // ... (não mexer)
    }
];
```

---

### **4. (Opcional) Ajustar Valores**

Se quiser mudar os preços, edite o campo `amount` (em centavos):

```typescript
brl: {
    priceId: 'price_...',
    amount: 2990  // R$ 29,90 → Mude para 3990 = R$ 39,90
}
```

**Importante**: O valor em `amount` é apenas para exibição. O preço real é definido no Stripe Dashboard pelo Price ID.

---

### **5. (Opcional) Traduzir Nomes e Features**

Você pode personalizar os nomes e features para cada idioma:

```typescript
{
    id: 'monthly',
    name: {
        'pt-BR': 'Premium Mensal',    // ← Português
        'en': 'Premium Monthly',       // ← Inglês
        'es': 'Premium Mensual'        // ← Espanhol
    },
    // ...
    features: {
        'pt-BR': [
            'Acesso ilimitado a +100 Histórias Bíblicas',
            'Estudos Personalizados com IA',
            // ...
        ],
        'en': [
            'Unlimited access to +100 Bible Stories',
            'AI-Powered Personalized Studies',
            // ...
        ],
        'es': [
            'Acceso ilimitado a +100 Historias Bíblicas',
            'Estudios Personalizados con IA',
            // ...
        ]
    }
}
```

---

## ✅ Verificar Configuração

### **No Console do Navegador:**

Após abrir o Paywall, você deve ver:

```
📦 Carregando produtos locais (locale: pt-BR)...
   💰 Moeda: BRL
   🌍 Idioma: pt-BR
✅ 2 produtos carregados
📋 Produtos: Premium Mensal: price_1AbCdEf... (R$ 29,90), Premium Anual: price_2XyZaBc... (R$ 199,90)
```

### **Se aparecer warning:**

```
⚠️ ATENÇÃO: Alguns Price IDs ainda não foram configurados!
   Edite o arquivo services/stripeService.ts e substitua os Price IDs.
```

Significa que você ainda tem `price_MENSAL_BRL` ou similar. Substitua pelos Price IDs reais do Stripe.

---

## 🧪 Testar

1. **Abrir app em Português** → Ver `R$ 29,90` e `R$ 199,90`
2. **Mudar para Inglês** → Ver `$9.90` e `$99.90`
3. **Mudar para Espanhol** → Ver `€8.90` e `€89.90`
4. **Clicar em plano** → Verificar log: `Price ID: price_1AbCdEf...` (não vazio!)
5. **Redirecionar para Stripe** → Checkout deve abrir

---

## 📊 Exemplo Completo

### **Configuração no `stripeService.ts`:**

```typescript
const PRODUCTS_CONFIG: ProductConfig[] = [
    {
        id: 'monthly',
        name: {
            'pt-BR': 'Premium Mensal',
            'en': 'Premium Monthly',
            'es': 'Premium Mensual'
        },
        interval: 'month',
        prices: {
            brl: {
                priceId: 'price_1QhZjJiVx918NRRzFZaui5UsRH',
                amount: 2990
            },
            usd: {
                priceId: 'price_1QhZjJiVx918NRRzFZaui5UsRI',
                amount: 990
            },
            eur: {
                priceId: 'price_1QhZjJiVx918NRRzFZaui5UsRJ',
                amount: 890
            }
        },
        features: {
            'pt-BR': [
                'Acesso ilimitado a +100 Histórias Bíblicas',
                'Estudos Personalizados com IA',
                'Chat Ilimitado com Especialista Bíblico',
                'Narrações em Áudio Neural Premium'
            ],
            'en': [
                'Unlimited access to +100 Bible Stories',
                'AI-Powered Personalized Studies',
                'Unlimited Chat with Bible Expert',
                'Premium Neural Audio Narrations'
            ],
            'es': [
                'Acceso ilimitado a +100 Historias Bíblicas',
                'Estudios Personalizados con IA',
                'Chat Ilimitado con Experto Bíblico',
                'Narraciones de Audio Neural Premium'
            ]
        }
    },
    {
        id: 'annual',
        name: {
            'pt-BR': 'Premium Anual',
            'en': 'Premium Annual',
            'es': 'Premium Anual'
        },
        interval: 'year',
        prices: {
            brl: {
                priceId: 'price_1QhZjJiVx918NRRzFZaui5UsRK',
                amount: 19990
            },
            usd: {
                priceId: 'price_1QhZjJiVx918NRRzFZaui5UsRL',
                amount: 9990
            },
            eur: {
                priceId: 'price_1QhZjJiVx918NRRzFZaui5UsRM',
                amount: 8990
            }
        },
        features: {
            'pt-BR': [
                'Acesso ilimitado a +100 Histórias Bíblicas',
                'Estudos Personalizados com IA',
                'Chat Ilimitado com Especialista Bíblico',
                'Narrações em Áudio Neural Premium',
                '💰 Economize 45% no plano anual'
            ],
            'en': [
                'Unlimited access to +100 Bible Stories',
                'AI-Powered Personalized Studies',
                'Unlimited Chat with Bible Expert',
                'Premium Neural Audio Narrations',
                '💰 Save 45% on annual plan'
            ],
            'es': [
                'Acceso ilimitado a +100 Historias Bíblicas',
                'Estudios Personalizados con IA',
                'Chat Ilimitado con Experto Bíblico',
                'Narraciones de Audio Neural Premium',
                '💰 Ahorra 45% en el plan anual'
            ]
        }
    }
];
```

---

## 🎉 Pronto!

Agora você tem:

✅ Produtos configurados no frontend  
✅ Suporte a múltiplas moedas (BRL, USD, EUR)  
✅ Tradução automática baseada no idioma  
✅ Preços e features personalizáveis  
✅ Sem dependência de Cloud Functions para buscar produtos  

**Próximo passo**: Deploy das Cloud Functions para criar checkout e processar webhooks!
