/**
 * 💳 Validate Purchase Handler
 * 
 * Cloud Function para validar compras do Google Play e Apple.
 * Esta função é chamada pelo app após uma compra bem-sucedida.
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as googlePlayService from '../services/googlePlay.service';
import * as appleIapService from '../services/appleIap.service';

const db = admin.firestore();

interface ValidatePurchaseRequest {
    userId: string;
    platform: 'android' | 'ios';
    productId: string;
    purchaseToken?: string; // Google Play
    receipt?: string; // Apple
    transactionId?: string; // Apple
    isSubscription: boolean;
}

/**
 * Valida uma compra e atualiza o Firestore
 */
export const validatePurchase = functions.https.onCall(
    async (data: ValidatePurchaseRequest, context) => {
        try {
            // Verifica autenticação
            if (!context.auth) {
                throw new functions.https.HttpsError(
                    'unauthenticated',
                    'User must be authenticated'
                );
            }

            const { userId, platform, productId, purchaseToken, receipt, transactionId, isSubscription } = data;

            console.log('🔍 Validating purchase:', { userId, platform, productId });

            let validationResult: any;
            let expiresAt: Date | null = null;
            let orderId: string | undefined;

            // ===== GOOGLE PLAY =====
            if (platform === 'android') {
                if (!purchaseToken) {
                    throw new functions.https.HttpsError(
                        'invalid-argument',
                        'purchaseToken is required for Android'
                    );
                }

                if (isSubscription) {
                    validationResult = await googlePlayService.validateSubscription(
                        productId,
                        purchaseToken
                    );

                    if (validationResult.isValid && validationResult.expiryTimeMillis) {
                        expiresAt = new Date(validationResult.expiryTimeMillis);
                    }

                    // Acknowledge the purchase
                    await googlePlayService.acknowledgePurchase(productId, purchaseToken, true);
                } else {
                    validationResult = await googlePlayService.validateProduct(
                        productId,
                        purchaseToken
                    );

                    // Acknowledge the purchase
                    await googlePlayService.acknowledgePurchase(productId, purchaseToken, false);
                }

                orderId = validationResult.orderId;
            }
            // ===== APPLE =====
            else if (platform === 'ios') {
                if (!receipt && !transactionId) {
                    throw new functions.https.HttpsError(
                        'invalid-argument',
                        'receipt or transactionId is required for iOS'
                    );
                }

                const receiptData = receipt || transactionId!;
                validationResult = await appleIapService.validateReceipt(receiptData);

                if (validationResult.isValid && validationResult.expiresDate) {
                    expiresAt = new Date(validationResult.expiresDate);
                }

                orderId = validationResult.transactionId;
            } else {
                throw new functions.https.HttpsError(
                    'invalid-argument',
                    'Invalid platform'
                );
            }

            // ===== VALIDAÇÃO FALHOU =====
            if (!validationResult.isValid) {
                console.error('❌ Purchase validation failed');
                throw new functions.https.HttpsError(
                    'invalid-argument',
                    'Purchase validation failed'
                );
            }

            // ===== ATUALIZA FIRESTORE =====
            const now = new Date();

            // Atualiza o usuário
            await db.collection('users').doc(userId).set({
                plan: isSubscription ? 'premium' : 'credits',
                planStatus: 'active',
                platform,
                expiresAt: expiresAt || null,
                updatedAt: now,
            }, { merge: true });

            // Cria registro de assinatura/compra
            const subscriptionData: any = {
                userId,
                productId,
                platform,
                purchaseToken: purchaseToken || null,
                receipt: receipt || null,
                transactionId: transactionId || orderId || null,
                status: 'active',
                startedAt: now,
                expiresAt: expiresAt || null,
                isSubscription,
                createdAt: now,
            };

            await db.collection('subscriptions').add(subscriptionData);

            console.log('✅ Purchase validated and saved:', userId);

            return {
                success: true,
                expiresAt: expiresAt?.toISOString() || null,
                message: 'Purchase validated successfully',
            };
        } catch (error: any) {
            console.error('❌ validatePurchase error:', error);
            throw new functions.https.HttpsError(
                'internal',
                error.message || 'Failed to validate purchase'
            );
        }
    }
);
