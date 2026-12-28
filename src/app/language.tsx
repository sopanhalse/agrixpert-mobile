import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/i18n/resources';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import i18n from '@/lib/i18n';
import { useChangeLanguage } from '@/lib/useChangeLanguage';

/** First launch, or later from a home screen: pick English, Hindi or Marathi. Each option is labelled in its own script. */
export default function LanguageScreen() {
  const { t } = useTranslation();
  const changeLanguage = useChangeLanguage();

  async function choose(code: string) {
    await changeLanguage(code);
    // Opened from a home screen: go back to it. On first launch: continue onboarding.
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <Screen title={t('language.title')} subtitle={t('language.subtitle')}>
      {SUPPORTED_LANGUAGES.map((lang) => (
        <BigButton
          key={lang.code}
          mode={i18n.language === lang.code ? 'contained' : 'outlined'}
          onPress={() => choose(lang.code)}
        >
          {lang.nativeName}
        </BigButton>
      ))}
    </Screen>
  );
}
