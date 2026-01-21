import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface ErrorLog {
    errorMessage: string;
    errorCode?: string;
    errorStack?: string;
    context: string;
    userAgent?: string;
    timestamp?: any;
    userId?: string;
    additionalData?: any;
}

export const logErrorToDatabase = async (error: any, context: string, userId?: string, additionalData?: any) => {
    try {
        const errorLog: ErrorLog = {
            errorMessage: error?.message || 'Unknown error',
            errorCode: error?.code || error?.name || 'UNKNOWN',
            errorStack: error?.stack || '',
            context,
            userAgent: navigator?.userAgent || 'Unknown',
            timestamp: serverTimestamp(),
            userId: userId || 'anonymous',
            additionalData: additionalData || {}
        };

        // Adiciona informações específicas do Firebase Auth
        if (error?.code?.startsWith('auth/')) {
            errorLog.additionalData = {
                ...errorLog.additionalData,
                firebaseAuthError: true,
                authErrorCode: error.code
            };
        }

        await addDoc(collection(db, 'erros'), errorLog);
        console.log('Error logged to database:', errorLog);
    } catch (logError) {
        // Se falhar ao logar, apenas console.error para não criar loop
        console.error('Failed to log error to database:', logError);
    }
};

export const logLoginError = async (error: any, method: 'google' | 'email', email?: string) => {
    await logErrorToDatabase(error, `login_${method}`, undefined, {
        loginMethod: method,
        email: email || 'not_provided',
        isMobile: /Mobile|Android|iPhone/i.test(navigator.userAgent),
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight
    });
};
