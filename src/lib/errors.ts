import { errorKey } from '@/i18n/resources';
import type { TFunction } from 'i18next';
import { ApiError } from './api';
import { PhotoUnreadableError } from './upload';

/**
 * Labels for the request fields the API can reject, by the last part of the field's path
 * (`qualifications[0].yearCompleted` → `yearCompleted`).
 */
const FIELD_LABELS: Record<string, string> = {
  name: 'farmerProfile.name',
  email: 'farmerProfile.email',
  state: 'farmerProfile.state',
  district: 'farmerProfile.district',
  taluka: 'farmerProfile.taluka',
  village: 'farmerProfile.village',
  experienceYears: 'farmerProfile.experience',
  yearsExperience: 'expertProfile.years',
  bio: 'expertProfile.bio',
  organization: 'expertProfile.organization',
  languages: 'expertProfile.languages',
  specializationIds: 'expertProfile.specializations',
  cropIds: 'expertProfile.crops',
  qualifications: 'expertProfile.qualifications',
  degree: 'expertProfile.degree',
  institution: 'expertProfile.institution',
  yearCompleted: 'expertProfile.year',
};

/** "Please check: Email, Year completed" for a VALIDATION_FAILED, or null if no field is known. */
function fieldsMessage(t: TFunction, fields: unknown): string | null {
  if (!fields || typeof fields !== 'object') return null;
  const labels = Object.keys(fields)
    .map((path) => FIELD_LABELS[path.split('.').pop()!.replace(/\[\d+\]$/, '')])
    .filter((key): key is string => !!key)
    .map((key) => t(key));
  return labels.length ? t('errors.CHECK_FIELDS', { fields: [...new Set(labels)].join(', ') }) : null;
}

/** Turns any thrown error into a translated message for the user. */
export function errorMessage(t: TFunction, error: unknown): string {
  if (error instanceof ApiError && error.problem.code === 'VALIDATION_FAILED') {
    const named = fieldsMessage(t, (error.problem as Record<string, unknown>).fields);
    if (named) return named;
  }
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
