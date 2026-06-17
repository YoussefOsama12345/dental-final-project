import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { STORAGE_KEYS } from '@/constants/api';
import ar from './locales/ar.json';
import en from './locales/en.json';

const getStoredLanguage = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
  } catch {
    return null;
  }
};

const getDeviceLanguage = (): string => {
  const locales = Localization.getLocales();
  const tag = locales?.[0]?.languageTag ?? 'en';
  return tag.startsWith('ar') ? 'ar' : 'en';
};

export const initI18n = async (): Promise<void> => {
  const stored = await getStoredLanguage();
  const lng = stored ?? getDeviceLanguage();

  await i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      ar: { translation: ar },
    },
    lng,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    compatibilityJSON: 'v4',
  });
};

export default i18n;
