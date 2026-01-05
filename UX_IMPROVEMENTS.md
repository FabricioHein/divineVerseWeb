# ✅ Paywall Mobile, Opção de Sair & Login em Inglês

## 📦 Alterações Realizadas:

### 1. **Tela de Login em Inglês** 🌍
- Alterado em `App.tsx`: A tela de Login é forçada com `lang={Language.EN}`.
- O app inicia sempre em Inglês na tela de login, independente das preferências salvas (que são carregadas depois).

### 2. **Opção "Sair" do Paywall** 🚪
- **Botão X (Fechar):**
  - Agora fixado em `absolute top-4 right-4` com `z-50` para garantir que fique sempre sobre o conteúdo.
  - Aumentada a área de toque e adicionado fundo `bg-white/5` para melhor visibilidade em qualquer fundo.
- **Botão "Agora não" (Rodapé):**
  - O link de dismiss no final foi transformado em um botão mais claro e fácil de clicar no mobile (`py-3`).

### 3. **Design Dark Premium & Responsivo** 📱
- **Tema:** Adotado o fundo `#061a14` (Emerald-950) consistente com o Onboarding.
- **Mobile-First:**
  - Container principal agora é `max-w-md` (largura de celular).
  - Ajustados tamanhos de fonte (`text-[10px]`, `text-sm`) para evitar quebra de linha indesejada.
  - Reduzido padding interno em mobile (`p-6` vs `p-8`) para ganhar espaço.
  - Adicionado `overflow-y-auto` na tela inteira para garantir que telas pequenas consigam rolar todo o conteúdo se necessário.

### 4. **Destaques dos Planos** 💎
- O card do plano **Anual (7 Dias Grátis)** ganhou destaque visual (borda esmeralda) enquanto o plano mensal ficou mais discreto (transparente).
- Badges e etiquetas ajustados para não ocuparem muito espaço.

---

## 🧪 Como Testar:

1.  **Login em Inglês:**
    - Faça logout.
    - A tela de login deve aparecer com textos em INGLÊS ("Sign in to sync your journey").

2.  **Paywall Responsivo:**
    - Complete o onboarding.
    - Abra o DevTools (F12) e ative o modo mobile (iPhone SE).
    - Verifique se todo o conteúdo cabe na tela e se é possível rolar.
    - Verifique se o botão "X" no topo é clicável.
    - Verifique se o link "No thanks" no rodapé é clicável.

---

**O fluxo agora está fluido, responsivo e Internacional por padrão no Login! 🚀**
