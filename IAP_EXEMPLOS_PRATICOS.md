# 💡 Exemplos Práticos - IAP Nativo

## 📱 Uso no App

### **1. Inicializar IAP no App**

```typescript
// App.tsx ou index.tsx
import { useEffect } from 'react';
import { iapService } from './services/iap.service';

function App() {
  useEffect(() => {
    // Inicializa o serviço IAP ao carregar o app
    iapService.initialize().catch(err => {
      console.error('Failed to initialize IAP:', err);
    });
  }, []);

  return (
    <div>
      {/* Seu app */}
    </div>
  );
}
```

---

### **2. Exibir Paywall**

```typescript
// Dashboard.tsx ou qualquer componente
import { useState } from 'react';
import Paywall from './components/Paywall';

function Dashboard() {
  const [showPaywall, setShowPaywall] = useState(false);

  const handlePurchaseSuccess = () => {
    console.log('✅ Purchase successful!');
    setShowPaywall(false);
    // Atualiza o estado do app
    // Recarrega dados do usuário
  };

  return (
    <div>
      <button onClick={() => setShowPaywall(true)}>
        Upgrade to Premium
      </button>

      {showPaywall && (
        <Paywall
          lang="pt-BR"
          onPurchaseSuccess={handlePurchaseSuccess}
          onDismiss={() => setShowPaywall(false)}
        />
      )}
    </div>
  );
}
```

---

### **3. Verificar Status da Assinatura**

```typescript
// hooks/useSubscription.ts
import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../services/firebase';

export function useSubscription() {
  const [plan, setPlan] = useState<string>('free');
  const [planStatus, setPlanStatus] = useState<string>('inactive');
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const unsubscribe = onSnapshot(
      doc(db, 'users', auth.currentUser.uid),
      (snapshot) => {
        const data = snapshot.data();
        if (data) {
          setPlan(data.plan || 'free');
          setPlanStatus(data.planStatus || 'inactive');
          setExpiresAt(data.expiresAt?.toDate() || null);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  const isPremium = plan === 'premium' && planStatus === 'active';
  const isActive = planStatus === 'active';

  return { plan, planStatus, expiresAt, isPremium, isActive };
}

// Uso no componente
function MyComponent() {
  const { isPremium, expiresAt } = useSubscription();

  return (
    <div>
      {isPremium ? (
        <p>Premium até {expiresAt?.toLocaleDateString()}</p>
      ) : (
        <button>Upgrade to Premium</button>
      )}
    </div>
  );
}
```

---

### **4. Restaurar Compras**

```typescript
// Settings.tsx
import { iapService } from '../services/iap.service';

function Settings() {
  const [loading, setLoading] = useState(false);

  const handleRestorePurchases = async () => {
    setLoading(true);
    try {
      await iapService.restorePurchases();
      alert('Purchases restored successfully!');
    } catch (error) {
      console.error('Failed to restore purchases:', error);
      alert('Failed to restore purchases');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handleRestorePurchases} disabled={loading}>
        {loading ? 'Restoring...' : 'Restore Purchases'}
      </button>
    </div>
  );
}
```

---

### **5. Bloquear Funcionalidades Premium**

```typescript
// FeatureLockOverlay.tsx
import { useSubscription } from '../hooks/useSubscription';

interface FeatureLockProps {
  children: React.ReactNode;
  onUpgrade: () => void;
}

function FeatureLock({ children, onUpgrade }: FeatureLockProps) {
  const { isPremium } = useSubscription();

  if (isPremium) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Conteúdo bloqueado com blur */}
      <div className="blur-sm pointer-events-none">
        {children}
      </div>

      {/* Overlay de upgrade */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
        <div className="bg-white p-6 rounded-lg text-center">
          <h3 className="text-xl font-bold mb-2">Premium Feature</h3>
          <p className="mb-4">Upgrade to unlock this feature</p>
          <button
            onClick={onUpgrade}
            className="bg-blue-500 text-white px-6 py-2 rounded"
          >
            Upgrade Now
          </button>
        </div>
      </div>
    </div>
  );
}

// Uso
function BibleChat() {
  const [showPaywall, setShowPaywall] = useState(false);

  return (
    <FeatureLock onUpgrade={() => setShowPaywall(true)}>
      <div>
        {/* Conteúdo premium */}
        <ChatInterface />
      </div>
    </FeatureLock>
  );
}
```

