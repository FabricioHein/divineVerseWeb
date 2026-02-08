/**
 * 🍎 Apple In-App Purchase Service
 * 
 * Serviço para validação de compras da Apple usando a App Store Server API.
 * Valida receipts e gerencia assinaturas.
 */

import * as jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

const APPLE_PRODUCTION_URL = 'https://api.storekit.itunes.apple.com';
const APPLE_SANDBOX_URL = 'https://api.storekit-sandbox.itunes.apple.com';

/**
 * Gera um JWT token para autenticação com a Apple
 */
function generateAppleJWT(): string {
    const now = Math.floor(Date.now() / 1000);

    const payload = {
        iss: ENV.APPLE_ISSUER_ID,
        iat: now,
        exp: now + 3600, // 1 hour
        aud: 'appstoreconnect-v1',
        bid: ENV.APPLE_BUNDLE_ID,
    };

    return jwt.sign(payload, ENV.APPLE_PRIVATE_KEY, {
        algorithm: 'ES256',
        keyid: ENV.APPLE_KEY_ID,
    });
}

/**
 * Valida um receipt da Apple
 */
export async function validateReceipt(
    receiptData: string,
    isProduction: boolean = true
): Promise<{
    isValid: boolean;
    expiresDate?: number;
    productId?: string;
    transactionId?: string;
    originalTransactionId?: string;
}> {
    try {
        const url = isProduction ? APPLE_PRODUCTION_URL : APPLE_SANDBOX_URL;
        const token = generateAppleJWT();

        // Usando a App Store Server API v1
        const response = await fetch(`${url}/inApps/v1/transactions/${receiptData}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            console.error('❌ Apple validation failed:', response.status, response.statusText);
            return { isValid: false };
        }

        const data = await response.json();

        // Decodifica o signedTransaction (é um JWT)
        const decoded: any = jwt.decode(data.signedTransaction);

        if (!decoded) {
            return { isValid: false };
        }

        return {
            isValid: true,
            expiresDate: decoded.expiresDate,
            productId: decoded.productId,
            transactionId: decoded.transactionId,
            originalTransactionId: decoded.originalTransactionId,
        };
    } catch (error: any) {
        console.error('❌ Apple validation error:', error.message);

        // Se falhar em produção, tenta sandbox
        if (isProduction) {
            console.log('🔄 Retrying with sandbox...');
            return validateReceipt(receiptData, false);
        }

        return { isValid: false };
    }
}

/**
 * Verifica o status de uma assinatura usando o originalTransactionId
 */
export async function getSubscriptionStatus(
    originalTransactionId: string,
    isProduction: boolean = true
): Promise<{
    isActive: boolean;
    expiresDate?: number;
    autoRenewStatus?: boolean;
}> {
    try {
        const url = isProduction ? APPLE_PRODUCTION_URL : APPLE_SANDBOX_URL;
        const token = generateAppleJWT();

        const response = await fetch(
            `${url}/inApps/v1/subscriptions/${originalTransactionId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        if (!response.ok) {
            return { isActive: false };
        }

        const data = await response.json();
        const lastTransaction = data.data?.[0]?.lastTransactions?.[0];

        if (!lastTransaction) {
            return { isActive: false };
        }

        const decoded: any = jwt.decode(lastTransaction.signedTransaction);
        const now = Date.now();
        const expiresDate = decoded.expiresDate || 0;

        return {
            isActive: expiresDate > now,
            expiresDate,
            autoRenewStatus: decoded.autoRenewStatus === 1,
        };
    } catch (error: any) {
        console.error('❌ Apple subscription status error:', error.message);
        return { isActive: false };
    }
}

/**
 * Processa notificações de servidor da Apple (Server-to-Server Notifications)
 */
export async function processAppleNotification(signedPayload: string): Promise<{
    notificationType: string;
    subtype?: string;
    transactionId?: string;
    originalTransactionId?: string;
    expiresDate?: number;
}> {
    try {
        // O signedPayload é um JWT assinado pela Apple
        const decoded: any = jwt.decode(signedPayload);

        if (!decoded || !decoded.data) {
            throw new Error('Invalid signed payload');
        }

        const { notificationType, subtype, signedTransactionInfo } = decoded.data;

        // Decodifica a transação
        const transaction: any = jwt.decode(signedTransactionInfo);

        return {
            notificationType,
            subtype,
            transactionId: transaction?.transactionId,
            originalTransactionId: transaction?.originalTransactionId,
            expiresDate: transaction?.expiresDate,
        };
    } catch (error: any) {
        console.error('❌ Failed to process Apple notification:', error.message);
        throw error;
    }
}
