import { useTranslation } from 'react-i18next';
import { Button } from 'react-native-paper';
import { useLogout } from '@/lib/useLogout';

/** `label` replaces "Log out", e.g. "Back to login" on the registration screens. */
export function LogoutButton({ label }: { label?: string }) {
  const { t } = useTranslation();
  const logout = useLogout();
  return <Button onPress={logout}>{label ?? t('common.logout')}</Button>;
}
