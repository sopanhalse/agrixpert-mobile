import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { call, type Schemas } from './api';
import { useSession } from './session';

export type MyExpert = Schemas['MyExpertResponse'];
export type ExpertProfileRequest = Schemas['ExpertProfileRequest'];
export type Specialization = Schemas['SpecializationResponse'];
export type DocumentType = Schemas['AddDocumentRequest']['type'];
export type VerificationStatus = MyExpert['status'];

export const expertKeys = {
  me: ['expert', 'me'] as const,
  specializations: ['specializations'] as const,
};

/** Document types in display order. GOVERNMENT_ID and EDUCATION are needed before submitting. */
export const DOCUMENT_TYPES = [
  'GOVERNMENT_ID',
  'EDUCATION',
  'PROFESSIONAL_CERTIFICATE',
  'ORGANIZATION_AFFILIATION',
] as const satisfies readonly DocumentType[];

export const REQUIRED_DOCUMENTS: readonly DocumentType[] = ['GOVERNMENT_ID', 'EDUCATION'];

/**
 * Languages an expert can offer, by native name so every user can read them whatever the app
 * language. Farmers are matched on these in M3.
 */
export const EXPERT_LANGUAGES = [
  { code: 'hi', name: 'हिन्दी' },
  { code: 'en', name: 'English' },
  { code: 'mr', name: 'मराठी' },
  { code: 'gu', name: 'ગુજરાતી' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'മലയാളം' },
  { code: 'or', name: 'ଓଡ଼ିଆ' },
] as const;

/** The signed-in expert. Pass false while acting as a farmer: the API refuses it for that role. */
export function useMyExpert(enabled = true) {
  const loggedIn = !!useSession((s) => s.accessToken);
  return useQuery({
    queryKey: expertKeys.me,
    queryFn: () => call((c) => c.GET('/api/v1/experts/me')),
    enabled: loggedIn && enabled,
  });
}

export function useSetMyExpert() {
  const client = useQueryClient();
  return (value: MyExpert) => client.setQueryData(expertKeys.me, value);
}

export function useSpecializations() {
  const loggedIn = !!useSession((s) => s.accessToken);
  return useQuery({
    queryKey: expertKeys.specializations,
    queryFn: () => call((c) => c.GET('/api/v1/specializations')),
    enabled: loggedIn,
    staleTime: 24 * 60 * 60 * 1000,
  });
}

/** Name from a per-language map in the app language, falling back to English. */
export function useLocalName() {
  const { i18n } = useTranslation();
  return (names: Record<string, string>) => names[i18n.language] ?? names.en ?? Object.values(names)[0] ?? '';
}
