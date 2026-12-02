import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './en.json';
import hi from './hi.json';
import gu from './gu.json';

export const LANGUAGE_KEY = 'app_language';

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    gu: { translation: gu },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

AsyncStorage.getItem(LANGUAGE_KEY)
  .then((saved) => {
    if (saved && ['en', 'hi', 'gu'].includes(saved)) {
      i18n.changeLanguage(saved);
    }
  })
  .catch(() => {});

export const setAppLanguage = async (langCode) => {
  await i18n.changeLanguage(langCode);
  await AsyncStorage.setItem(LANGUAGE_KEY, langCode).catch(() => {});
};

export default i18n;