---

## 🔧 Backend (Cloud Functions)

### **1. Validar Compra Manualmente**

```typescript
// Teste local
import { validatePurchase } from './handlers/validatePurchase';

const testData = {
  userId: 'user123',
  platform: 'android' as const,
  productId: 'premium_yearly',
  purchaseToken: 'token_from_google',
  isSubscription: true,
};

const context = {
  auth: { uid: 'user123' },
};

validatePurchase(testData, context as any)
  .then(result => console.log('✅ Result:', result))
  .catch(err => console.error('❌ Error:', err));
```

---

### **2. Processar Webhook do Google Play**

```typescript
// Exemplo de payload do Google Play
const googlePlayNotification = {
  message: {
    data: Buffer.from(JSON.stringify({
      subscriptionNotification: {
        subscriptionId: 'premium_yearly',
        purchaseToken: 'token123',
        notificationType: 2, // RENEWED
      }
    })).toString('base64')
  }
};

// A Cloud Function processa automaticamente
// Você pode testar localmente:
// curl -X POST http://localhost:5001/PROJECT/REGION/googlePlayWebhook \
//   -H "Content-Type: application/json" \
//   -d '{"message":{"data":"BASE64_DATA"}}'
```

---

### **3. Processar Webhook da Apple**

```typescript
// Exemplo de payload da Apple
const appleNotification = {
  signedPayload: 'JWT_TOKEN_FROM_APPLE'
};

// A Cloud Function processa automaticamente
// Você pode testar localmente:
// curl -X POST http://localhost:5001/PROJECT/REGION/appleWebhook \
//   -H "Content-Type: application/json" \
//   -d '{"signedPayload":"JWT_TOKEN"}'
```

---

## 🧪 Testes

### **1. Testar Compra em Sandbox (Android)**

```typescript
// No dispositivo Android com conta de teste
import { iapService, PRODUCT_IDS } from './services/iap.service';

async function testPurchase() {
  try {
    // Inicializa
    await iapService.initialize();

    // Carrega produtos
    const products = await iapService.loadProducts();
    console.log('Products:', products);

    // Compra (será simulada em sandbox)
    await iapService.purchase(PRODUCT_IDS.YEARLY);
    console.log('✅ Purchase initiated');
  } catch (error) {
    console.error('❌ Purchase failed:', error);
  }
}
```

---

### **2. Testar Compra em Sandbox (iOS)**

```typescript
// No dispositivo iOS com conta sandbox
import { iapService, PRODUCT_IDS } from './services/iap.service';

async function testPurchase() {
  try {
    // Inicializa
    await iapService.initialize();

    // Carrega produtos
    const products = await iapService.loadProducts();
    console.log('Products:', products);

    // Compra (será simulada em sandbox)
    await iapService.purchase(PRODUCT_IDS.MONTHLY);
    console.log('✅ Purchase initiated');
  } catch (error) {
    console.error('❌ Purchase failed:', error);
  }
}
```

---

### **3. Testar Validação no Backend**

```bash
# Usando Firebase Emulator
firebase emulators:start --only functions

# Em outro terminal, teste a função
curl -X POST http://localhost:5001/YOUR_PROJECT/us-central1/validatePurchase \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "data": {
      "userId": "user123",
      "platform": "android",
      "productId": "premium_yearly",
      "purchaseToken": "test_token",
      "isSubscription": true
    }
  }'
```

---

## 📊 Monitoramento

### **1. Verificar Logs das Cloud Functions**

