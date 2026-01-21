# 📚 Índice Master - Reestruturação de Paywall DivineVerse

## 🎯 Visão Geral

Este projeto contém uma **análise completa de UX/Growth** e **implementação técnica** para transformar o fluxo de paywall do DivineVerse de um modelo de alta fricção para um modelo freemium otimizado para conversão.

**Objetivo:** Aumentar conversão free→paid de **2% para 8%** (+300%) e MRR em **+655%**.

---

## 📖 Documentação

### 1. **README_EXECUTIVE.md** 📊
**Para:** CEOs, Product Managers, Stakeholders  
**Conteúdo:**
- Resumo executivo do problema e solução
- Comparação de fluxos (antes vs depois)
- Projeção de impacto financeiro
- Roadmap de implementação
- Métricas de sucesso

👉 **Leia primeiro se você quer:** Entender o impacto no negócio

---

### 2. **PAYWALL_STRATEGY.md** 🎨
**Para:** UX Designers, Growth Hackers, Product Owners  
**Conteúdo:**
- Diagnóstico detalhado do problema atual
- Modelo de planos FREE vs PREMIUM
- Novo fluxo de cadastro e ativação
- Mensagens de paywall orientadas a valor
- Componentes de UX para conversão
- Princípios de Growth aplicados
- Referências de SaaS de sucesso

👉 **Leia primeiro se você quer:** Entender a estratégia de UX e Growth

---

### 3. **IMPLEMENTATION_GUIDE.md** 🛠️
**Para:** Desenvolvedores, Tech Leads  
**Conteúdo:**
- Guia passo a passo de implementação
- Checklist de tarefas por fase
- Código específico para cada mudança
- Instruções de teste
- Configuração de analytics
- Troubleshooting

👉 **Leia primeiro se você quer:** Implementar as mudanças tecnicamente

---

### 4. **CODE_SNIPPETS.md** 💻
**Para:** Desenvolvedores implementando  
**Conteúdo:**
- Trechos de código prontos para copiar/colar
- Organizados por arquivo e funcionalidade
- Inclui imports, estados, funções e JSX
- Checklist de implementação

👉 **Leia primeiro se você quer:** Código pronto para usar

---

## 🗂️ Arquivos Criados

### Serviços

#### `services/subscriptionLimits.ts` ⚙️
**Sistema de gerenciamento de limites FREE/PREMIUM**

**Principais funções:**
- `getUserLimits(userId)` - Obtém limites atuais do usuário
- `checkStudyPlanLimit(userId)` - Verifica se pode criar plano
- `checkChatMessageLimit(userId)` - Verifica se pode enviar mensagem
- `incrementStudyPlans(userId)` - Incrementa contador de planos
- `incrementChatMessages(userId)` - Incrementa contador de mensagens
- `upgradeToPremium(userId)` - Upgrade para Premium
- `downgradeToFree(userId)` - Downgrade para Free
- `isPremium(userId)` - Verifica se é Premium
- `getUsageStats(userId)` - Obtém estatísticas de uso

**Quando usar:**
- Antes de criar plano de estudo
- Antes de enviar mensagem no chat
- Antes de usar feature Premium (IA, Export, etc)
- Ao processar pagamento (upgrade)
- Ao cancelar assinatura (downgrade)

---

### Componentes

#### `components/SoftPaywall.tsx` ⚠️
**Avisos contextuais não-bloqueantes**

**Props:**
- `type` - Tipo de aviso ('chat_warning' | 'chat_limit' | 'feature_locked')
- `remaining` - Quantidade restante (ex: 2 mensagens)
- `featureName` - Nome da feature bloqueada
- `onUpgrade` - Callback ao clicar em upgrade
- `onDismiss` - Callback ao fechar
- `lang` - Idioma

**Quando usar:**
- Quando restam 1-2 mensagens no chat
- Quando usuário tenta usar feature Premium
- Como aviso prévio antes do hard paywall

**Exemplo:**
```tsx
<SoftPaywall
    type="chat_warning"
    remaining={2}
    onUpgrade={() => setShowPaywall(true)}
    onDismiss={() => setShowSoftPaywall(false)}
    lang={prefs.language}
/>
```

---

#### `components/UsageMeter.tsx` 📊
**Indicador visual de uso de recursos**

**Props:**
- `current` - Uso atual (ex: 3)
- `max` - Limite máximo (ex: 5)
- `label` - Rótulo (ex: "Mensagens IA Hoje")
- `type` - Tipo ('chat' | 'plans')
- `onUpgrade` - Callback ao clicar em upgrade
- `lang` - Idioma
- `showUpgradeButton` - Mostrar botão de upgrade (default: true)

