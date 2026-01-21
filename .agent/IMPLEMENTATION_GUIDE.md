# 🛠️ Guia de Implementação - Novo Fluxo de Paywall

## 📋 Checklist de Implementação

### ✅ Fase 1: Remover Paywall do Onboarding (30 min)

#### 1.1 Atualizar OnboardingFlow.tsx

**Arquivo:** `components/OnboardingFlow.tsx`

**Mudanças:**

```typescript
// LINHA 32: Remover 'paywall' do array de steps
const nextStep = () => {
    const steps: OnboardingStep[] = [
        'language', 
        'age', 
        'interests', 
        'religion', 
        'features'
        // ❌ REMOVER: 'paywall'
    ];
    // ...
};

// LINHAS 80-92: Remover case 'paywall'
// ❌ DELETAR TODO ESTE BLOCO:
/*
case 'paywall':
    return (
        <Paywall
            lang={data.language as Language}
            onDismiss={handleComplete}
            onPurchaseSuccess={handleComplete}
            variantContent={{...}}
        />
    );
*/

// LINHAS 98-101: Remover condição especial para paywall
// ❌ DELETAR:
/*
if (currentStep === 'paywall') {
    return <div className="fixed inset-0 z-[200] bg-[#061a14]">{renderContent()}</div>;
}
*/

// LINHAS 122-126: Atualizar progress dots
<div className="relative z-10 pb-8 flex gap-2 justify-center opacity-30">
    {['language', 'age', 'interests', 'religion', 'features'].map((s, i) => (
        // ✅ 'paywall' já removido do array
        <div key={i} className={`w-1.5 h-1.5 rounded-full ${s === currentStep ? 'bg-white' : 'bg-white/30'}`}></div>
    ))}
</div>
```

#### 1.2 Inicializar Plano FREE Automaticamente

**Arquivo:** `components/OnboardingFlow.tsx`

**Adicionar no handleComplete (linha 40):**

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
            // ✅ ADICIONAR: Inicializar plano FREE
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

### ✅ Fase 2: Integrar Sistema de Limites (1 hora)

#### 2.1 Importar LimitsService no App.tsx

**Arquivo:** `App.tsx`

**Adicionar no topo:**

```typescript
import { LimitsService, LimitCheckResult } from './services/subscriptionLimits';
```

#### 2.2 Adicionar Estados para Soft Paywall

**Arquivo:** `App.tsx` (após linha 115)

```typescript
const [showSoftPaywall, setShowSoftPaywall] = useState(false);
const [softPaywallType, setSoftPaywallType] = useState<'chat_warning' | 'chat_limit' | 'feature_locked'>('chat_warning');
const [chatMessagesRemaining, setChatMessagesRemaining] = useState(5);
```

#### 2.3 Verificar Limites ao Criar Plano

**Arquivo:** `App.tsx` (substituir handleGenerate, linha 360)

```typescript
const handleGenerate = async (customPrefs?: UserPreferences) => {
    if (!user) return;

    // ✅ ADICIONAR: Verificar limite de planos
    const limitCheck = await LimitsService.checkStudyPlanLimit(user.uid);
    
    if (!limitCheck.allowed) {
        console.log('🚫 Limite de planos atingido - Mostrando paywall');
        setShowPaywall(true);
        setCurrentVariant({
            title: t.paywall.studyPlansLimit?.title || 'Multiplique sua jornada espiritual',
            subtitle: t.paywall.studyPlansLimit?.subtitle || 'Crie planos ilimitados',
            cta: t.paywall.studyPlansLimit?.cta || 'Desbloquear'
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

        // ✅ ADICIONAR: Incrementar contador de planos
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

#### 2.4 Verificar Limites no Chat

**Arquivo:** `components/BibleChat.tsx`

**Adicionar verificação antes de enviar mensagem:**

```typescript
import { LimitsService } from '../services/subscriptionLimits';

