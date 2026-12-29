import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { clearDraft } from '@/lib/problemDraft';
import { persister } from '@/lib/queryClient';
import { useSession } from '@/lib/session';

/** Logs out on the server and clears this device, then returns to the login page. */
export function useLogout() {
  const queryClient = useQueryClient();
  const clear = useSession((s) => s.clear);

  return async function logout() {
    await api.POST('/api/v1/auth/logout', { body: { allDevices: false } }).catch(() => undefined);
    await clear();
    // Shared phones are common: remove this farmer's cached farms and photos links from the device.
    queryClient.clear();
    clearDraft();
    await persister.removeClient();
    router.replace('/');
  };
}
