# 💻 Snippets de Código - Copy & Paste

## 🎯 Uso Rápido

Este arquivo contém trechos de código prontos para copiar e colar durante a implementação.

---

## 1️⃣ Remover Paywall do Onboarding

### OnboardingFlow.tsx - Linha 32

**❌ REMOVER:**
```typescript
const steps: OnboardingStep[] = ['language', 'age', 'interests', 'religion', 'features', 'paywall'];
```

**✅ SUBSTITUIR POR:**
```typescript
const steps: OnboardingStep[] = ['language', 'age', 'interests', 'religion', 'features'];
```

### OnboardingFlow.tsx - Linhas 80-92

**❌ DELETAR TODO ESTE BLOCO:**
```typescript
case 'paywall':
    return (
        <Paywall
            lang={data.language as Language}
            onDismiss={handleComplete}
            onPurchaseSuccess={handleComplete}
            variantContent={{
                title: data.language === 'pt-BR' ? "Oferta de Boas-vindas" : (data.language === 'es' ? "Oferta de Bienvenida" : "Welcome Offer"),
                subtitle: data.language === 'pt-BR' ? "Comece seu teste de 7 dias grátis com acesso total." : (data.language === 'es' ? "Comienza tu prueba de 7 días gratis con acceso total." : "Start your 7-day free trial with full access."),
                cta: ""
            }}
        />
    );
```

### OnboardingFlow.tsx - Linhas 98-101

**❌ DELETAR:**
```typescript
if (currentStep === 'paywall') {
    return <div className="fixed inset-0 z-[200] bg-[#061a14]">{renderContent()}</div>;
}
```

---

## 2️⃣ Inicializar Plano FREE Automaticamente

### OnboardingFlow.tsx - handleComplete (linha ~40)

**✅ ADICIONAR dentro do setDoc:**
```typescript
subscription: {
    tier: 'free',
    startedAt: serverTimestamp(),
    limits: {
        tier: 'free',
        studyPlans: {
            max: 1,
            current: 0
        },
        chatMessages: {
            dailyMax: 5,
            usedToday: 0,
            lastResetDate: new Date().toISOString().split('T')[0]
        },
        features: {
            aiGeneration: false,
            audioNarration: false,
            exportPDF: false,
            privatePrayers: false,
            unlimitedPlans: false
        }
    }
}
```

**Código completo do handleComplete:**
```typescript
const handleComplete = async () => {
    try {
        const userRef = doc(db, 'users', userId);
        
        await setDoc(userRef, {
            onboarding: {
                ...data,
                completedAt: serverTimestamp(),
                isCompleted: true
            },
            prefs: {
                language: data.language,
            },
            subscription: {
                tier: 'free',
                startedAt: serverTimestamp(),
                limits: {
                    tier: 'free',
                    studyPlans: {
                        max: 1,
                        current: 0
                    },
                    chatMessages: {
                        dailyMax: 5,
                        usedToday: 0,
                        lastResetDate: new Date().toISOString().split('T')[0]
                    },
                    features: {
                        aiGeneration: false,
                        audioNarration: false,
                        exportPDF: false,
                        privatePrayers: false,
                        unlimitedPlans: false
                    }
                }
            }
        }, { merge: true });

        console.log('✅ Onboarding completo - Usuário iniciado com plano FREE');
        onComplete(data as UserOnboardingData);
    } catch (error) {
        console.error("Erro ao salvar onboarding:", error);
        onComplete(data as UserOnboardingData);
    }
};
```

---

## 3️⃣ Integrar Limites no App.tsx

### App.tsx - Imports (topo do arquivo)

**✅ ADICIONAR:**
```typescript
import { LimitsService, LimitCheckResult } from './services/subscriptionLimits';
import SoftPaywall from './components/SoftPaywall';
```

### App.tsx - Estados (após linha 115)

**✅ ADICIONAR:**
```typescript
const [showSoftPaywall, setShowSoftPaywall] = useState(false);
const [softPaywallType, setSoftPaywallType] = useState<'chat_warning' | 'chat_limit' | 'feature_locked'>('chat_warning');
const [chatMessagesRemaining, setChatMessagesRemaining] = useState(5);
```

### App.tsx - handleGenerate (substituir função completa)

