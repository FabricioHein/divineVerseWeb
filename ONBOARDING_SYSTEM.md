# 🚀 Sistema de Onboarding - Primeiro Login

## 📋 Visão Geral

Sistema completo de onboarding para novos usuários com 6 etapas:

1. **Idioma** 🌍 - Seleção de idioma (pt-BR, en, es)
2. **Idade** 🎂 - Coleta de idade com slider
3. **Interesses** ✨ - Seleção de tags/interesses (mínimo 2)
4. **Religião** ⛪ - Escolha da religião
5. **Features** 📱 - Tour das funcionalidades do app
6. **Paywall** 💎 - Oferta premium

**Todos os dados são salvos no Firebase Firestore!**

---

## 🎯 Dados Coletados

### **Coleção Firebase: `user_onboarding`**

```typescript
{
  userId: string;
  language: 'pt-BR' | 'en' | 'es';
  age: number;
  ageRange: '18-25' | '26-35' | '36-45' | '46-60' | '60+';
  interests: string[]; // ['estudos', 'oracao', 'meditacao', etc]
  religion: string; // 'catolica', 'evangelica', 'protestante', etc
  completedAt: timestamp;
  onboardingVersion: '1.0';
}
```

---

## 📊 Interesses Disponíveis

- 📚 Estudos Bíblicos
- 🙏 Oração
- 🧘 Meditação
- 👥 Comunidade
- ✨ Devocional Diário
- 📖 Histórias Bíblicas
- 🎧 Áudio e Podcasts
- 🌱 Crescimento Espiritual

---

## ⛪ Religiões Disponíveis

- Católica
- Evangélica
- Protestante
- Pentecostal
- Batista
- Adventista
- Outra
- Prefiro não informar

---

## 🚀 Como Usar

### **Opção 1: Integração no App.tsx (Recomendado)**

```typescript
import React, { useState, useEffect } from 'react';
import { auth } from './services/firebase';
import { useOnboarding } from './hooks/useOnboarding';
import OnboardingFlow from './components/OnboardingFlow';

function App() {
    const [user, setUser] = useState(null);

    // Monitorar autenticação
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
            setUser(firebaseUser);
        });
        return () => unsubscribe();
    }, []);

    // Hook de onboarding
    const { needsOnboarding, onboardingData, isLoading, markAsCompleted } = useOnboarding(user?.uid || null);

    // Loading
    if (isLoading) {
        return (
            <div className="loading-screen">
                <i className="fa-solid fa-circle-notch fa-spin text-4xl"></i>
            </div>
        );
    }

    // Mostrar onboarding se necessário
    if (user && needsOnboarding) {
        return (
            <OnboardingFlow
                userId={user.uid}
                onComplete={(data) => {
                    console.log('✅ Onboarding completo:', data);
                    markAsCompleted(data);
                    // Aqui você pode redirecionar ou atualizar estado
                }}
            />
        );
    }

    // App normal
    return (
        <div className="app">
            <h1>Bem-vindo ao DivineVerse!</h1>
            {onboardingData && (
                <p>Idioma: {onboardingData.language}</p>
            )}
        </div>
    );
}

export default App;
```

### **Opção 2: Verificação Manual**

```typescript
import { OnboardingService } from './services/onboardingService';

// Verificar se precisa de onboarding
const needsOnboarding = await OnboardingService.hasCompletedOnboarding(userId);

if (needsOnboarding) {
    // Mostrar OnboardingFlow
}

// Buscar dados do onboarding
const data = await OnboardingService.getOnboardingData(userId);
console.log('Dados do usuário:', data);
```

---

## 🎨 Fluxo Visual

### **Step 1: Idioma** 🌍
```
┌─────────────────────────┐
│    🌍                   │
│  Choose your language   │
│                         │
│  🇧🇷 Português          │
│  🇺🇸 English            │
│  🇪🇸 Español            │
└─────────────────────────┘
```

### **Step 2: Idade** 🎂
```
┌─────────────────────────┐
│    🎂                   │
│  Qual é a sua idade?    │
│                         │
│        25               │
│  ──────●────────        │
│  13           100       │
│                         │
│  [ Continuar ]          │
└─────────────────────────┘
```

### **Step 3: Interesses** ✨
```
┌─────────────────────────┐
│    ✨                   │
│  O que você busca?      │
│                         │
│  [📚 Estudos] [🙏 Oração]│
│  [🧘 Meditação] [👥 Com.]│
│  [✨ Devocional] [📖 Hist]│
│                         │
│  [ Continuar (3) ]      │
└─────────────────────────┘
```

### **Step 4: Religião** ⛪
```
┌─────────────────────────┐
│    ⛪                   │
│  Qual é a sua religião? │
│                         │
│  Católica         →     │
│  Evangélica       →     │
│  Protestante      →     │
│  Outra            →     │
└─────────────────────────┘
```

### **Step 5: Features Tour** 📱
```
┌─────────────────────────┐
│  Conheça o DivineVerse  │
│                         │
│        📖               │
│  Histórias Bíblicas     │
│  Interativas            │
│                         │
│  Explore mais de 100... │
│                         │
│  ● ○ ○ ○ ○ ○           │
│  [ Próximo ]            │
└─────────────────────────┘
```

