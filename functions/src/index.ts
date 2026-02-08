/**
 * 🔥 Firebase Cloud Functions - Main Entry Point
 * 
 * Exporta todas as Cloud Functions do projeto.
 */

import * as admin from 'firebase-admin';
import { validateEnv } from './config/env';

// Inicializa o Firebase Admin
admin.initializeApp();

// Valida variáveis de ambiente
try {
    validateEnv();
} catch (error) {
    console.error('⚠️ Environment validation failed, but continuing...');
}

// ===== HANDLERS =====
export { validatePurchase } from './handlers/validatePurchase';

// ===== WEBHOOKS =====
export { googlePlayWebhook, appleWebhook } from './webhooks/index';
