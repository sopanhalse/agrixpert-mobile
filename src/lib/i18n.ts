import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import { DEFAULT_LANGUAGE, resources, SUPPORTED_LANGUAGES } from '@/i18n/resources';

const deviceLanguage = getLocales()[0]?.languageCode ?? DEFAULT_LANGUAGE;
const initial = SUPPORTED_LANGUAGES.some((l) => l.code === deviceLanguage) ? deviceLanguage : DEFAULT_LANGUAGE;

i18n.use(initReactI18next).init({
  resources,
  lng: initial,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
});

export default i18n;
