import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { errorMessage } from '@/lib/errors';

interface Props {
  query: { isPending: boolean; isError: boolean; error: unknown; data?: unknown; refetch: () => unknown };
  children: ReactNode;
}

/**
 * Shows a spinner while loading, or an error with a retry button. Cached data is shown even when a
 * refresh fails, so the farmer can still read their records offline.
 */
export function QueryState({ query, children }: Props) {
  const { t } = useTranslation();
  if (query.data !== undefined) return <>{children}</>;
  if (query.isPending && !query.isError) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text variant="bodyLarge" style={styles.error}>
        {errorMessage(t, query.error)}
      </Text>
      <Button onPress={() => query.refetch()}>{t('common.retry')}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  error: { textAlign: 'center' },
});
