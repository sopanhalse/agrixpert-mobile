import { create } from 'zustand';
import { storage } from './storage';

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

interface SessionState {
  hydrated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  language: string | null;
  hydrate: () => Promise<void>;
  setTokens: (tokens: Tokens) => Promise<void>;
  setLanguage: (language: string) => Promise<void>;
  clear: () => Promise<void>;
}

/** Auth tokens and language, loaded from SecureStore at startup. */
export const useSession = create<SessionState>((set) => ({
  hydrated: false,
  accessToken: null,
  refreshToken: null,
  language: null,

  async hydrate() {
    const [accessToken, refreshToken, language] = await Promise.all([
      storage.get('accessToken'),
      storage.get('refreshToken'),
      storage.get('language'),
    ]);
    set({ accessToken, refreshToken, language, hydrated: true });
  },

  async setTokens({ accessToken, refreshToken }) {
    await Promise.all([storage.set('accessToken', accessToken), storage.set('refreshToken', refreshToken)]);
    set({ accessToken, refreshToken });
  },

  async setLanguage(language) {
    await storage.set('language', language);
    set({ language });
  },

  async clear() {
    await Promise.all([storage.remove('accessToken'), storage.remove('refreshToken')]);
    set({ accessToken: null, refreshToken: null });
  },
}));
