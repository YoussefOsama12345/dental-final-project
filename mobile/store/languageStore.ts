import { STORAGE_KEYS } from '@/constants/api';
import { reloadApp } from '@/utils/reload';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import i18n from '@/i18n';
import { I18nManager } from 'react-native';
import { create } from 'zustand';

export type AppLanguage = 'en' | 'ar';

interface LanguageState {
  language: AppLanguage;
  isRTL: boolean;
  isInitialized: boolean;
  setLanguage: (lang: AppLanguage) => Promise<void>;
  initialize: () => Promise<void>;
}

const getDeviceLanguage = (): AppLanguage => {
  const locales = Localization.getLocales();
  const tag = locales?.[0]?.languageTag ?? 'en';
  return tag.startsWith('ar') ? 'ar' : 'en';
};

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: 'en',
  isRTL: false,
  isInitialized: false,

  initialize: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
      const lang: AppLanguage = stored === 'ar' || stored === 'en' ? stored : getDeviceLanguage();

      const shouldBeRTL = lang === 'ar';

      await i18n.changeLanguage(lang);

      if (I18nManager.isRTL !== shouldBeRTL) {
        I18nManager.allowRTL(shouldBeRTL);
        I18nManager.forceRTL(shouldBeRTL);
        await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
        set({ language: lang, isRTL: shouldBeRTL, isInitialized: true });
        await reloadApp();
        return;
      }

      set({ language: lang, isRTL: shouldBeRTL, isInitialized: true });
    } catch {
      set({ isInitialized: true });
    }
  },

  setLanguage: async (lang: AppLanguage) => {
    const shouldBeRTL = lang === 'ar';
    const currentRTL = get().isRTL;

    await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
    await i18n.changeLanguage(lang);
    set({ language: lang, isRTL: shouldBeRTL });

    if (currentRTL !== shouldBeRTL) {
      I18nManager.allowRTL(shouldBeRTL);
      I18nManager.forceRTL(shouldBeRTL);
      await reloadApp();
    }
  },
}));
