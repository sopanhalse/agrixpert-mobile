import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Card, HelperText, Icon, List, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { AvailabilityCard } from '@/components/AvailabilityCard';
import { BigButton } from '@/components/BigButton';
import { ChangeLanguageButton } from '@/components/ChangeLanguageButton';
import { LogoutButton } from '@/components/LogoutButton';
import { QueryState } from '@/components/QueryState';
import { call } from '@/lib/api';
import { errorMessage } from '@/lib/errors';
import { useMyExpert, useSetMyExpert, type VerificationStatus } from '@/lib/expertData';

const STATUS_ICON: Record<VerificationStatus, { icon: string; color: string }> = {
  DRAFT: { icon: 'pencil-outline', color: '#6D4C41' },
  PENDING: { icon: 'clock-outline', color: '#B26A00' },
  UNDER_REVIEW: { icon: 'magnify', color: '#0B6BA8' },
  NEEDS_MORE_DOCUMENTS: { icon: 'file-alert-outline', color: '#B26A00' },
  VERIFIED: { icon: 'check-decagram', color: '#2E7D32' },
  REJECTED: { icon: 'close-circle-outline', color: '#B3261E' },
  SUSPENDED: { icon: 'pause-circle-outline', color: '#B3261E' },
};

/**
 * Expert home (spec 3.6): verification status, the admin's message if any, and the steps left
 * before submitting. Consultation requests arrive here in M4 once verified.
 */
export default function ExpertHome() {
  const { t } = useTranslation();
  const me = useMyExpert();
  const setMe = useSetMyExpert();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const data = me.data;
  const missing = data?.missingForSubmission ?? [];
  const canSubmit = !!data?.editable && missing.length === 0;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      setMe(await call((c) => c.POST('/api/v1/experts/me/submit')));
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      layout="page"
      title={data?.profile ? t('expertHome.titleNamed', { name: data.profile.name }) : t('home.expertTitle')}
      footer={
        <>
          {data?.editable ? (
            <BigButton icon="send" onPress={submit} disabled={!canSubmit || busy} loading={busy}>
              {t('expertHome.submit')}
            </BigButton>
          ) : null}
          <ChangeLanguageButton />
          <LogoutButton />
        </>
      }
    >
      <QueryState query={me}>
        {data ? (
          <>
            <Card mode="outlined">
              <Card.Content style={[styles.status, Platform.OS === 'web' && styles.statusWeb]}>
                <Icon source={STATUS_ICON[data.status].icon} size={36} color={STATUS_ICON[data.status].color} />
                <View style={styles.flex}>
                  <Text variant="titleMedium">{t(`expertStatus.${data.status}.title`)}</Text>
                  <Text variant="bodyMedium">{t(`expertStatus.${data.status}.body`)}</Text>
                </View>
              </Card.Content>
              {data.statusNote ? (
                <Card.Content style={styles.note}>
                  <Text variant="labelLarge">{t('expertHome.adminMessage')}</Text>
                  <Text variant="bodyLarge">{data.statusNote}</Text>
                </Card.Content>
              ) : null}
            </Card>

            {data.status === 'VERIFIED' && data.availability ? <AvailabilityCard availability={data.availability} /> : null}

            <List.Section style={Platform.OS === 'web' ? styles.stepsWeb : undefined}>
              <List.Item
                title={t('expertHome.profile')}
                description={data.profile ? t('expertHome.profileDone') : t('expertHome.profileTodo')}
                left={(p) => (
                  <List.Icon
                    {...p}
                    icon={data.profile ? 'check-circle' : 'account-edit'}
                    color={data.profile ? '#2E7D32' : undefined}
                  />
                )}
                right={(p) => <List.Icon {...p} icon="chevron-right" />}
                onPress={() => router.push('/expert/profile')}
              />
              <List.Item
                title={t('expertHome.documents')}
                description={
                  missing.some((m) => m !== 'PROFILE')
                    ? t('expertHome.documentsTodo')
                    : t('expertHome.documentsDone', { count: data.documents.length })
                }
                left={(p) => (
                  <List.Icon
                    {...p}
                    icon={missing.some((m) => m !== 'PROFILE') ? 'file-upload' : 'check-circle'}
                    color={missing.some((m) => m !== 'PROFILE') ? undefined : '#2E7D32'}
                  />
                )}
                right={(p) => <List.Icon {...p} icon="chevron-right" />}
                onPress={() => router.push('/expert/documents')}
                disabled={!data.profile}
              />
            </List.Section>
            {data.editable && missing.length > 0 ? <Text variant="bodyMedium">{t('expertHome.submitHint')}</Text> : null}
          </>
        ) : null}
      </QueryState>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  statusWeb: { paddingVertical: 20 },
  stepsWeb: {
    marginVertical: 0,
    borderWidth: 1,
    borderColor: '#DCE3D8',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  flex: { flex: 1, gap: 2 },
  note: { marginTop: 12, gap: 4 },
});
