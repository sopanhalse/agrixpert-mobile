import { call } from '@/lib/api';
import i18n from '@/lib/i18n';
import { useSession } from '@/lib/session';

/** Switches the app's language, and saves it to the account when logged in. */
export function useChangeLanguage() {
  const { setLanguage, accessToken } = useSession();

  return async function changeLanguage(code: string) {
    await setLanguage(code);
    await i18n.changeLanguage(code);
    if (accessToken) {
      call((c) => c.PATCH('/api/v1/me', { body: { language: code } })).catch(() => undefined);
    }
  };
}
