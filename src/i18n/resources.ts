import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';

/**
 * UI strings for the app. English is the source of truth for keys; scripts/check-i18n-keys.ts
 * fails CI if another language is missing a key.
 * To add a language: create locales/<code>.json, add it below and to SUPPORTED_LANGUAGES, and add
 * the code to Languages.PATTERN in agrixpert-api (sign-in is rejected otherwise).
 * New API error codes from agrixpert-api need an errors.<CODE> entry in every locale.
 */
export const resources = {
  en: { translation: en },
  hi: { translation: hi },
  mr: { translation: mr },
} as const;

export const SUPPORTED_LANGUAGES = [
  { code: 'en', nativeName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी' },
  { code: 'mr', nativeName: 'मराठी' },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

/** API error codes (problem+json "code") map to errors.<CODE>; unknown codes fall back to errors.GENERIC. */
export function errorKey(code: string | undefined): string {
  return code && code in en.errors ? `errors.${code}` : 'errors.GENERIC';
}
