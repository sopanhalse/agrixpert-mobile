import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/i18n/resources';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { call } from '@/lib/api';
import i18n from '@/lib/i18n';
import { useSession } from '@/lib/session';

/** First launch: pick English or Hindi. Each option is labelled in its own script. */
export default function LanguageScreen() {
  const { t } = useTranslation();
  const { setLanguage, accessToken } = useSession();

  async function choose(code: string) {
    await setLanguage(code);
    await i18n.changeLanguage(code);
    if (accessToken) {
      call((c) => c.PATCH('/api/v1/me', { body: { language: code } })).catch(() => undefined);
    }
    router.replace('/');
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