```bash
# Ver logs em tempo real
firebase functions:log --only validatePurchase

# Ver logs de todos os webhooks
firebase functions:log --only googlePlayWebhook,appleWebhook

# Ver logs com filtro
firebase functions:log --only validatePurchase --lines 50
```

---

### **2. Consultar Assinaturas no Firestore**

```typescript
// Admin script para consultar assinaturas
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const app = initializeApp();
const db = getFirestore(app);

async function getActiveSubscriptions() {
  const snapshot = await db
    .collection('subscriptions')
    .where('status', '==', 'active')
    .get();

  snapshot.forEach(doc => {
    console.log(doc.id, '=>', doc.data());
  });
}

getActiveSubscriptions();
```

---

### **3. Verificar Status de Usuário**

```typescript
// No app
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from './services/firebase';

async function checkUserStatus() {
  if (!auth.currentUser) return;

  const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
  const userData = userDoc.data();

  console.log('User Plan:', userData?.plan);
  console.log('Plan Status:', userData?.planStatus);
  console.log('Expires At:', userData?.expiresAt?.toDate());
}
```

---

## 🔄 Fluxos Completos

### **Fluxo 1: Primeira Compra**

```
1. Usuário abre o app
2. Vê o Paywall/Onboarding
3. Seleciona plano anual
4. Clica em "Subscribe"
5. Modal nativo aparece
6. Confirma com biometria
7. Google/Apple processa
8. App recebe purchaseToken
9. App chama validatePurchase
10. Backend valida com Google/Apple API
11. Firestore atualizado:
    - users/{userId}: plan='premium', status='active'
    - subscriptions/{id}: novo documento
12. App libera funcionalidades
```

---

### **Fluxo 2: Renovação Automática**

```
1. Data de renovação chega
2. Google/Apple processa renovação
3. Webhook enviado para Cloud Function
4. Backend atualiza Firestore:
    - users/{userId}: expiresAt atualizado
    - subscriptions/{id}: status='active'
5. App sincroniza automaticamente
6. Usuário continua com acesso
```

---

### **Fluxo 3: Cancelamento**

```
1. Usuário cancela no Google Play/App Store
2. Webhook enviado para Cloud Function
3. Backend atualiza Firestore:
    - subscriptions/{id}: status='canceled'
4. Usuário mantém acesso até expiresAt
5. Após expiresAt:
    - users/{userId}: status='expired'
6. App bloqueia funcionalidades premium
```

---

### **Fluxo 4: Restaurar Compras**

```
1. Usuário reinstala o app
2. Faz login
3. Clica em "Restore Purchases"
4. iapService.restorePurchases()
5. Plugin busca compras anteriores
6. Para cada compra:
    - Valida com backend
    - Atualiza Firestore
7. App libera funcionalidades
```

---

## 🎯 Casos de Uso Comuns

### **Caso 1: Trial de 7 Dias**

```typescript
// Verificar se o trial expirou
const isTrialExpired = auth.currentUser?.metadata?.creationTime
  ? (Date.now() - new Date(auth.currentUser.metadata.creationTime).getTime()) > 7 * 24 * 60 * 60 * 1000
  : false;

if (!isTrialExpired) {
  // Usuário ainda está no trial
  return <TrialBanner />;
} else {
  // Trial expirou, mostrar paywall
  return <Paywall />;
}
```

---

### **Caso 2: Upgrade de Plano**

```typescript
// Usuário quer fazer upgrade de mensal para anual
async function handleUpgrade() {
  // No Google/Apple, o usuário pode simplesmente comprar o novo plano
  // O sistema gerencia automaticamente
  await iapService.purchase(PRODUCT_IDS.YEARLY);
}
```

---

### **Caso 3: Consumíveis (Créditos)**

```typescript
// Comprar pacote de créditos
async function buyCredits() {
  await iapService.purchase(PRODUCT_IDS.CREDITS_100);
  
  // Após validação, adicionar créditos ao usuário
  // (implementar no backend)
}
```

---

**✅ Exemplos prontos para uso!** 🚀
