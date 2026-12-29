import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { QueryState } from '@/components/QueryState';
import { useRanking } from '@/lib/expertSearch';

/** "How experts are ranked" (spec 3.8), from the weights the server really uses. */
export default function RankingScreen() {
  const { t } = useTranslation();
  const ranking = useRanking();
  return (
    <Screen belowHeader title={t('ranking.title')} subtitle={t('ranking.intro')}>
      <QueryState query={ranking}>
        {ranking.data?.factors.map((f, i) => (
          <View key={f.factor} style={styles.row}>
            <Text variant="titleLarge" style={styles.number}>
              {i + 1}
            </Text>
            <View style={styles.flex}>
              <Text variant="titleMedium">{t(`ranking.${f.factor}.title`)}</Text>
              <Text variant="bodyMedium">{t(`ranking.${f.factor}.body`, { count: ranking.data.minReviews })}</Text>
            </View>
          </View>
        ))}
        <Text variant="bodyLarge">{t('ranking.noPaid')}</Text>
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14 },
  number: { width: 28, color: '#2E7D32' },
  flex: { flex: 1, gap: 2 },
});
