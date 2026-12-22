import { errorKey } from '@/i18n/resources';
import type { TFunction } from 'i18next';
import { ApiError } from './api';
import { PhotoUnreadableError } from './upload';

/** Turns any thrown error into a translated message for the user. */
export function errorMessage(t: TFunction, error: unknown): string {
  if (error instanceof ApiError) {
    return t(errorKey(error.problem.code), error.problem as Record<string, unknown>);
  }
  if (error instanceof PhotoUnreadableError) {
    return t('photo.unreadable');
  }
  if (error instanceof TypeError) {
    return t('errors.NETWORK'); // fetch throws TypeError when there is no connection
  }
  return t('errors.GENERIC');
}
