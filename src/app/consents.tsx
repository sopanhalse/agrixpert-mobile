import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { HelperText, Switch, Text } from 'react-native-paper';
import { useQueryClient } from '@tanstack/react-query';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { call } from '@/lib/api';
import { CONSENT_POLICY_VERSION } from '@/lib/config';
import { errorMessage } from '@/lib/errors';

const TYPES = ['LOCATION', 'CAMERA', 'NOTIFICATIONS', 'DATA_SHARING_WITH_EXPERTS', 'EXPERT_TYPE_SUGGESTION'] as const;
type ConsentType = (typeof TYPES)[number];

/**
 * Consent screen (spec 3.1). Every choice, yes or no, is stored with the policy version and time.
 * Wording is a draft pending legal review under the DPDP Act 2023 (spec section 11).
 */
export default function ConsentsScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [choices, setChoices] = useState<Record<ConsentType, boolean>>({
    LOCATION: false,
    CAMERA: true,
    NOTIFICATIONS: true,
    DATA_SHARING_WITH_EXPERTS: true,
    EXPERT_TYPE_SUGGESTION: true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      for (const type of TYPES) {
        await call((c) =>
          c.POST('/api/v1/consents', {
            body: { type, granted: choices[type], policyVersion: CONSENT_POLICY_VERSION },
          }),
        );
      }
      // Load the saved choices before leaving. Invalidating is not enough: no open screen uses this
      // query, so the start screen would read the old empty list and send the user back here.
      await queryClient.fetchQuery({
        queryKey: ['consents'],
        queryFn: () => call((c) => c.GET('/api/v1/consents')),
        staleTime: 0,
      });
      router.replace('/');
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      title={t('consent.title')}
      subtitle={t('consent.intro')}
      footer={
        <BigButton onPress={save} loading={busy} disabled={busy}>
          {t('common.continue')}
        </BigButton>
      }
    >
      {TYPES.map((type) => (
        <View key={type} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
          <Text variant="bodyLarge" style={{ flex: 1 }}>
            {t(`consent.${type}`)}
          </Text>
          <Switch value={choices[type]} onValueChange={(v) => setChoices((c) => ({ ...c, [type]: v }))} />
        </View>
      ))}
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}
