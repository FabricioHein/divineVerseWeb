# 🐛 Correção de Idioma do Onboarding

## 🚨 O Problema:
O Onboarding não estava seguindo a tradução selecionada. Ao clicar em "English" ou "Español", o próximo passo ainda aparecia em Português ou voltava para o padrão.

### 🔍 Causa Raiz:
A atualização do estado `onboardingData` (idioma) e `currentStep` (navegação) estava acontecendo de forma desconectada e assíncrona. O `setTimeout` de 300ms não garantia que o estado `language` estivesse atualizado e propagado antes da renderização do próximo componente (`AgeStep`).

## ✅ A Solução:

Implementei uma função atômica `handleLanguageSelect`:

```typescript
const handleLanguageSelect = (langCode: string) => {
    // 1. Atualiza o estado de dados com o idioma
    setOnboardingData(prev => ({ ...prev, language: langCode }));
    
    // 2. Avança para o próximo step explicitamente
    setCurrentStep('age');
};
```

Agora, o React agrupa (batch) essas atualizações, garantindo que quando o `AgeStep` for renderizado, `onboardingData.language` já tenha o valor correto.

---

## 🧪 Como Verificar:

1.  **Faça Login de novo (ou reset o onboarding).**
2.  **Selecione "English" 🇺🇸.**
3.  **Verifique a próxima tela (Idade):**
    *   ❌ Antes: "Qual é a sua idade?" (PT)
    *   ✅ Agora: "What is your age?" (EN)
4.  **Verifique os Interesses:**
    *   ✅ Agora: "What are you looking for?" (EN)

**O fluxo agora respeita sua escolha do início ao fim!** 🌍
