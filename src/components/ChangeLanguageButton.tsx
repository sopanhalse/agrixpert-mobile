import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from 'react-native-paper';

/** Opens the language screen. The icon helps someone who cannot read the current language. */
export function ChangeLanguageButton() {
  const { t } = useTranslation();
  return (
    <Button icon="translate" onPress={() => router.push('/language')}>
      {t('common.changeLanguage')}
    </Button>
  );
}