### **Step 6: Paywall** 💎
```
┌─────────────────────────┐
│  Welcome Premium        │
│  (Paywall automático)   │
└─────────────────────────┘
```

---

## 🔧 Configuração Firebase

### **Regras de Segurança**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Onboarding - apenas o próprio usuário
    match /user_onboarding/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 📊 Análise de Dados

### **Buscar Dados de Onboarding**

```typescript
import { OnboardingService } from './services/onboardingService';

// Buscar dados de um usuário
const data = await OnboardingService.getOnboardingData(userId);

console.log('Idioma:', data.language);
console.log('Idade:', data.age);
console.log('Faixa etária:', data.ageRange);
console.log('Interesses:', data.interests);
console.log('Religião:', data.religion);
```

### **Atualizar Dados**

```typescript
// Atualizar parcialmente
await OnboardingService.updateOnboardingData(userId, {
    interests: ['estudos', 'oracao', 'audio']
});
```

---

## 🎯 Personalização Baseada em Dados

### **Exemplo: Conteúdo Personalizado**

```typescript
const { onboardingData } = useOnboarding(user.uid);

// Filtrar conteúdo por interesses
const recommendedContent = content.filter(item =>
    onboardingData.interests.some(interest =>
        item.tags.includes(interest)
    )
);

// Ajustar idioma
const currentLanguage = onboardingData.language;

// Filtrar por religião
const religiousContent = content.filter(item =>
    item.religion === onboardingData.religion
);
```

---

## 🎨 Customizar Onboarding

### **Adicionar Novo Interesse**

Edite `config/onboardingConfig.ts`:

```typescript
export const ONBOARDING_INTERESTS: OnboardingInterest[] = [
    // ... interesses existentes
    {
        id: 'jejum',
        icon: '🍃',
        label: {
            'pt-BR': 'Jejum e Oração',
            'en': 'Fasting and Prayer',
            'es': 'Ayuno y Oración'
        }
    }
];
```

### **Adicionar Nova Religião**

```typescript
export const ONBOARDING_RELIGIONS: OnboardingReligion[] = [
    // ... religiões existentes
    {
        id: 'metodista',
        label: {
            'pt-BR': 'Metodista',
            'en': 'Methodist',
            'es': 'Metodista'
        }
    }
];
```

### **Adicionar Nova Feature no Tour**

```typescript
export const APP_FEATURES: AppFeature[] = [
    // ... features existentes
    {
        id: 'prayer_journal',
        icon: '📔',
        title: {
            'pt-BR': 'Diário de Oração',
            'en': 'Prayer Journal',
            'es': 'Diario de Oración'
        },
        description: {
            'pt-BR': 'Registre suas orações e acompanhe respostas',
            'en': 'Record your prayers and track answers',
            'es': 'Registra tus oraciones y rastrea respuestas'
        }
    }
];
```

---

## 🧪 Testar Onboarding

### **Forçar Onboarding para Usuário Existente**

```typescript
// Deletar dados de onboarding (apenas para teste!)
import { db } from './services/firebase';
import { doc, deleteDoc } from 'firebase/firestore';

await deleteDoc(doc(db, 'user_onboarding', userId));

// Recarregar página - onboarding aparecerá novamente
window.location.reload();
```

### **Testar Componente Isolado**

```typescript
import OnboardingFlow from './components/OnboardingFlow';

function TestPage() {
    return (
        <OnboardingFlow
            userId="test_user_123"
            onComplete={(data) => {
                console.log('Dados coletados:', data);
            }}
        />
    );
}
```

---

## 📱 Responsividade

O onboarding é **totalmente responsivo**:

- ✅ Mobile (320px+)
- ✅ Tablet (768px+)
- ✅ Desktop (1024px+)

Todos os steps se adaptam automaticamente ao tamanho da tela.

---

## 🎯 Melhores Práticas

### ✅ **DO**

- Mostre onboarding apenas no primeiro login
- Salve dados no Firebase imediatamente
- Use os dados para personalizar experiência
- Permita pular steps opcionais (se aplicável)
- Teste em diferentes dispositivos

### ❌ **DON'T**

- Não force onboarding em todo login
- Não peça informações desnecessárias
- Não torne steps muito longos
- Não esqueça de salvar dados
- Não ignore preferências do usuário

---

## 📚 Estrutura de Arquivos

```
divineVerseWeb/
├── components/
│   └── OnboardingFlow.tsx          # Componente principal
├── config/
│   └── onboardingConfig.ts         # Configurações
├── hooks/
│   └── useOnboarding.ts            # Hook customizado
├── services/
│   └── onboardingService.ts        # Lógica Firebase
└── types/
    └── onboarding.ts               # TypeScript types
```

---

## ✅ Checklist de Implementação

- [ ] Adicionar regras de segurança no Firebase
- [ ] Integrar OnboardingFlow no App.tsx
- [ ] Testar fluxo completo
- [ ] Verificar dados salvos no Firestore
- [ ] Personalizar conteúdo baseado em dados
- [ ] Testar em diferentes dispositivos
- [ ] Ajustar textos e traduções se necessário

---

**Sistema de onboarding pronto para uso! 🎉**

O usuário terá uma experiência completa e personalizada desde o primeiro login!
