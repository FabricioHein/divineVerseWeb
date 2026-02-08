/**
 * 💳 In-App Purchase Service (Mobile)
 * 
 * Serviço para gerenciar compras nativas no app
 * Suporta Google Play Billing e Apple In-App Purchase
 * 
 * NOTA: Para produção, instale: npm install @capacitor-community/in-app-purchases
 */

import { Capacitor } from '@capacitor/core';
import { auth } from './firebase';
import { httpsCallable } from 'firebase/functions';
import { functions } from './firebase';

// Mock do plugin IAP para desenvolvimento web
// Em produção, substitua por: import { InAppPurchase2 as iap } from '@capacitor-community/in-app-purchases';
const iap: any = {
    ProductType: {
        PAID_SUBSCRIPTION: 'PAID_SUBSCRIPTION',
        CONSUMABLE: 'CONSUMABLE',
    },
    register: async () => { },
    when: () => { },
    refresh: async () => { },
    get: () => null,
    order: async () => { },
};

export interface IAPProduct {
    id: string;
    title: string;
    description: string;
    price: string;
    currency: string;
    type: 'subscription' | 'consumable' | 'non-consumable';
}

/**
 * IDs dos produtos (configure no Google Play Console e App Store Connect)
 */
export const PRODUCT_IDS = {
    MONTHLY: 'premium_monthly',
    YEARLY: 'premium_yearly',
    CREDITS_100: 'credits_pack_100',
    CREDITS_500: 'credits_pack_500',
};

class IAPService {
    private initialized = false;
    private products: IAPProduct[] = [];

    /**
     * Inicializa o serviço de IAP
     */
    async initialize(): Promise<void> {
        if (this.initialized) return;

        // Apenas em plataformas nativas
        if (!Capacitor.isNativePlatform()) {
            console.warn('⚠️ IAP: Not available on web platform');
            return;
        }

        try {
            console.log('🚀 IAP: Initializing...');

            // Registra os produtos
            const productIds = Object.values(PRODUCT_IDS);

            // Configura o plugin
            await iap.register([
                { id: PRODUCT_IDS.MONTHLY, type: iap.ProductType.PAID_SUBSCRIPTION },
                { id: PRODUCT_IDS.YEARLY, type: iap.ProductType.PAID_SUBSCRIPTION },
                { id: PRODUCT_IDS.CREDITS_100, type: iap.ProductType.CONSUMABLE },
                { id: PRODUCT_IDS.CREDITS_500, type: iap.ProductType.CONSUMABLE },
            ]);

            // Listener para quando um produto é aprovado
            iap.when('approved', async (product: any) => {
                console.log('✅ IAP: Product approved:', product.id);
                await this.handlePurchaseApproved(product);
            });

            // Listener para quando um produto é verificado
            iap.when('verified', (product: any) => {
                console.log('✅ IAP: Product verified:', product.id);
                product.finish();
            });

            // Listener para erros
            iap.when('error', (error: any) => {
                console.error('❌ IAP: Error:', error);
            });

            // Listener para quando um produto é cancelado
            iap.when('cancelled', (product: any) => {
                console.log('⚠️ IAP: Purchase cancelled:', product.id);
            });

            // Refresh da loja
            await iap.refresh();

            this.initialized = true;
            console.log('✅ IAP: Initialized successfully');
        } catch (error) {
            console.error('❌ IAP: Initialization failed:', error);
            throw error;
        }
    }

    /**
     * Carrega os produtos disponíveis
     */
    async loadProducts(): Promise<IAPProduct[]> {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!Capacitor.isNativePlatform()) {
            return this.getMockProducts();
        }

