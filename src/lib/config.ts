/**
 * API base URL. Set EXPO_PUBLIC_API_URL per environment (EAS build profiles set it for staging/prod).
 * Local default: the Android emulator reaches the host machine at 10.0.2.2; the web build
 * runs on the same PC, so it uses localhost.
 */
import { Platform } from 'react-native';

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === 'web' ? 'http://localhost:8080' : 'http://10.0.2.2:8080');

/** Bump when consent wording changes; it is stored with every consent record. */
export const CONSENT_POLICY_VERSION = '2026-11-draft';
