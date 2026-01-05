# 🧹 Sistema de Limpeza de Dados - Logout e Login

## 📋 Visão Geral

Sistema automático que **limpa todos os dados locais** quando:
1. ✅ Usuário faz **logout**
2. ✅ Usuário acessa a **página de login**

**Dados limpos:**
- localStorage
- sessionStorage
- Cookies
- Cache do Service Worker

---

## 🎯 Por que limpar dados?

### **Segurança**
- Evita que dados sensíveis fiquem no navegador
- Previne acesso não autorizado
- Limpa tokens de autenticação

### **Privacidade**
- Remove histórico de navegação local
- Limpa preferências do usuário
- Apaga cache de dados

### **Performance**
- Remove dados obsoletos
- Libera espaço no navegador
- Evita conflitos de cache

---

## 🚀 Como Usar

### **Opção 1: Hook useLogout (Recomendado)**

```typescript
import { useLogout } from '../hooks/useLogout';

function Header() {
    const { logout } = useLogout();

    return (
        <button onClick={logout}>
            <i className="fa-solid fa-right-from-bracket"></i>
            Sair
        </button>
    );
}
```

**O que acontece:**
1. Faz logout do Firebase
2. Limpa localStorage
3. Limpa sessionStorage
4. Limpa cookies
5. Limpa cache
6. Redireciona para /login

---

### **Opção 2: Serviço Direto**

```typescript
import { ClearDataService } from '../services/clearDataService';
import { auth } from '../services/firebase';
import { signOut } from 'firebase/auth';

async function handleLogout() {
    // Logout do Firebase
    await signOut(auth);
    
    // Limpar dados e redirecionar
    ClearDataService.clearAndRedirectToLogin();
}
```

---

### **Opção 3: Página de Login Automática**

```typescript
import LoginPage from '../components/LoginPage';

// O componente LoginPage limpa dados automaticamente ao carregar
function App() {
    return <LoginPage />;
}
```

---

## 🔧 Métodos Disponíveis

### **1. clearAllLocalData()**

Limpa **TODOS** os dados locais:

```typescript
import { ClearDataService } from '../services/clearDataService';

ClearDataService.clearAllLocalData();
```

**Limpa:**
- ✅ localStorage completo
- ✅ sessionStorage completo
- ✅ Todos os cookies
- ✅ Cache do Service Worker

---

### **2. clearAppData()**

Limpa apenas dados **específicos do app**:

```typescript
ClearDataService.clearAppData();
```

**Limpa apenas:**
- user
- authToken
- userPreferences
- cachedPlans
- onboardingData
- paywallHistory
- lastSession

**Mantém:**
- Dados de outros sites
- Configurações do navegador

---

### **3. clearAndReload()**

Limpa dados e **recarrega a página**:

```typescript
ClearDataService.clearAndReload();
```

---

### **4. clearAndRedirectToLogin()**

Limpa dados e **redireciona para login**:

```typescript
ClearDataService.clearAndRedirectToLogin();
```

---

## 📱 Exemplos de Implementação

### **Exemplo 1: Botão de Logout no Header**

```typescript
import React from 'react';
import { useLogout } from '../hooks/useLogout';

function Header() {
    const { logout } = useLogout();

    return (
        <header className="bg-gray-800 p-4">
            <div className="container mx-auto flex justify-between items-center">
                <h1 className="text-white text-2xl font-bold">DivineVerse</h1>
                
                <button
                    onClick={logout}
                    className="text-white hover:text-red-400 transition-colors"
                >
                    <i className="fa-solid fa-right-from-bracket mr-2"></i>
                    Sair
                </button>
            </div>
        </header>
    );
}

export default Header;
```

---

### **Exemplo 2: Menu de Configurações**

```typescript
import React from 'react';
import { useLogout } from '../hooks/useLogout';

function SettingsMenu() {
    const { logout } = useLogout();

    const handleLogoutClick = () => {
        const confirm = window.confirm('Tem certeza que deseja sair?');
        if (confirm) {
            logout();
        }
    };

    return (
        <div className="settings-menu">
            <h2>Configurações</h2>
            
            <div className="menu-section">
                <h3>Conta</h3>
                <button onClick={handleLogoutClick} className="danger-button">
                    <i className="fa-solid fa-right-from-bracket"></i>
                    Sair da Conta
                </button>
            </div>
        </div>
    );
}

export default SettingsMenu;
```

---

### **Exemplo 3: Página de Login com Limpeza Automática**

