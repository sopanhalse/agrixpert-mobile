/**
 * Web version of storage.ts. SecureStore does not exist in browsers, so values live in
 * localStorage (readable by any script on the page: keep the web build free of third-party scripts).
 */
const KEYS = {
  accessToken: 'ax.accessToken',
  refreshToken: 'ax.refreshToken',
  language: 'ax.language',
  deviceId: 'ax.deviceId',
} as const;

export const storage = {
  get: async (key: keyof typeof KEYS) => window.localStorage.getItem(KEYS[key]),
  set: async (key: keyof typeof KEYS, value: string) => window.localStorage.setItem(KEYS[key], value),
  remove: async (key: keyof typeof KEYS) => window.localStorage.removeItem(KEYS[key]),
};

/** Stable per-browser ID used for per-device sessions and OTP rate limits. */
export async function getDeviceId(): Promise<string> {
  const existing = await storage.get('deviceId');
  if (existing) return existing;
  const id = crypto.randomUUID();
  await storage.set('deviceId', id);
  return id;
}
