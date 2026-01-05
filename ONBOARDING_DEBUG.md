# 🐛 Debug - Onboarding Pulando Steps

## 🔍 Como Debugar

### **1. Abrir Console do Navegador**

Pressione `F12` ou `Ctrl+Shift+I` (Windows/Linux) / `Cmd+Option+I` (Mac)

---

### **2. Verificar Logs**

Quando o onboarding carregar, você deve ver no console:

```
🎯 ONBOARDING - Step atual: language
📊 ONBOARDING - Dados: { userId: "...", language: "pt-BR", ... }
🎨 ONBOARDING - Renderizando step: language
```

**Se aparecer:**
```
🎯 ONBOARDING - Step atual: paywall  ← ERRADO!
```

Significa que o step inicial está sendo setado como 'paywall' ao invés de 'language'.

---

### **3. Verificar Fluxo Completo**

O fluxo correto deve mostrar:

```
// 1. Carregamento inicial
🎯 ONBOARDING - Step atual: language
🎨 ONBOARDING - Renderizando step: language

// 2. Usuário seleciona idioma
📝 ONBOARDING - Atualizando language: pt-BR
➡️ ONBOARDING - Avançando de "language" para "age"
🎯 ONBOARDING - Step atual: age
🎨 ONBOARDING - Renderizando step: age

// 3. Usuário informa idade
📝 ONBOARDING - Atualizando age: 28
➡️ ONBOARDING - Avançando de "age" para "interests"
🎯 ONBOARDING - Step atual: interests
🎨 ONBOARDING - Renderizando step: interests

// 4. Usuário seleciona interesses
📝 ONBOARDING - Atualizando interests: ["estudos", "oracao"]
➡️ ONBOARDING - Avançando de "interests" para "religion"
🎯 ONBOARDING - Step atual: religion
🎨 ONBOARDING - Renderizando step: religion

// 5. Usuário seleciona religião
📝 ONBOARDING - Atualizando religion: evangelica
➡️ ONBOARDING - Avançando de "religion" para "features"
🎯 ONBOARDING - Step atual: features
🎨 ONBOARDING - Renderizando step: features

// 6. Usuário completa tour
➡️ ONBOARDING - Avançando de "features" para "paywall"
🎯 ONBOARDING - Step atual: paywall
🎨 ONBOARDING - Renderizando step: paywall
💎 ONBOARDING - Exibindo paywall (último step)

// 7. Usuário fecha/compra
💾 ONBOARDING - Salvando dados no Firebase...
✅ ONBOARDING - Dados salvos com sucesso: {...}
```

---

## 🐛 Possíveis Problemas

### **Problema 1: Paywall aparece imediatamente**

**Sintoma:**
```
🎯 ONBOARDING - Step atual: paywall  ← Logo no início!
```

**Causa:** Componente sendo renderizado com step errado

**Solução:**
```typescript
// Verificar se está usando corretamente:
<OnboardingFlow userId={user.uid} onComplete={handleComplete} />

// NÃO fazer:
<OnboardingFlow userId={user.uid} onComplete={handleComplete} initialStep="paywall" />
```

---

### **Problema 2: Componente não renderiza**

**Sintoma:** Nada aparece na tela

**Causa:** Erro no código ou condição bloqueando renderização

**Solução:**
1. Verificar console para erros
2. Verificar se `userId` está definido
3. Verificar se componente está sendo renderizado

---

### **Problema 3: Steps pulam automaticamente**

**Sintoma:** Steps avançam sem interação

**Causa:** `nextStep()` sendo chamado automaticamente

**Solução:**
Verificar se não há `useEffect` chamando `nextStep()`:

```typescript
// ERRADO:
useEffect(() => {
    nextStep(); // ❌ Avança automaticamente
}, []);

// CERTO:
// nextStep() só é chamado quando usuário clica
```

---

## 🧪 Teste Manual

### **1. Limpar Dados**

```typescript
// No console do navegador:
localStorage.clear();
sessionStorage.clear();
window.location.reload();
```

### **2. Verificar Estado Inicial**

```typescript
// Adicionar no componente:
console.log('Estado inicial:', {
    currentStep,
    onboardingData
});
```

### **3. Forçar Step Inicial**

```typescript
// Temporariamente, force o step:
const [currentStep, setCurrentStep] = useState<OnboardingStep>('language'); // ✅ Sempre começa aqui
```

---

## 🔧 Verificações

### **Checklist:**

- [ ] Console mostra "Step atual: language" no início
- [ ] Tela mostra seleção de idioma
- [ ] Ao clicar em idioma, avança para idade
- [ ] Ao confirmar idade, avança para interesses
- [ ] Ao selecionar interesses, avança para religião
- [ ] Ao selecionar religião, avança para features
- [ ] Ao completar features, avança para paywall
- [ ] Paywall aparece APENAS no final

---

## 📊 Exemplo de Uso Correto

```typescript
import React, { useState, useEffect } from 'react';
import { auth } from './services/firebase';
import { useOnboarding } from './hooks/useOnboarding';
import OnboardingFlow from './components/OnboardingFlow';

function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
            setUser(firebaseUser);
        });
        return () => unsubscribe();
    }, []);

    const { needsOnboarding, markAsCompleted } = useOnboarding(user?.uid || null);

    // Mostrar onboarding se necessário
    if (user && needsOnboarding) {
        return (
            <OnboardingFlow
                userId={user.uid}
                onComplete={(data) => {
                    console.log('Onboarding completo:', data);
                    markAsCompleted(data);
                }}
            />
        );
    }

    return <div>App Normal</div>;
}
```

---

## 🚨 Se o Problema Persistir

### **Opção 1: Verificar Importações**

```typescript
// Verificar se está importando corretamente:
import OnboardingFlow from './components/OnboardingFlow';

// NÃO:
import { OnboardingFlow } from './components/OnboardingFlow'; // ❌
```

### **Opção 2: Verificar Arquivo**

Certifique-se de que está usando o arquivo correto:
```
components/OnboardingFlow.tsx
```

### **Opção 3: Limpar Cache**

```bash
# Limpar cache do navegador
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)

# Ou usar aba anônima
Ctrl + Shift + N
```

---

## 📸 Compartilhar Logs

Se o problema continuar, copie os logs do console e compartilhe:

```
1. Abrir DevTools (F12)
2. Ir para Console
3. Copiar TODOS os logs que começam com "🎯 ONBOARDING"
4. Compartilhar
```

---

**Com os logs, podemos identificar exatamente onde está o problema! 🔍**