**✅ SUBSTITUIR:**
```typescript
const handleGenerate = async (customPrefs?: UserPreferences) => {
    if (!user) return;

    // Verificar limite de planos
    const limitCheck = await LimitsService.checkStudyPlanLimit(user.uid);
    
    if (!limitCheck.allowed) {
        console.log('🚫 Limite de planos atingido - Mostrando paywall');
        setShowPaywall(true);
        setCurrentVariant({
            title: t.paywall.studyPlansLimit?.title || 'Multiplique sua jornada espiritual',
            subtitle: t.paywall.studyPlansLimit?.subtitle || 'Crie planos ilimitados para diferentes áreas da vida.',
            cta: t.paywall.studyPlansLimit?.cta || 'Desbloquear Planos Ilimitados'
        });
        return;
    }

    const targetPrefs = customPrefs || prefs;
    setIsGenerating(true);
    setError(null);
    
    try {
        const newPlan = await generateStudyPlan(targetPrefs);
        const updatedPlans = [...plans, newPlan];
        setPlans(updatedPlans);
        setActivePlanId(newPlan.id);
        setCurrentView('study');

        // Incrementar contador de planos
        await LimitsService.incrementStudyPlans(user.uid);

        setShowJourneyModal(true);

        saveUserData({
            plans: updatedPlans,
            activePlanId: newPlan.id,
            prefs: targetPrefs
        });
    } catch (e) {
        setError(t.errorGen);
    } finally {
        setIsGenerating(false);
    }
};
```

### App.tsx - Funções Helper (adicionar antes do return)

**✅ ADICIONAR:**
```typescript
const handleShowSoftPaywall = (type: 'chat_warning' | 'chat_limit' | 'feature_locked', remaining?: number) => {
    setSoftPaywallType(type);
    if (remaining !== undefined) {
        setChatMessagesRemaining(remaining);
    }
    setShowSoftPaywall(true);
};

const handleShowPaywall = (trigger: 'chat_limit' | 'study_plans_limit') => {
    setShowPaywall(true);
    
    if (trigger === 'chat_limit') {
        setCurrentVariant({
            title: t.paywall.chatLimit?.title || 'Converse sem limites',
            subtitle: t.paywall.chatLimit?.subtitle || 'Desbloqueie conversas ilimitadas',
            cta: t.paywall.chatLimit?.cta || 'Ativar Chat Ilimitado'
        });
    } else if (trigger === 'study_plans_limit') {
        setCurrentVariant({
            title: t.paywall.studyPlansLimit?.title || 'Multiplique sua jornada',
            subtitle: t.paywall.studyPlansLimit?.subtitle || 'Crie planos ilimitados',
            cta: t.paywall.studyPlansLimit?.cta || 'Desbloquear'
        });
    }
};
```

### App.tsx - JSX do Soft Paywall (adicionar antes do Paywall modal, linha ~777)

**✅ ADICIONAR:**
```typescript
{/* Soft Paywall (Avisos contextuais) */}
{showSoftPaywall && (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] w-full max-w-md px-4 animate-in slide-in-from-bottom-4 fade-in duration-300">
        <SoftPaywall
            type={softPaywallType}
            remaining={chatMessagesRemaining}
            onUpgrade={() => {
                setShowSoftPaywall(false);
                setShowPaywall(true);
            }}
            onDismiss={() => setShowSoftPaywall(false)}
            lang={prefs.language}
        />
    </div>
)}
```

---

## 4️⃣ Adicionar Limites no Chat

### BibleChat.tsx - Imports

**✅ ADICIONAR:**
```typescript
import { LimitsService } from '../services/subscriptionLimits';
import { auth } from '../services/firebase';
```

### BibleChat.tsx - Interface Props

**✅ ADICIONAR ao BibleChatProps:**
```typescript
interface BibleChatProps {
    lang: Language;
    onBack: () => void;
    conversations: Conversation[];
    activeId: string | null;
    onSelectConversation: (id: string) => void;
    onNewConversation: () => void;
    onUpdateConversation: (id: string, messages: Message[]) => void;
    // ✅ ADICIONAR:
    onShowPaywall?: (trigger: 'chat_limit') => void;
    onShowSoftPaywall?: (type: 'chat_warning', remaining: number) => void;
}
```

### BibleChat.tsx - handleSendMessage (adicionar no início da função)

**✅ ADICIONAR no início do handleSendMessage:**
```typescript
const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // ✅ ADICIONAR: Verificar limite de mensagens
    const user = auth.currentUser;
    if (user) {
        const limitCheck = await LimitsService.checkChatMessageLimit(user.uid);
        
        if (!limitCheck.allowed) {
            // Mostrar paywall de chat
            onShowPaywall?.('chat_limit');
            return;
        }

        // Mostrar soft paywall se restam poucas mensagens
        if (limitCheck.remaining && limitCheck.remaining <= 2) {
            onShowSoftPaywall?.('chat_warning', limitCheck.remaining);
        }

        // Incrementar contador
        await LimitsService.incrementChatMessages(user.uid);
    }

    // Continuar com código existente...
    const userMessage: Message = {
        role: 'user',
        text: text.trim(),
        timestamp: Date.now()
    };
    // ... resto do código
};
```

### App.tsx - Passar props para BibleChat

