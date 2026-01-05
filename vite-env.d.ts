/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_STRIPE_PUBLIC_KEY: string
    readonly VITE_STRIPE_PRICE_MONTHLY: string
    readonly VITE_STRIPE_PRICE_ANNUAL: string
    readonly VITE_STRIPE_PORTAL_URL: string
    // more env variables...
}

interface ImportMeta {
    readonly env: ImportMetaEnv
}
