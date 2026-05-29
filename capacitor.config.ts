import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.prj5df1ead5ecbf4aa88148a4fe5c89c565',
  appName: 'coachlymancom',
  webDir: 'dist',
  server: {
    url: 'https://5df1ead5-ecbf-4aa8-8148-a4fe5c89c565.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  ios: {
    contentInset: 'always',
    allowsLinkPreview: false,
    scrollEnabled: true,
    limitsNavigationsToAppBoundDomains: false,
  },
  android: {
    allowMixedContent: true,
    webContentsDebuggingEnabled: true,
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['alert', 'sound', 'badge'],
    },
  },
};

export default config;
