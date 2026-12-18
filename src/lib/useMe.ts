import { useQuery, useQueryClient } from '@tanstack/react-query';
import { call, type Schemas } from './api';
import { useSession } from './session';

export type Me = Schemas['MeResponse'];

export const ME_KEY = ['me'] as const;

/** The signed-in account. Disabled while logged out. */
export function useMe() {
  const accessToken = useSession((s) => s.accessToken);
  return useQuery({
    queryKey: ME_KEY,
    queryFn: () => call((c) => c.GET('/api/v1/me')),
    enabled: !!accessToken,
  });
}

export function useSetMe() {
  const client = useQueryClient();
  return (me: Me) => client.setQueryData(ME_KEY, me);
}
