# ⚡ Configuração de Webhooks e Backend (Firebase Functions)

Este guia explica como configurar o backend para processar os pagamentos do Stripe de forma segura e automática.

## 1. Estrutura Criada
Criamos uma pasta `functions` na raiz do projeto contendo:
- `index.js`: Código do servidor (Cloud Functions) que processa os webhooks.
- `package.json`: Dependências necessárias (`stripe`, `firebase-admin`, `firebase-functions`).

## 2. Pré-requisitos
Certifique-se de ter o Firebase CLI instalado:
```bash
npm install -g firebase-tools
firebase login
```

## 3. Implantação (Deploy)

1. **Inicialize o projeto (se ainda não fez):**
   Na raiz do projeto:
   ```bash
   firebase init functions
   ```
   *Se perguntar sobre sobrescrever arquivos, escolha "Não" para manter o código que geramos.*

2. **Configure as Variáveis de Ambiente:**
   Você precisa definir suas chaves secreta do Stripe no Firebase:

   ```bash
   firebase functions:config:set stripe.secret="sk_test_..." stripe.webhook_secret="whsec_..."
   ```
   *Substitua `sk_test_...` pela sua Secret Key do Stripe Dashboard.*
   *Substitua `whsec_...` pelo segredo do Webhook (veja passo 4).*

3. **Deploy das Funções:**
   ```bash
   firebase deploy --only functions
   ```

## 4. Obtendo o Webhook Secret
1. Vá para o Dashboard do Stripe > Developers > Webhooks.
2. Adicione um endpoint.
3. A URL será algo como: `https://us-central1-SEU-PROJETO.cloudfunctions.net/stripeWebhook`
   (Você verá essa URL no terminal após o deploy).
4. Selecione os eventos para ouvir:
   - `checkout.session.completed`
   - `customer.subscription.deleted`
   - `customer.subscription.updated`
   - `invoice.payment_succeeded`
5. Salve e copie o "Signing secret" (`whsec_...`). Use este código no comando do passo 2.

## 5. Testando Localmente
Você pode testar usando o Emulador do Firebase:
```bash
cd functions
npm install
npm run serve
```
E usar o Stripe CLI para encaminhar eventos:
```bash
stripe listen --forward-to localhost:5001/SEU-PROJETO/us-central1/stripeWebhook
```

## 6. Atualização no App
O arquivo `services/stripeService.ts` já foi configurado para verificar a assinatura diretamente no Firestore (`users/{uid}/subscriptionStatus`). Assim que o webhook processar o pagamento, o app reconhecerá o usuário como Premium automaticamente.