**Quando usar:**
- No Dashboard para mostrar uso de planos
- No Dashboard para mostrar uso de chat
- Em qualquer lugar que precise mostrar progresso de limite

**Exemplo:**
```tsx
<UsageMeter
    current={3}
    max={5}
    label="Mensagens IA Hoje"
    type="chat"
    onUpgrade={() => setShowPaywall(true)}
    lang={prefs.language}
/>
```

---

## 🚀 Fluxo de Implementação Recomendado

### Fase 1: Fundação (Dia 1) ⏱️ ~2 horas
1. Criar `services/subscriptionLimits.ts` ✅ (já criado)
2. Criar `components/SoftPaywall.tsx` ✅ (já criado)
3. Criar `components/UsageMeter.tsx` ✅ (já criado)
4. Remover paywall do onboarding
5. Adicionar traduções

### Fase 2: Integração (Dia 2) ⏱️ ~3 horas
1. Integrar LimitsService no App.tsx
2. Adicionar verificação de limites em handleGenerate
3. Adicionar verificação de limites no BibleChat
4. Implementar soft paywalls

### Fase 3: UX (Dia 3) ⏱️ ~2 horas
1. Adicionar UsageMeters no Dashboard
2. Testar fluxo completo
3. Ajustar mensagens e UX

### Fase 4: Analytics & Deploy (Dia 4) ⏱️ ~2 horas
1. Adicionar eventos Firebase Analytics
2. Testar em staging
3. Deploy gradual (10% → 50% → 100%)
4. Monitorar métricas

**Total estimado:** 9 horas de desenvolvimento

---

## 📊 Estrutura de Dados Firestore

### Documento do Usuário (`users/{userId}`)

```typescript
{
    // ... campos existentes ...
    
    subscription: {
        tier: 'free' | 'premium',
        startedAt: Timestamp,
        upgradedAt?: Timestamp,
        downgradedAt?: Timestamp,
        
        limits: {
            tier: 'free' | 'premium',
            
            studyPlans: {
                max: number,      // FREE: 1, PREMIUM: 999
                current: number   // Contador atual
            },
            
            chatMessages: {
                dailyMax: number,        // FREE: 5, PREMIUM: 999
                usedToday: number,       // Contador atual
                lastResetDate: string    // YYYY-MM-DD
            },
            
            features: {
                aiGeneration: boolean,      // FREE: false, PREMIUM: true
                audioNarration: boolean,    // FREE: false, PREMIUM: true
                exportPDF: boolean,         // FREE: false, PREMIUM: true
                privatePrayers: boolean,    // FREE: false, PREMIUM: true
                unlimitedPlans: boolean     // FREE: false, PREMIUM: true
            }
        }
    }
}
```

---

## 🎯 Gatilhos de Paywall

### 1. Limite de Planos de Estudo
**Trigger:** `study_plans_limit`  
**Quando:** Usuário tenta criar 2º plano  
**Verificação:** `LimitsService.checkStudyPlanLimit(userId)`  
**Arquivo:** `App.tsx` → `handleGenerate()`

### 2. Chat IA Limitado
**Trigger:** `chat_limit`  
**Quando:** 
- 4ª mensagem → Soft paywall (aviso)
- 6ª mensagem → Hard paywall (bloqueio)

**Verificação:** `LimitsService.checkChatMessageLimit(userId)`  
**Arquivo:** `BibleChat.tsx` → `handleSendMessage()`

### 3. Geração com IA
**Trigger:** `ai_generation`  
**Quando:** Usuário tenta usar gerador de planos com IA  
**Verificação:** `LimitsService.checkFeature(userId, 'aiGeneration')`  
**Arquivo:** `StudyPlanSelector.tsx` (futuro)

### 4. Áudio Neural Premium
**Trigger:** `audio_narration`  
**Quando:** Usuário tenta usar narração de áudio  
**Verificação:** `LimitsService.checkFeature(userId, 'audioNarration')`  
**Arquivo:** `BibleReader.tsx` (futuro)

### 5. Export PDF
**Trigger:** `export_pdf`  
**Quando:** Usuário tenta exportar estudo  
**Verificação:** `LimitsService.checkFeature(userId, 'exportPDF')`  
**Arquivo:** `DailyStudyCard.tsx` (futuro)

---