// No handleSendMessage:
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

    // Continuar com envio normal
    const userMessage: Message = {
        role: 'user',
        text: text.trim(),
        timestamp: Date.now()
    };
    // ...
};
```

**Atualizar interface BibleChatProps:**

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

---

### ✅ Fase 3: Adicionar Traduções (30 min)

**Arquivo:** `constants.ts`

**Adicionar em cada idioma (PT_BR, EN, ES):**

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

---

### ✅ Fase 4: Integrar Soft Paywall no App (45 min)

**Arquivo:** `App.tsx`

**Importar componente:**

```typescript
import SoftPaywall from './components/SoftPaywall';
```

**Adicionar no JSX (antes do Paywall modal, linha ~777):**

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

**Criar funções helper:**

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
    // Configurar conteúdo do paywall baseado no trigger
    if (trigger === 'chat_limit') {
        setCurrentVariant({
            title: t.paywall.chatLimit.title,
            subtitle: t.paywall.chatLimit.subtitle,
            cta: t.paywall.chatLimit.cta
        });
    }
};
```

**Passar props para BibleChat:**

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
        // ✅ ADICIONAR:
        onShowPaywall={handleShowPaywall}
        onShowSoftPaywall={handleShowSoftPaywall}
    />;
```

---

### ✅ Fase 5: Adicionar Indicadores de Uso (30 min)

**Criar componente UsageMeter:**

**Novo arquivo:** `components/UsageMeter.tsx`

```typescript
import React from 'react';
import { Language } from '../types';

interface UsageMeterProps {
    current: number;
    max: number;
    label: string;
    type: 'chat' | 'plans';
    onUpgrade?: () => void;
    lang: Language;
}

