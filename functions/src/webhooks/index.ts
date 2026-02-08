/**
 * 🔔 Webhooks Handler
 * 
 * Processa notificações de servidor do Google Play e Apple.
 * Atualiza automaticamente o status de assinaturas no Firestore.
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as appleIapService from '../services/appleIap.service';

const db = admin.firestore();

/**
 * Webhook do Google Play (Real-time Developer Notifications)
 * Configure em: Google Play Console > Monetization > Subscriptions > Real-time developer notifications
 */
export const googlePlayWebhook = functions.https.onRequest(async (req, res) => {
    try {
        console.log('📨 Google Play webhook received');

        const message = req.body.message;
        if (!message || !message.data) {
            res.status(400).send('Invalid request');
            return;
        }

        // Decodifica a mensagem Pub/Sub
        const decodedData = Buffer.from(message.data, 'base64').toString('utf-8');
        const notification = JSON.parse(decodedData);

        console.log('📦 Notification:', notification);

        const { subscriptionNotification, oneTimeProductNotification } = notification;

        // ===== SUBSCRIPTION NOTIFICATION =====
        if (subscriptionNotification) {
            const {
                subscriptionId,
                purchaseToken,
                notificationType,
            } = subscriptionNotification;

            // Busca a assinatura no Firestore
            const subscriptionsRef = db.collection('subscriptions');
            const snapshot = await subscriptionsRef
                .where('purchaseToken', '==', purchaseToken)
                .limit(1)
                .get();

            if (snapshot.empty) {
                console.warn('⚠️ Subscription not found:', purchaseToken);
                res.status(200).send('OK');
                return;
            }

            const subscriptionDoc = snapshot.docs[0];
            const userId = subscriptionDoc.data().userId;

            // Tipos de notificação:
            // 1 = SUBSCRIPTION_RECOVERED
            // 2 = SUBSCRIPTION_RENEWED
            // 3 = SUBSCRIPTION_CANCELED
            // 4 = SUBSCRIPTION_PURCHASED
            // 5 = SUBSCRIPTION_ON_HOLD
            // 6 = SUBSCRIPTION_IN_GRACE_PERIOD
            // 7 = SUBSCRIPTION_RESTARTED
            // 8 = SUBSCRIPTION_PRICE_CHANGE_CONFIRMED
            // 9 = SUBSCRIPTION_DEFERRED
            // 10 = SUBSCRIPTION_PAUSED
            // 11 = SUBSCRIPTION_PAUSE_SCHEDULE_CHANGED
            // 12 = SUBSCRIPTION_REVOKED
            // 13 = SUBSCRIPTION_EXPIRED

            let newStatus = 'active';
            let shouldUpdateUser = false;

            switch (notificationType) {
                case 2: // RENEWED
                case 1: // RECOVERED
                case 7: // RESTARTED
                    newStatus = 'active';
                    shouldUpdateUser = true;
                    break;
                case 3: // CANCELED
                case 13: // EXPIRED
                case 12: // REVOKED
                    newStatus = 'expired';
                    shouldUpdateUser = true;
                    break;
                case 5: // ON_HOLD
                case 6: // GRACE_PERIOD
                case 10: // PAUSED
                    newStatus = 'on_hold';
                    break;
            }

            // Atualiza a assinatura
            await subscriptionDoc.ref.update({
                status: newStatus,
                lastNotification: notificationType,
                updatedAt: new Date(),
            });

            // Atualiza o usuário se necessário
            if (shouldUpdateUser) {
                await db.collection('users').doc(userId).update({
                    planStatus: newStatus,
                    updatedAt: new Date(),
                });
            }

            console.log(`✅ Subscription updated: ${newStatus}`);
        }

        // ===== ONE-TIME PRODUCT NOTIFICATION =====
        if (oneTimeProductNotification) {
            const { sku, purchaseToken, notificationType } = oneTimeProductNotification;

            // 1 = ONE_TIME_PRODUCT_PURCHASED
            // 2 = ONE_TIME_PRODUCT_CANCELED

            const subscriptionsRef = db.collection('subscriptions');
            const snapshot = await subscriptionsRef
                .where('purchaseToken', '==', purchaseToken)
                .limit(1)
                .get();

            if (!snapshot.empty) {
                const subscriptionDoc = snapshot.docs[0];
                const newStatus = notificationType === 2 ? 'canceled' : 'active';

                await subscriptionDoc.ref.update({
                    status: newStatus,
                    updatedAt: new Date(),
                });

                console.log(`✅ Product updated: ${newStatus}`);
            }
        }

        res.status(200).send('OK');
    } catch (error: any) {
        console.error('❌ Google Play webhook error:', error);
        res.status(500).send('Internal error');
    }
});

/**
 * Webhook da Apple (App Store Server Notifications V2)
 * Configure em: App Store Connect > Your App > App Information > App Store Server Notifications
 */
export const appleWebhook = functions.https.onRequest(async (req, res) => {
    try {
        console.log('📨 Apple webhook received');

        const { signedPayload } = req.body;

        if (!signedPayload) {
            res.status(400).send('Invalid request');
            return;
        }

        // Processa a notificação
        const notification = await appleIapService.processAppleNotification(signedPayload);

        console.log('📦 Apple notification:', notification);

        const { notificationType, originalTransactionId, expiresDate } = notification;

        // Busca a assinatura no Firestore
        const subscriptionsRef = db.collection('subscriptions');
        const snapshot = await subscriptionsRef
            .where('transactionId', '==', originalTransactionId)
            .limit(1)
            .get();

        if (snapshot.empty) {
            console.warn('⚠️ Subscription not found:', originalTransactionId);
            res.status(200).send('OK');
            return;
        }

        const subscriptionDoc = snapshot.docs[0];
        const userId = subscriptionDoc.data().userId;

        let newStatus = 'active';
        let shouldUpdateUser = false;

        // Tipos de notificação da Apple:
        // SUBSCRIBED, DID_RENEW, DID_CHANGE_RENEWAL_STATUS, EXPIRED, DID_FAIL_TO_RENEW, etc.
        switch (notificationType) {
            case 'SUBSCRIBED':
            case 'DID_RENEW':
            case 'DID_RECOVER':
                newStatus = 'active';
                shouldUpdateUser = true;
                break;
            case 'EXPIRED':
            case 'REVOKE':
                newStatus = 'expired';
                shouldUpdateUser = true;
                break;
            case 'DID_FAIL_TO_RENEW':
            case 'GRACE_PERIOD_EXPIRED':
                newStatus = 'on_hold';
                break;
        }

        // Atualiza a assinatura
        await subscriptionDoc.ref.update({
            status: newStatus,
            expiresAt: expiresDate ? new Date(expiresDate) : null,
            lastNotification: notificationType,
            updatedAt: new Date(),
        });

        // Atualiza o usuário
        if (shouldUpdateUser) {
            await db.collection('users').doc(userId).update({
                planStatus: newStatus,
                expiresAt: expiresDate ? new Date(expiresDate) : null,
                updatedAt: new Date(),
            });
        }

        console.log(`✅ Apple subscription updated: ${newStatus}`);

        res.status(200).send('OK');
    } catch (error: any) {
        console.error('❌ Apple webhook error:', error);
        res.status(500).send('Internal error');
    }
});
