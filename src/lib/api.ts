import { ApiError, createApiClient, unwrap, type Schemas } from '@/api/client';
import { API_URL } from './config';
import { useSession } from './session';

export { ApiError, unwrap };
export type { Schemas };

const baseClient = createApiClient({
  baseUrl: API_URL,
  getAccessToken: () => useSession.getState().accessToken,
  language: () => useSession.getState().language ?? 'en',
});

/** Work without a login. The server refuses any request carrying an expired token, even to these. */
const PUBLIC_PATHS = ['/api/v1/auth/otp/request', '/api/v1/auth/otp/verify', '/api/v1/auth/refresh'];

baseClient.use({
  onRequest({ schemaPath, request }) {
    if (PUBLIC_PATHS.includes(schemaPath)) request.headers.delete('Authorization');
    return request;
  },
});

let refreshing: Promise<boolean> | null = null;

/**
 * Exchanges the refresh token for new tokens. Concurrent callers share one request, because the
 * server rotates the refresh token on every use.
 */
export function refreshTokens(): Promise<boolean> {
  if (!refreshing) {
    refreshing = (async () => {
      const refreshToken = useSession.getState().refreshToken;
      if (!refreshToken) return false;
      const result = await baseClient.POST('/api/v1/auth/refresh', { body: { refreshToken } });
      if (result.data) {
        await useSession.getState().setTokens(result.data);
        return true;
      }
      if (result.response.status === 401 || result.response.status === 403) {
        await useSession.getState().clear();
      }
      return false;
    })().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

/**
 * Runs an API call; on 401 refreshes the access token once and retries.
 * Usage: const me = await call((c) => c.GET('/api/v1/me'));
 */
export async function call<T>(
  request: (client: typeof baseClient) => Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  let result = await request(baseClient);
  if (result.response.status === 401 && (await refreshTokens())) {
    result = await request(baseClient);
  }
  return unwrap(result);
}

export const api = baseClient;
