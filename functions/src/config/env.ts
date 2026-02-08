/**
 * ⚙️ Environment Configuration
 * 
 * Centraliza todas as variáveis de ambiente necessárias para o backend.
 * Todas as chaves devem estar no .env.local
 */

export const ENV = {
    // Firebase
    FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || '',
    FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || '',
    FIREBASE_PRIVATE_KEY: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),

    // Google Play Billing
    GOOGLE_PLAY_PACKAGE_NAME: process.env.GOOGLE_PLAY_PACKAGE_NAME || '',
    GOOGLE_PLAY_SERVICE_ACCOUNT_JSON: process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON || '',

    // Apple In-App Purchase
    APPLE_BUNDLE_ID: process.env.APPLE_BUNDLE_ID || '',
    APPLE_ISSUER_ID: process.env.APPLE_ISSUER_ID || '',
    APPLE_KEY_ID: process.env.APPLE_KEY_ID || '',
    APPLE_PRIVATE_KEY: (process.env.APPLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),

    // Node Environment
    NODE_ENV: process.env.NODE_ENV || 'development',
};

/**
 * Valida se todas as variáveis críticas estão configuradas
 */
export function validateEnv(): void {
    const errors: string[] = [];

    if (!ENV.FIREBASE_PROJECT_ID) errors.push('FIREBASE_PROJECT_ID is missing');
    if (!ENV.FIREBASE_CLIENT_EMAIL) errors.push('FIREBASE_CLIENT_EMAIL is missing');
    if (!ENV.FIREBASE_PRIVATE_KEY) errors.push('FIREBASE_PRIVATE_KEY is missing');

    if (!ENV.GOOGLE_PLAY_PACKAGE_NAME) errors.push('GOOGLE_PLAY_PACKAGE_NAME is missing');
    if (!ENV.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON) errors.push('GOOGLE_PLAY_SERVICE_ACCOUNT_JSON is missing');

    if (!ENV.APPLE_BUNDLE_ID) errors.push('APPLE_BUNDLE_ID is missing');
    if (!ENV.APPLE_ISSUER_ID) errors.push('APPLE_ISSUER_ID is missing');
    if (!ENV.APPLE_KEY_ID) errors.push('APPLE_KEY_ID is missing');
    if (!ENV.APPLE_PRIVATE_KEY) errors.push('APPLE_PRIVATE_KEY is missing');

    if (errors.length > 0) {
        console.error('❌ CRITICAL: Missing environment variables:');
        errors.forEach(err => console.error(`   - ${err}`));
        throw new Error('Environment validation failed');
    }

    console.log('✅ Environment variables validated successfully');
}