```typescript
import React, { useEffect } from 'react';
import { ClearDataService } from '../services/clearDataService';
import { auth } from '../services/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';

function LoginPage() {
    // Limpar dados ao carregar a página
    useEffect(() => {
        ClearDataService.clearAllLocalData();
    }, []);

    const handleGoogleLogin = async () => {
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
            // Redirecionar para app
            window.location.href = '/';
        } catch (error) {
            console.error('Erro ao fazer login:', error);
        }
    };

    return (
        <div className="login-page">
            <h1>Bem-vindo ao DivineVerse</h1>
            <button onClick={handleGoogleLogin}>
                Entrar com Google
            </button>
        </div>
    );
}

export default LoginPage;
```

---

### **Exemplo 4: Guard de Rota com Limpeza**

```typescript
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import { ClearDataService } from '../services/clearDataService';

function ProtectedRoute({ children }) {
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (!user) {
                // Usuário não autenticado - limpar dados e redirecionar
                ClearDataService.clearAllLocalData();
                navigate('/login');
            }
        });

        return () => unsubscribe();
    }, [navigate]);

    return <>{children}</>;
}

export default ProtectedRoute;
```

---

## 🔒 Segurança

### **Dados que SÃO limpos:**
- ✅ Tokens de autenticação
- ✅ Dados do usuário
- ✅ Preferências
- ✅ Cache de API
- ✅ Histórico de navegação local
- ✅ Dados de onboarding
- ✅ Histórico de paywalls

### **Dados que NÃO SÃO limpos:**
- ❌ Dados no Firebase (permanecem no servidor)
- ❌ Histórico do navegador (URLs visitadas)
- ❌ Downloads
- ❌ Senhas salvas no navegador

---

## 🧪 Testar Limpeza

### **1. Verificar localStorage**

```javascript
// Antes do logout
console.log('localStorage:', localStorage);

// Fazer logout
logout();

// Depois do logout
console.log('localStorage:', localStorage); // Deve estar vazio
```

### **2. Verificar sessionStorage**

```javascript
// Antes
console.log('sessionStorage:', sessionStorage);

// Depois
console.log('sessionStorage:', sessionStorage); // Deve estar vazio
```

### **3. Verificar Cookies**

```javascript
// Antes
console.log('Cookies:', document.cookie);

// Depois
console.log('Cookies:', document.cookie); // Deve estar vazio
```

---

## ⚙️ Customizar Limpeza

### **Adicionar Chaves Específicas**

Edite `services/clearDataService.ts`:

```typescript
static clearAppData(): void {
    const keysToRemove = [
        'user',
        'authToken',
        'userPreferences',
        'cachedPlans',
        'onboardingData',
        'paywallHistory',
        'lastSession',
        // Adicione suas chaves aqui:
        'myCustomKey',
        'anotherKey',
    ];
    
    keysToRemove.forEach(key => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
    });
}
```

---

## 🐛 Troubleshooting

### **Problema: Dados não são limpos**

**Causa**: Erro no código ou permissões

**Solução**:
1. Abrir DevTools (F12)
2. Ver console para erros
3. Verificar se `ClearDataService` está sendo chamado
4. Testar manualmente: `localStorage.clear()`

---

### **Problema: Redirecionamento não funciona**

**Causa**: Rota incorreta

**Solução**:
```typescript
// Verificar rota de login
ClearDataService.clearAndRedirectToLogin();

// Ou customizar:
ClearDataService.clearAllLocalData();
window.location.href = '/sua-rota-de-login';
```

---

## ✅ Checklist de Implementação

- [ ] Importar `useLogout` nos componentes
- [ ] Adicionar botão de logout
- [ ] Testar limpeza de dados
- [ ] Verificar redirecionamento
- [ ] Testar em diferentes navegadores
- [ ] Confirmar que dados são limpos
- [ ] Verificar que Firebase logout funciona

---

## 📚 Arquivos Criados

```
divineVerseWeb/
├── services/
│   └── clearDataService.ts       # Serviço de limpeza
├── hooks/
│   └── useLogout.ts              # Hook de logout
└── components/
    └── LoginPage.tsx             # Página de login
```

---

## 🎯 Fluxo Completo

```
1. Usuário clica em "Sair"
   ↓
2. useLogout() é chamado
   ↓
3. Logout do Firebase
   ↓
4. ClearDataService.clearAllLocalData()
   ↓
5. localStorage.clear()
   ↓
6. sessionStorage.clear()
   ↓
7. Cookies limpos
   ↓
8. Cache limpo
   ↓
9. Redirecionar para /login
   ↓
10. LoginPage carrega
   ↓
11. Limpa dados novamente (garantia)
   ↓
12. Usuário faz novo login
```

---

**Sistema de limpeza pronto! 🧹✨**

Seus usuários terão uma experiência segura e limpa a cada login/logout!
