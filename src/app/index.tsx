import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { call } from '@/lib/api';
import { useMyExpert } from '@/lib/expertData';
import { useSession } from '@/lib/session';
import { useMe } from '@/lib/useMe';

/**
 * Onboarding gate (spec 3.1): language → login with a role → consents → registration for
 * that role, the first time → that role's home.
 * Each step redirects here when done, and this screen decides what comes next.
 */
export default function Index() {
  const { hydrated, language, accessToken } = useSession();
  const me = useMe();
  const isExpert = me.data?.role === 'EXPERT';
  const expert = useMyExpert(isExpert);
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
  // Only a login from an older app version can lack a role: log in again and choose one.
  if (!user.role) return <Redirect href="/login" />;
  if ((consents.data?.length ?? 0) === 0) return <Redirect href="/consents" />;
  if (user.role === 'FARMER' && !user.registrationComplete) return <Redirect href="/farmer-registration" />;
  if (!isExpert) return <Redirect href="/farmer" />;
  if (expert.isPending) return <Loading />;
  // On an error, the expert home shows it with a retry button.
  if (expert.data && !expert.data.profile) return <Redirect href="/expert-registration" />;
  return <Redirect href="/expert" />;
}

function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
