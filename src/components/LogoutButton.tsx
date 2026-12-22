import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button } from 'react-native-paper';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { persister } from '@/lib/queryClient';
import { useSession } from '@/lib/session';

/** `label` replaces "Log out", e.g. "Back to login" on the registration screens. */
export function LogoutButton({ label }: { label?: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const clear = useSession((s) => s.clear);

  async function logout() {
    await api.POST('/api/v1/auth/logout', { body: { allDevices: false } }).catch(() => undefined);
    await clear();
    // Shared phones are common: remove this farmer's cached farms and photos links from the device.
    queryClient.clear();
    await persister.removeClient();
    router.replace('/');
  }

  return <Button onPress={logout}>{label ?? t('common.logout')}</Button>;
}