        try {
            const productIds = Object.values(PRODUCT_IDS);
            const products: IAPProduct[] = [];

            for (const productId of productIds) {
                const product = iap.get(productId);

                if (product) {
                    products.push({
                        id: product.id,
                        title: product.title || productId,
                        description: product.description || '',
                        price: product.price || '0.00',
                        currency: product.currency || 'USD',
                        type: this.getProductType(productId),
                    });
                }
            }

            this.products = products;
            return products;
        } catch (error) {
            console.error('❌ IAP: Failed to load products:', error);
            return this.getMockProducts();
        }
    }

    /**
     * Inicia uma compra
     */
    async purchase(productId: string): Promise<void> {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!Capacitor.isNativePlatform()) {
            console.warn('⚠️ IAP: Purchase not available on web');
            throw new Error('IAP not available on web platform');
        }

        try {
            console.log('🛒 IAP: Starting purchase:', productId);
            await iap.order(productId);
        } catch (error) {
            console.error('❌ IAP: Purchase failed:', error);
            throw error;
        }
    }

    /**
     * Restaura compras anteriores
     */
    async restorePurchases(): Promise<void> {
        if (!this.initialized) {
            await this.initialize();
        }

        if (!Capacitor.isNativePlatform()) {
            console.warn('⚠️ IAP: Restore not available on web');
            return;
        }

        try {
            console.log('🔄 IAP: Restoring purchases...');
            await iap.refresh();
            console.log('✅ IAP: Purchases restored');
        } catch (error) {
            console.error('❌ IAP: Restore failed:', error);
            throw error;
        }
    }

    /**
     * Processa uma compra aprovada
     */
    private async handlePurchaseApproved(product: any): Promise<void> {
        try {
            const userId = auth.currentUser?.uid;
            if (!userId) {
                throw new Error('User not authenticated');
            }

            const platform = Capacitor.getPlatform() === 'android' ? 'android' : 'ios';
            const isSubscription = this.isSubscriptionProduct(product.id);

            // Dados para validação
            const validationData: any = {
                userId,
                platform,
                productId: product.id,
                isSubscription,
            };

            // Google Play
            if (platform === 'android') {
                validationData.purchaseToken = product.transaction?.purchaseToken;
            }
            // Apple
            else {
                validationData.receipt = product.transaction?.appStoreReceipt;
                validationData.transactionId = product.transaction?.transactionId;
            }

            console.log('📤 IAP: Validating purchase with backend...');

            // Chama a Cloud Function para validar
            const validatePurchaseFn = httpsCallable(functions, 'validatePurchase');
            const result = await validatePurchaseFn(validationData);

            console.log('✅ IAP: Purchase validated:', result.data);

            // Finaliza a transação
            product.finish();
        } catch (error) {
            console.error('❌ IAP: Failed to validate purchase:', error);
            throw error;
        }
    }

    /**
     * Verifica se um produto é assinatura
     */
    private isSubscriptionProduct(productId: string): boolean {
        return productId === PRODUCT_IDS.MONTHLY || productId === PRODUCT_IDS.YEARLY;
    }

    /**
     * Retorna o tipo do produto
     */
    private getProductType(productId: string): 'subscription' | 'consumable' | 'non-consumable' {
        if (this.isSubscriptionProduct(productId)) {
            return 'subscription';
        }
        return 'consumable';
    }

    /**
     * Retorna produtos mock para desenvolvimento web
     */
    private getMockProducts(): IAPProduct[] {
        return [
            {
                id: PRODUCT_IDS.MONTHLY,
                title: 'Premium Monthly',
                description: 'Monthly premium subscription',
                price: '$9.99',
                currency: 'USD',
                type: 'subscription',
            },
            {
                id: PRODUCT_IDS.YEARLY,
                title: 'Premium Yearly',
                description: 'Yearly premium subscription (save 40%)',
                price: '$59.99',
                currency: 'USD',
                type: 'subscription',
            },
            {
                id: PRODUCT_IDS.CREDITS_100,
                title: '100 Credits',
                description: 'Pack of 100 credits',
                price: '$4.99',
                currency: 'USD',
                type: 'consumable',
            },
        ];
    }
}

export const iapService = new IAPService();
