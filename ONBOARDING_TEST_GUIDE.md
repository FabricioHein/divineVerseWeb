# 🧪 Guia de Teste - Onboarding Completo

## ✅ Correção Aplicada

O problema foi corrigido! Agora o fluxo funciona corretamente:

1. ✅ **Idioma** → Selecionar idioma
2. ✅ **Idade** → Informar idade
3. ✅ **Interesses** → Selecionar interesses (mínimo 2)
4. ✅ **Religião** → Escolher religião
5. ✅ **Features** → Ver tour de funcionalidades
6. ✅ **Paywall** → Oferta premium (APENAS APÓS COMPLETAR TUDO)

---

## 🔧 O que foi mudado?

### **Antes (Errado)**
```typescript
// Usava usePaywall hook que abria o paywall imediatamente
const { showPaywall, paywallConfig, openPaywall } = usePaywall({...});

case 'features':
    return <FeaturesStep onNext={() => { openPaywall(); }} />; // ❌ Pulava steps
```

### **Agora (Correto)**
```typescript
// Não usa hook, apenas busca config quando chegar no step de paywall
case 'features':
    return <FeaturesStep onNext={nextStep} />; // ✅ Avança normalmente

case 'paywall':
    const paywallConfig = PAYWALL_CONFIGS.find(p => p.id === 'welcome_premium');
    return <PaywallManager config={paywallConfig} ... />; // ✅ Só aparece aqui
```

---

## 🧪 Como Testar

### **1. Testar Fluxo Completo**

```typescript
import OnboardingFlow from './components/OnboardingFlow';

function TestOnboarding() {
    return (
        <OnboardingFlow
            userId="test_user_123"
            onComplete={(data) => {
                console.log('✅ Onboarding completo!');
                console.log('Dados:', data);
            }}
        />
    );
}
```

### **2. Verificar Cada Step**

**Step 1 - Idioma:**
- [ ] Aparece tela com 3 idiomas
- [ ] Ao clicar, avança para próximo step
- [ ] Idioma é salvo

**Step 2 - Idade:**
- [ ] Aparece slider de idade
- [ ] Mostra número grande centralizado
- [ ] Botão "Continuar" avança

**Step 3 - Interesses:**
- [ ] Mostra 8 opções de interesses
- [ ] Permite selecionar múltiplos
- [ ] Botão desabilitado se menos de 2 selecionados
- [ ] Mostra contador no botão

**Step 4 - Religião:**
- [ ] Mostra 8 opções de religião
- [ ] Ao clicar, avança automaticamente

**Step 5 - Features:**
- [ ] Mostra 6 features do app
- [ ] Navegação com dots
- [ ] Botão muda de "Próximo" para "Começar"

**Step 6 - Paywall:**
- [ ] **SÓ APARECE APÓS COMPLETAR TODOS OS STEPS ANTERIORES**
- [ ] Mostra paywall "Welcome Premium"
- [ ] Pode fechar ou converter
- [ ] Ao fechar/converter, salva dados e completa onboarding

---

## 📊 Verificar Dados no Firebase

### **1. Abrir Firebase Console**

https://console.firebase.google.com/

### **2. Ir para Firestore**

Firestore Database → Data

### **3. Verificar Coleção**

Procurar: `user_onboarding`

### **4. Verificar Documento**

Deve ter um documento com ID = userId

```json
{
  "userId": "test_user_123",
  "language": "pt-BR",
  "age": 28,
  "ageRange": "26-35",
  "interests": ["estudos", "oracao", "meditacao"],
  "religion": "evangelica",
  "completedAt": "2026-01-05T...",
  "onboardingVersion": "1.0"
}
```

---

## 🐛 Troubleshooting

### **Problema: Paywall aparece imediatamente**

**Causa**: Versão antiga do código ainda em cache

**Solução**:
```bash
# Limpar cache do navegador
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)

# Ou usar aba anônima
Ctrl + Shift + N
```

### **Problema: Steps não avançam**

**Causa**: Erro no console

**Solução**:
1. Abrir DevTools (F12)
2. Ver console
3. Verificar erros
4. Reportar erro específico

### **Problema: Dados não salvam no Firebase**

**Causa**: Regras de segurança ou autenticação

**Solução**:
1. Verificar se usuário está autenticado
2. Verificar regras do Firestore
3. Ver console para erros de permissão

---

## ✅ Checklist de Teste

- [ ] Idioma: Seleção funciona
- [ ] Idade: Slider funciona
- [ ] Interesses: Seleção múltipla funciona
- [ ] Religião: Seleção funciona
- [ ] Features: Tour completo funciona
- [ ] Paywall: Aparece APENAS após completar tudo
- [ ] Dados: Salvos corretamente no Firebase
- [ ] Callback: `onComplete` é chamado
- [ ] Logs: Aparecem no console

---

## 📱 Testar em Diferentes Dispositivos

### **Mobile**
- [ ] iPhone/Safari
- [ ] Android/Chrome
- [ ] Responsividade OK

### **Tablet**
- [ ] iPad
- [ ] Android Tablet

### **Desktop**
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

---

## 🎯 Fluxo Esperado

```
1. Usuário faz login
   ↓
2. Sistema detecta: precisa onboarding
   ↓
3. STEP 1: Idioma (🌍)
   ↓
4. STEP 2: Idade (🎂)
   ↓
5. STEP 3: Interesses (✨)
   ↓
6. STEP 4: Religião (⛪)
   ↓
7. STEP 5: Features (📱)
   ↓
8. STEP 6: Paywall (💎) ← SÓ AQUI!
   ↓
9. Salvar dados no Firebase
   ↓
10. Chamar onComplete()
   ↓
11. App principal
```

---

## 🎉 Sucesso!

Se todos os steps acima funcionarem, o onboarding está **100% funcional**!

O usuário terá uma experiência completa:
- ✅ Coleta de preferências
- ✅ Tour de funcionalidades
- ✅ Oferta premium no momento certo
- ✅ Dados salvos para personalização

**Pronto para produção! 🚀**
