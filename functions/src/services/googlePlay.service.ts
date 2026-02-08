/**
 * 🤖 Google Play Billing Service
 * 
 * Serviço para validação de compras do Google Play usando a API oficial.
 * Valida purchaseTokens e gerencia assinaturas.
 */

import { google } from 'googleapis';
import { ENV } from '../config/env';

const androidpublisher = google.androidpublisher('v3');

/**
 * Inicializa o cliente de autenticação do Google Play
 */
function getAuthClient() {
    try {
        const credentials = JSON.parse(ENV.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON);

        return new google.auth.JWT(
            credentials.client_email,
            undefined,
            credentials.private_key,
            ['https://www.googleapis.com/auth/androidpublisher']
        );
    } catch (error) {
        console.error('❌ Failed to parse Google Play credentials:', error);
        throw new Error('Invalid Google Play credentials');
    }
}

/**
 * Valida uma compra de assinatura no Google Play
 */
export async function validateSubscription(
    productId: string,
    purchaseToken: string
): Promise<{
    isValid: boolean;
    expiryTimeMillis?: number;
    autoRenewing?: boolean;
    orderId?: string;
    purchaseState?: number;
}> {
    try {
        const auth = getAuthClient();

        const response = await androidpublisher.purchases.subscriptions.get({
            auth,
            packageName: ENV.GOOGLE_PLAY_PACKAGE_NAME,
            subscriptionId: productId,
            token: purchaseToken,
        });

        const data = response.data;

        // purchaseState: 0 = purchased, 1 = canceled
        const isValid = data.purchaseState === 0;

        return {
            isValid,
            expiryTimeMillis: data.expiryTimeMillis ? parseInt(data.expiryTimeMillis) : undefined,
            autoRenewing: data.autoRenewing,
            orderId: data.orderId,
            purchaseState: data.purchaseState,
        };
    } catch (error: any) {
        console.error('❌ Google Play validation error:', error.message);
        return { isValid: false };
    }
}

/**
 * Valida uma compra única (one-time purchase) no Google Play
 */
export async function validateProduct(
    productId: string,
    purchaseToken: string
): Promise<{
    isValid: boolean;
    purchaseState?: number;
    orderId?: string;
}> {
    try {
        const auth = getAuthClient();

        const response = await androidpublisher.purchases.products.get({
            auth,
            packageName: ENV.GOOGLE_PLAY_PACKAGE_NAME,
            productId,
            token: purchaseToken,
        });

        const data = response.data;

        // purchaseState: 0 = purchased, 1 = canceled, 2 = pending
        const isValid = data.purchaseState === 0;

        return {
            isValid,
            purchaseState: data.purchaseState,
            orderId: data.orderId,
        };
    } catch (error: any) {
        console.error('❌ Google Play product validation error:', error.message);
        return { isValid: false };
    }
}

/**
 * Acknowledges a purchase (required by Google Play)
 */
export async function acknowledgePurchase(
    productId: string,
    purchaseToken: string,
    isSubscription: boolean
): Promise<boolean> {
    try {
        const auth = getAuthClient();

        if (isSubscription) {
            await androidpublisher.purchases.subscriptions.acknowledge({
                auth,
                packageName: ENV.GOOGLE_PLAY_PACKAGE_NAME,
                subscriptionId: productId,
                token: purchaseToken,
            });
        } else {
            await androidpublisher.purchases.products.acknowledge({
                auth,
                packageName: ENV.GOOGLE_PLAY_PACKAGE_NAME,
                productId,
                token: purchaseToken,
            });
        }

        console.log('✅ Purchase acknowledged:', productId);
        return true;
    } catch (error: any) {
        console.error('❌ Failed to acknowledge purchase:', error.message);
        return false;
    }
}
