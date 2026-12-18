import { useState } from 'react';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Card, HelperText, Text } from 'react-native-paper';
import { useQueryClient } from '@tanstack/react-query';
import { Screen } from '@/components/Screen';
import { call, refreshTokens } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { ME_KEY } from '@/lib/useMe';

type Role = 'FARMER' | 'EXPERT';

/** One-time role choice; the login decides the experience from then on (spec section 1). */
export default function RoleScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<Role | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(role: Role) {
    setBusy(role);
    setError(null);
    try {
      await call((c) => c.POST('/api/v1/me/role', { body: { role } }));
      await refreshTokens(); // new access token carries the role claim
      await queryClient.invalidateQueries({ queryKey: ME_KEY });
      router.replace('/');
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen title={t('role.title')} subtitle={t('role.fixedNote')}>
      <RoleCard
        icon="🌾"
        title={t('role.farmer')}
        hint={t('role.farmerHint')}
        onPress={() => choose('FARMER')}
        disabled={busy !== null}
      />
      <RoleCard
        icon="🎓"
        title={t('role.expert')}
        hint={t('role.expertHint')}
        onPress={() => choose('EXPERT')}
        disabled={busy !== null}
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}

function RoleCard(props: { icon: string; title: string; hint: string; onPress: () => void; disabled: boolean }) {
  return (
    <Card mode="outlined" onPress={props.onPress} disabled={props.disabled}>
      <Card.Content style={{ gap: 6, paddingVertical: 16 }}>
        <Text style={{ fontSize: 40 }}>{props.icon}</Text>
        <Text variant="titleLarge">{props.title}</Text>
        <Text variant="bodyMedium">{props.hint}</Text>
      </Card.Content>
    </Card>
  );
}