## 📈 Métricas para Monitorar

### Firebase Analytics Events

```typescript
// Cadastro
'onboarding_completed' { method, tier, language }

// Ativação
'first_study_completed' { time_to_activation }

// Paywall
'paywall_shown' { trigger, user_tier, days_active }
'paywall_upgrade_clicked' { trigger, plan_id }
'paywall_dismissed' { trigger }

// Conversão
'subscription_started' { plan, price, trigger }

// Uso
'feature_usage' { feature, is_premium, usage_count }
```

### KPIs Principais

| Métrica | Atual | Meta | Como Medir |
|---------|-------|------|------------|
| **Cadastros Completados** | 45% | 85% | `onboarding_completed` / total logins |
| **Ativação** | 20% | 60% | `first_study_completed` / cadastros |
| **Retorno D7** | 8% | 30% | Usuários ativos D7 / cadastros |
| **Conversão Free→Paid** | 2% | 8% | `subscription_started` / cadastros |
| **MRR** | R$ 179 | R$ 1.353 | Stripe Dashboard |

---

## 🆘 Troubleshooting

### Problema: Paywall ainda aparece no onboarding
**Solução:** Verificar se removeu 'paywall' do array de steps (OnboardingFlow.tsx linha 32)

### Problema: Limites não estão sendo respeitados
**Solução:** Verificar se `LimitsService.checkLimit()` está sendo chamado ANTES da ação

### Problema: Contador de mensagens não reseta
**Solução:** Verificar lógica de reset diário em `getUserLimits()`

### Problema: Usuário não consegue criar plano mesmo sendo Premium
**Solução:** Verificar se `subscription.tier === 'premium'` no Firestore

### Problema: Soft paywall não aparece
**Solução:** Verificar se `showSoftPaywall` state está sendo setado corretamente

---

## ✅ Checklist Final

### Antes de Deploy:
- [ ] Paywall removido do onboarding
- [ ] Plano FREE criado automaticamente
- [ ] Limites implementados e testados
- [ ] Soft paywalls funcionando
- [ ] UsageMeters no Dashboard
- [ ] Traduções completas (PT, EN, ES)
- [ ] Analytics configurado
- [ ] Testes em staging OK
- [ ] Firestore rules atualizadas

### Pós-Deploy (Primeira Semana):
- [ ] Monitorar Firebase Analytics diariamente
- [ ] Verificar taxa de conclusão de onboarding
- [ ] Acompanhar eventos de paywall
- [ ] Coletar feedback de usuários
- [ ] Ajustar limites se necessário
- [ ] Otimizar mensagens de paywall

---

## 📞 Próximos Passos

1. **Revisar documentação** (este arquivo + README_EXECUTIVE.md)
2. **Aprovar estratégia** com stakeholders
3. **Começar implementação** seguindo IMPLEMENTATION_GUIDE.md
4. **Usar CODE_SNIPPETS.md** para copiar/colar código
5. **Testar** em ambiente local
6. **Deploy gradual** (10% → 50% → 100%)
7. **Monitorar** métricas intensivamente
8. **Iterar** baseado em dados

---

## 📚 Arquivos de Referência

```
.agent/
├── INDEX.md                    ← Você está aqui
├── README_EXECUTIVE.md         ← Resumo executivo
├── PAYWALL_STRATEGY.md         ← Estratégia de UX/Growth
├── IMPLEMENTATION_GUIDE.md     ← Guia técnico passo a passo
└── CODE_SNIPPETS.md            ← Código pronto para usar

services/
└── subscriptionLimits.ts       ← Sistema de limites

components/
├── SoftPaywall.tsx             ← Avisos contextuais
└── UsageMeter.tsx              ← Indicadores de uso
```

---

**Criado por:** Antigravity AI  
**Data:** 21/01/2026  
**Versão:** 1.0  
**Status:** ✅ Pronto para implementação

---

## 🎓 Recursos Adicionais

### Leitura Recomendada:
- [Freemium Pricing Strategy](https://www.priceintelligently.com/blog/freemium-pricing-strategy)
- [SaaS Metrics 2.0](https://www.forentrepreneurs.com/saas-metrics-2/)
- [The Psychology of Paywalls](https://www.nngroup.com/articles/paywall-ux/)

### Ferramentas Úteis:
- Firebase Analytics - Eventos e funil
- Stripe Dashboard - MRR e churn
- Mixpanel/Amplitude - Análise de produto
- Hotjar - Gravações de sessão

---

**Boa implementação! 🚀**
