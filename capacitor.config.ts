import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.divineverse.app',
  appName: 'divineverse',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    CapacitorHttp: {
      enabled: true
    },
    GoogleAuth: {
      scopes: ['profile', 'email'],
      serverClientId: '539093496752-46d891a528df0e5bb7dc75.apps.googleusercontent.com', // Web Client ID
      forceCodeForRefreshToken: true,
    }
  }
};

export default config;
