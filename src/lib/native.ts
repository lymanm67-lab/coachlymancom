import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { PushNotifications } from '@capacitor/push-notifications';

export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform(); // 'ios' | 'android' | 'web'

let pushInitialized = false;

/**
 * Initialize push notifications (iOS + Android only).
 * Call once at app startup (e.g. in a root layout useEffect).
 */
export async function initPushNotifications() {
  if (!isNative || pushInitialized) return;

  const { receive, permission } = await PushNotifications.requestPermissions();
  if (receive !== 'granted' && permission !== 'granted') return;

  await PushNotifications.register();

  PushNotifications.addListener('registration', (token) => {
    // Send token to backend for Resend/Twilio pipeline integration
    console.log('[Push] token:', token.value);
  });

  PushNotifications.addListener('registrationError', (err) => {
    console.error('[Push] registration error:', err);
  });

  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    console.log('[Push] received:', notification);
  });

  PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
    console.log('[Push] action:', action);
  });

  pushInitialized = true;
}

/**
 * Listen for app state changes (background/foreground).
 */
export function listenAppState(
  onResume?: () => void,
  onPause?: () => void
) {
  if (!isNative) return () => {};

  const resumeSub = App.addListener('appStateChange', ({ isActive }) => {
    if (isActive) onResume?.();
    else onPause?.();
  });

  return () => {
    resumeSub.then((s) => s.remove());
  };
}

/**
 * Handle the hardware back button on Android.
 */
export function listenBackButton(handler: () => boolean | void) {
  if (!isNative || platform !== 'android') return () => {};

  const backSub = App.addListener('backButton', ({ canGoBack }) => {
    if (!canGoBack) {
      const handled = handler();
      if (!handled) App.exitApp();
    } else {
      // Let WebView handle navigation
    }
  });

  return () => {
    backSub.then((s) => s.remove());
  };
}
