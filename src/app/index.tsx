import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { call } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useMe } from '@/lib/useMe';

/**
 * Onboarding gate (spec 3.1): language → login → role → consents → farmer registration → home.
 * Each step redirects here when done, and this screen decides what comes next.
 */
export default function Index() {
  const { hydrated, language, accessToken } = useSession();
  const me = useMe();
  const consents = useQuery({
    queryKey: ['consents'],
    queryFn: () => call((c) => c.GET('/api/v1/consents')),
    enabled: !!accessToken,
  });

  if (!hydrated) return <Loading />;
  if (!language) return <Redirect href="/language" />;
  if (!accessToken) return <Redirect href="/login" />;
  if (me.isPending || consents.isPending) return <Loading />;
  if (me.isError || !me.data) return <Redirect href="/login" />;

  const user = me.data;
  if (!user.role) return <Redirect href="/role" />;
  if ((consents.data?.length ?? 0) === 0) return <Redirect href="/consents" />;
  if (user.role === 'FARMER' && !user.registrationComplete) return <Redirect href="/farmer-profile" />;
  return <Redirect href={user.role === 'EXPERT' ? '/expert' : '/farmer'} />;
}

function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