**✅ ATUALIZAR o case 'chat':**
```typescript
case 'chat':
    return <BibleChat
        lang={prefs.language}
        onBack={() => setCurrentView('dashboard')}
        conversations={conversations}
        activeId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onUpdateConversation={handleUpdateConversation}
        onShowPaywall={handleShowPaywall}
        onShowSoftPaywall={handleShowSoftPaywall}
    />;
```

---

## 5️⃣ Adicionar Traduções

### constants.ts - Adicionar em CADA idioma (PT_BR, EN, ES)

**✅ ADICIONAR dentro de `paywall:`:**

```typescript
paywall: {
    // ... traduções existentes ...
    
    // ✅ ADICIONAR:
    studyPlansLimit: {
        title: "Multiplique sua jornada espiritual",
        subtitle: "Crie planos ilimitados para diferentes áreas da vida. Alterne entre estudos sem perder progresso.",
        cta: "Desbloquear Planos Ilimitados",
        features: [
            "Planos de estudo ilimitados",
            "Alterne entre múltiplos focos",
            "Histórico completo preservado",
            "Sincronização em todos dispositivos"
        ]
    },
    chatLimit: {
        title: "Converse sem limites",
        subtitle: "Você usou suas 5 mensagens grátis hoje. Desbloqueie conversas ilimitadas com seu mentor espiritual.",
        cta: "Ativar Chat Ilimitado",
        softWarning: "Última mensagem grátis hoje",
        resetInfo: "Mensagens grátis recarregam amanhã"
    },
    aiGeneration: {
        title: "Estudos feitos sob medida para você",
        subtitle: "IA cria planos personalizados baseados em suas necessidades únicas.",
        cta: "Começar Teste Grátis",
        features: [
            "Planos gerados por IA",
            "Personalização total",
            "Adaptação ao seu ritmo",
            "Conteúdo sempre relevante"
        ]
    }
}
```

**Para EN (English):**
```typescript
studyPlansLimit: {
    title: "Multiply your spiritual journey",
    subtitle: "Create unlimited plans for different life areas. Switch between studies without losing progress.",
    cta: "Unlock Unlimited Plans",
    features: [
        "Unlimited study plans",
        "Switch between multiple focuses",
        "Complete history preserved",
        "Sync across all devices"
    ]
},
chatLimit: {
    title: "Chat without limits",
    subtitle: "You've used your 5 free messages today. Unlock unlimited conversations with your spiritual mentor.",
    cta: "Activate Unlimited Chat",
    softWarning: "Last free message today",
    resetInfo: "Free messages reset tomorrow"
},
aiGeneration: {
    title: "Studies tailored for you",
    subtitle: "AI creates personalized plans based on your unique needs.",
    cta: "Start Free Trial",
    features: [
        "AI-generated plans",
        "Total personalization",
        "Adapts to your pace",
        "Always relevant content"
    ]
}
```

**Para ES (Español):**
```typescript
studyPlansLimit: {
    title: "Multiplica tu jornada espiritual",
    subtitle: "Crea planes ilimitados para diferentes áreas de la vida. Alterna entre estudios sin perder progreso.",
    cta: "Desbloquear Planes Ilimitados",
    features: [
        "Planes de estudio ilimitados",
        "Alterna entre múltiples enfoques",
        "Historial completo preservado",
        "Sincronización en todos los dispositivos"
    ]
},
chatLimit: {
    title: "Conversa sin límites",
    subtitle: "Usaste tus 5 mensajes gratis hoy. Desbloquea conversaciones ilimitadas con tu mentor espiritual.",
    cta: "Activar Chat Ilimitado",
    softWarning: "Último mensaje gratis hoy",
    resetInfo: "Los mensajes gratis se recargan mañana"
},
aiGeneration: {
    title: "Estudios hechos a tu medida",
    subtitle: "La IA crea planes personalizados basados en tus necesidades únicas.",
    cta: "Comenzar Prueba Gratis",
    features: [
        "Planes generados por IA",
        "Personalización total",
        "Se adapta a tu ritmo",
        "Contenido siempre relevante"
    ]
}
```

---

## 6️⃣ Adicionar UsageMeter no Dashboard

### Dashboard.tsx - Import

**✅ ADICIONAR:**
```typescript
import UsageMeter from './UsageMeter';
import { LimitsService } from '../services/subscriptionLimits';
```

### Dashboard.tsx - Estado para estatísticas

**✅ ADICIONAR:**
```typescript
const [usageStats, setUsageStats] = useState({
    studyPlansUsed: 0,
    studyPlansMax: 1,
    chatMessagesUsed: 0,
    chatMessagesMax: 5,
    tier: 'free' as 'free' | 'premium'
});
```

### Dashboard.tsx - useEffect para carregar stats

