# ✅ Tria Grátis de 7 Dias Implementado!

Adicionei a opção de teste grátis (Trial) no plano anual do Paywall.

## 📦 Alterações Realizadas:

1.  **StripeService (`services/stripeService.ts`):**
    *   Adicionado campo `trialDays: 7` na configuração do produto `annual`.
    *   Atualizada a interface `SubscriptionPlan` para suportar `trialDays`.

2.  **PaywallWelcome (`components/paywall/PaywallWelcome.tsx`):**
    *   **Badge Dourado:** "7 DIAS GRÁTIS" no canto superior direito do card anual.
    *   **Botão de Ação:** Ícone mudou de seta (`→`) para cadeado aberto (`🔓`).
    *   **Texto de Chamada:** "Testar grátis por 7 dias" destacado.
    *   **Design:** O card anual agora tem um destaque visual maior (efeito scale e sombra).

---

## 🧪 Como Testar:

1.  Abra o App (se já fez onboarding, resete ou use aba anônima).
2.  Complete o onboarding até o passo final (Paywall).
3.  Observe o **Card "Premium Anual"**:
    *   Deve ter um badge amarelo "7 DIAS GRÁTIS".
    *   Deve mostrar o texto "Testar grátis por 7 dias".
4.  O plano Mensal continua normal (sem trial).

## ⚠️ Importante sobre o Stripe:

Para que o Trial funcione **realmente** na cobrança (não cobrar imediatamente), você precisa configurar o trial no **Stripe Dashboard** ou criar o Checkout Session indicando o trial.

Como estamos usando links de preços fixos (`priceId`), **certifique-se de que o Price ID no Stripe (`price_ANUAL_...`) esteja configurado com Trial no painel do Stripe**, ou a cobrança será imediata.

Se você estiver criando a sessão via código (backend), adicione `subscription_data: { trial_period_days: 7 }` na criação da sessão.
