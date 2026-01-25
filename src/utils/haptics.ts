import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';

const isNative = Capacitor.isNativePlatform();

export const haptics = {
  impact: async (style: ImpactStyle = ImpactStyle.Medium) => {
    if (!isNative) return;
    try {
      await Haptics.impact({ style });
    } catch (e) {
      // Ignore errors
    }
  },
  
  notification: async (type: NotificationType = NotificationType.Success) => {
    if (!isNative) return;
    try {
      await Haptics.notification({ type });
    } catch (e) {
      // Ignore errors
    }
  },

  selection: async () => {
    if (!isNative) return;
    try {
      await Haptics.selectionStart();
      await Haptics.selectionChanged();
      await Haptics.selectionEnd();
    } catch (e) {
      // Ignore errors
    }
  },
  
  vibrate: async (duration: number = 200) => {
      if (!isNative) return;
      try {
          await Haptics.vibrate({ duration });
      } catch (e) {
          // ignore
      }
  }
};