const UsageMeter: React.FC<UsageMeterProps> = ({
    current,
    max,
    label,
    type,
    onUpgrade,
    lang
}) => {
    const percentage = (current / max) * 100;
    const isNearLimit = percentage >= 80;
    const isAtLimit = current >= max;

    return (
        <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-4 border border-emerald-100">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-900 uppercase tracking-wide">
                    {label}
                </span>
                <span className={`text-xs font-black ${isAtLimit ? 'text-red-600' : isNearLimit ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {current}/{max}
                </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-emerald-100 rounded-full h-2 overflow-hidden mb-2">
                <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                        isAtLimit ? 'bg-red-500' : 
                        isNearLimit ? 'bg-amber-500' : 
                        'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                />
            </div>

            {/* Upgrade CTA */}
            {isNearLimit && onUpgrade && (
                <button
                    onClick={onUpgrade}
                    className="w-full mt-2 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[10px] font-black uppercase tracking-wider rounded-lg hover:from-amber-600 hover:to-orange-700 transition-all shadow-sm active:scale-95"
                >
                    {lang === 'pt-BR' ? '⚡ Upgrade para Ilimitado' : 
                     lang === 'es' ? '⚡ Actualizar a Ilimitado' : 
                     '⚡ Upgrade to Unlimited'}
                </button>
            )}
        </div>
    );
};

export default UsageMeter;
```

**Usar no Dashboard:**

```typescript
import UsageMeter from './UsageMeter';

// No Dashboard, adicionar seção de uso:
<div className="space-y-3">
    <UsageMeter
        current={usageStats.studyPlansUsed}
        max={usageStats.studyPlansMax}
        label={t.dashboard.studyPlansUsage || "Planos de Estudo"}
        type="plans"
        onUpgrade={() => setShowPaywall(true)}
        lang={lang}
    />
    
    <UsageMeter
        current={usageStats.chatMessagesUsed}
        max={usageStats.chatMessagesMax}
        label={t.dashboard.chatUsage || "Mensagens IA Hoje"}
        type="chat"
        onUpgrade={() => setShowPaywall(true)}
        lang={lang}
    />
</div>
```

---

### ✅ Fase 6: Testar Fluxo Completo (1 hora)

#### Checklist de Testes:

- [ ] **Cadastro sem paywall**
  - Criar nova conta
  - Completar onboarding
  - Verificar se vai direto para Dashboard
  - Confirmar que não viu paywall

- [ ] **Plano FREE criado automaticamente**
  - Verificar no Firestore: `users/{uid}/subscription/tier` = "free"
  - Verificar limites iniciais corretos

- [ ] **Limite de planos de estudo**
  - Criar 1º plano → Deve funcionar
  - Tentar criar 2º plano → Deve mostrar paywall

- [ ] **Limite de chat**
  - Enviar 5 mensagens → Deve funcionar
  - Na 4ª mensagem → Deve mostrar soft paywall
  - Na 6ª mensagem → Deve bloquear e mostrar paywall

- [ ] **Reset diário de chat**
  - Mudar data no Firestore manualmente
  - Verificar se contador reseta

- [ ] **Upgrade para Premium**
  - Completar pagamento
  - Verificar se limites mudam para ilimitado
  - Testar features desbloqueadas

---

### ✅ Fase 7: Analytics (30 min)

**Adicionar eventos Firebase Analytics:**

```typescript
import { logEvent } from 'firebase/analytics';
import { analytics } from './services/firebase';

// Ao completar onboarding
logEvent(analytics, 'onboarding_completed', {
    method: 'google',
    tier: 'free',
    language: data.language
});

// Ao mostrar paywall
logEvent(analytics, 'paywall_shown', {
    trigger: 'study_plans_limit',
    user_tier: 'free',
    days_since_signup: daysSinceSignup
});

// Ao clicar em upgrade
logEvent(analytics, 'paywall_upgrade_clicked', {
    trigger: 'study_plans_limit'
});

// Ao fechar paywall
logEvent(analytics, 'paywall_dismissed', {
    trigger: 'study_plans_limit'
});

// Ao converter
logEvent(analytics, 'subscription_started', {
    plan: 'monthly',
    trigger: 'study_plans_limit',
    days_since_signup: daysSinceSignup
});
```

---

## 🚀 Deploy

### Antes de fazer deploy:

1. **Testar em ambiente local**
   ```bash
   npm run dev
   ```

2. **Verificar Firestore Rules**
   ```javascript
   // Permitir leitura/escrita de subscription
   match /users/{userId} {
       allow read, write: if request.auth.uid == userId;
   }
   ```

3. **Build de produção**
   ```bash
   npm run build
   ```

4. **Deploy**
   ```bash
   firebase deploy
   ```

---

## 📊 Monitoramento Pós-Deploy

### Primeiras 24 horas:

- [ ] Monitorar Firebase Console → Analytics
- [ ] Verificar taxa de conclusão de onboarding
- [ ] Acompanhar eventos de paywall
- [ ] Checar erros no Firestore

### Primeira semana:

- [ ] Analisar conversão free→paid
- [ ] Coletar feedback de usuários
- [ ] Ajustar limites se necessário
- [ ] Otimizar mensagens de paywall

---

## 🆘 Troubleshooting

### Problema: Paywall ainda aparece no onboarding
**Solução:** Verificar se removeu 'paywall' do array de steps (linha 32)

### Problema: Limites não estão sendo respeitados
**Solução:** Verificar se LimitsService.checkLimit está sendo chamado ANTES da ação

### Problema: Contador de mensagens não reseta
**Solução:** Verificar lógica de reset diário em getUserLimits()

### Problema: Usuário não consegue criar plano mesmo sendo Premium
**Solução:** Verificar se subscription.tier === 'premium' no Firestore

---

## ✅ Conclusão

Após implementar todas as fases, você terá:

✅ Cadastro sem fricção  
✅ Plano FREE funcional  
✅ Paywalls contextuais  
✅ Soft paywalls para avisos  
✅ Indicadores de uso  
✅ Analytics configurado  
✅ Sistema escalável de limites  

**Próximo passo:** Monitorar métricas e iterar! 🚀