**✅ ADICIONAR:**
```typescript
useEffect(() => {
    const loadUsageStats = async () => {
        if (user) {
            const stats = await LimitsService.getUsageStats(user.uid);
            setUsageStats(stats);
        }
    };
    loadUsageStats();
}, [user, plans]);
```

### Dashboard.tsx - JSX (adicionar seção de uso)

**✅ ADICIONAR no JSX:**
```typescript
{/* Usage Meters */}
<div className="space-y-3 mb-6">
    <UsageMeter
        current={usageStats.studyPlansUsed}
        max={usageStats.studyPlansMax}
        label={lang === 'pt-BR' ? 'Planos de Estudo' : lang === 'es' ? 'Planes de Estudio' : 'Study Plans'}
        type="plans"
        onUpgrade={() => onShowPaywall?.()}
        lang={lang}
    />
    
    <UsageMeter
        current={usageStats.chatMessagesUsed}
        max={usageStats.chatMessagesMax}
        label={lang === 'pt-BR' ? 'Mensagens IA Hoje' : lang === 'es' ? 'Mensajes IA Hoy' : 'AI Messages Today'}
        type="chat"
        onUpgrade={() => onShowPaywall?.()}
        lang={lang}
    />
</div>
```

### Dashboard.tsx - Adicionar prop onShowPaywall

**✅ ADICIONAR à interface DashboardProps:**
```typescript
interface DashboardProps {
    // ... props existentes
    onShowPaywall?: () => void; // ✅ ADICIONAR
}
```

### App.tsx - Passar prop para Dashboard

**✅ ATUALIZAR:**
```typescript
<Dashboard
    activePlan={activePlan}
    plans={plans}
    lang={prefs.language}
    activityDates={activityDates}
    readChapters={readChapters}
    onViewChange={handleNavigationRequest}
    onQuickStart={handleQuickStart}
    onSelectPlan={handleSetActivePlan}
    onShowJourney={() => setShowJourneyModal(true)}
    onShowPaywall={() => setShowPaywall(true)} // ✅ ADICIONAR
/>
```

---

## 7️⃣ Firebase Analytics Events

### Adicionar em pontos-chave do código

**✅ COPIAR E COLAR onde indicado:**

```typescript
import { logEvent } from 'firebase/analytics';
import { analytics } from './services/firebase';

// Ao completar onboarding (OnboardingFlow.tsx)
logEvent(analytics, 'onboarding_completed', {
    method: 'google',
    tier: 'free',
    language: data.language
});

// Ao mostrar paywall (App.tsx - handleShowPaywall)
logEvent(analytics, 'paywall_shown', {
    trigger: trigger,
    user_tier: 'free'
});

// Ao clicar em upgrade no paywall (Paywall.tsx - handlePurchase)
logEvent(analytics, 'paywall_upgrade_clicked', {
    plan_id: selectedPlanId
});

// Ao fechar paywall (App.tsx - handleClosePaywall)
logEvent(analytics, 'paywall_dismissed', {
    trigger: currentVariant?.trigger || 'unknown'
});

// Ao completar primeiro estudo (DailyStudyCard.tsx)
logEvent(analytics, 'first_study_completed', {
    time_to_activation: Date.now() - userCreationTime
});

// Ao converter (Paywall.tsx - onPurchaseSuccess)
logEvent(analytics, 'subscription_started', {
    plan: selectedPlan.id,
    price: selectedPlan.price
});
```

---

## ✅ Checklist de Implementação

Copie este checklist e marque conforme implementa:

```markdown
- [ ] 1. Remover paywall do onboarding (OnboardingFlow.tsx)
- [ ] 2. Inicializar plano FREE automaticamente (OnboardingFlow.tsx)
- [ ] 3. Importar LimitsService no App.tsx
- [ ] 4. Adicionar estados para soft paywall (App.tsx)
- [ ] 5. Atualizar handleGenerate com verificação de limites (App.tsx)
- [ ] 6. Adicionar funções helper (App.tsx)
- [ ] 7. Adicionar JSX do soft paywall (App.tsx)
- [ ] 8. Adicionar verificação de limites no chat (BibleChat.tsx)
- [ ] 9. Passar props para BibleChat (App.tsx)
- [ ] 10. Adicionar traduções PT_BR (constants.ts)
- [ ] 11. Adicionar traduções EN (constants.ts)
- [ ] 12. Adicionar traduções ES (constants.ts)
- [ ] 13. Adicionar UsageMeter no Dashboard (Dashboard.tsx)
- [ ] 14. Adicionar eventos Firebase Analytics
- [ ] 15. Testar fluxo completo
- [ ] 16. Deploy
```

---

**Dica:** Use Ctrl+F para encontrar rapidamente os trechos de código nos arquivos!
