import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { call, type Schemas } from './api';
import { useSession } from './session';

export type PublicExpert = Schemas['PublicExpertResponse'];
export type Availability = PublicExpert['availability'];
export type WorkingDay = Schemas['WorkingDay'];

export const AVAILABILITIES = ['AVAILABLE', 'BUSY', 'OFFLINE'] as const satisfies readonly Availability[];

/** Colour and icon of each status; always shown with its name. */
export const AVAILABILITY_LOOK: Record<Availability, { icon: string; color: string }> = {
  AVAILABLE: { icon: 'check-circle', color: '#2E7D32' },
  BUSY: { icon: 'clock-outline', color: '#A15C00' },
  OFFLINE: { icon: 'moon-waning-crescent', color: '#51604F' },
};

/** Filters leave experts out; `match` only decides who comes first. */
export interface ExpertQuery {
  specializationId?: string;
  cropId?: string;
  language?: string;
  state?: string;
  district?: string;
  availableNow?: boolean;
  minRating?: number;
  minExperience?: number;
  matchCropId?: string;
  matchSpecializationId?: string;
  matchLanguage?: string;
}

const PAGE = 20;

function useLoggedIn() {
  return !!useSession((s) => s.accessToken);
}

/** Verified experts, best match first, loaded a page at a time. */
export function useExperts(query: ExpertQuery, enabled = true) {
  return useInfiniteQuery({
    queryKey: ['experts', 'search', query],
    queryFn: ({ pageParam }) =>
      call((c) => c.GET('/api/v1/experts', { params: { query: { ...query, limit: PAGE, offset: pageParam } } })),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => (last.length === PAGE ? pages.length * PAGE : undefined),
    enabled: useLoggedIn() && enabled,
  });
}

export function useExpert(expertId: string) {
  return useQuery({
    queryKey: ['experts', 'one', expertId],
    queryFn: () => call((c) => c.GET('/api/v1/experts/{expertId}', { params: { path: { expertId } } })),
    enabled: useLoggedIn() && !!expertId,
  });
}

export function useRanking() {
  return useQuery({
    queryKey: ['experts', 'ranking'],
    queryFn: () => call((c) => c.GET('/api/v1/experts/ranking')),
    enabled: useLoggedIn(),
  });
}
