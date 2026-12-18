import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

/** Small key-value storage on the device. Tokens live only in the encrypted SecureStore. */
const KEYS = {
  accessToken: 'ax.accessToken',
  refreshToken: 'ax.refreshToken',
  language: 'ax.language',
  deviceId: 'ax.deviceId',
} as const;

export const storage = {
  get: (key: keyof typeof KEYS) => SecureStore.getItemAsync(KEYS[key]),
  set: (key: keyof typeof KEYS, value: string) => SecureStore.setItemAsync(KEYS[key], value),
  remove: (key: keyof typeof KEYS) => SecureStore.deleteItemAsync(KEYS[key]),
};

/** Stable per-install ID used for per-device sessions and OTP rate limits. */
export async function getDeviceId(): Promise<string> {
  const existing = await storage.get('deviceId');
  if (existing) return existing;
  const id = Crypto.randomUUID();
  await storage.set('deviceId', id);
  return id;
}
