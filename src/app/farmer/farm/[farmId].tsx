import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Card, Chip, HelperText, List, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Columns } from '@/components/Columns';
import { EmptyNote } from '@/components/EmptyNote';
import { Grid } from '@/components/Grid';
import { QueryState } from '@/components/QueryState';
import { call } from '@/lib/api';
import { formatDate } from '@/lib/dates';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errors';
import { keys, useCropName, useCycles, useFarm, useSoilReports } from '@/lib/farmData';

/** One farm: its details, crop cycles (active first) and soil reports (spec 3.2, 3.3). */
export default function FarmDetailScreen() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const farm = useFarm(farmId);
  const cycles = useCycles(farmId);
  const soilReports = useSoilReports(farmId);
  const cropName = useCropName();
  const [error, setError] = useState<string | null>(null);

  const sortedCycles = [...(cycles.data ?? [])].sort((a, b) => (a.status === b.status ? 0 : a.status === 'ACTIVE' ? -1 : 1));

  async function confirmArchive() {
    const confirmed = await confirm({
      title: t('farm.archiveTitle'),
      message: t('farm.archiveBody'),
      cancelLabel: t('common.cancel'),
      confirmLabel: t('farm.archive'),
    });
    if (confirmed) await archive();
  }

  async function archive() {
    setError(null);
    try {
      await call((c) => c.DELETE('/api/v1/farms/{farmId}', { params: { path: { farmId } } }));
      queryClient.removeQueries({ queryKey: keys.farm(farmId) });
      await queryClient.invalidateQueries({ queryKey: keys.farms, exact: true });
      router.back();
    } catch (e) {
      setError(errorMessage(t, e));
    }
  }

  const f = farm.data;
  return (
    <Screen
      layout="page"
      belowHeader
      title={f?.name ?? ''}
      subtitle={f ? `${f.farmCode} · ${f.village}, ${f.taluka}, ${f.district}` : undefined}
      footer={
        <BigButton
          icon="sprout"
          disabled={!f}
          onPress={() => router.push({ pathname: '/farmer/new-cycle/[farmId]', params: { farmId } })}
        >
          {t('farm.startCycle')}
        </BigButton>
      }
    >
      <Columns
        aside={
          <>
            <QueryState query={farm}>
              {f ? (
                <Card mode="outlined">
                  <Card.Content style={styles.facts}>
                    <Fact label={t('farmForm.area')} value={`${f.area} ${t(`enums.areaUnit.${f.areaUnit}`)}`} />
                    {f.soilType ? <Fact label={t('farmForm.soilType')} value={t(`enums.soilType.${f.soilType}`)} /> : null}
                    {f.irrigationType ? (
                      <Fact label={t('farmForm.irrigationType')} value={t(`enums.irrigation.${f.irrigationType}`)} />
                    ) : null}
                    {f.waterSource ? (
                      <Fact label={t('farmForm.waterSource')} value={t(`enums.waterSource.${f.waterSource}`)} />
                    ) : null}
                    {f.tenure ? <Fact label={t('farmForm.tenure')} value={t(`enums.tenure.${f.tenure}`)} /> : null}
                    {f.latitude != null && f.longitude != null ? (
                      <Fact label={t('farm.gps')} value={`${f.latitude.toFixed(5)}, ${f.longitude.toFixed(5)}`} />
                    ) : null}
                  </Card.Content>
                  <Card.Actions>
                    <Button onPress={confirmArchive} textColor="#B3261E">
                      {t('farm.archive')}
                    </Button>
                    <Button mode="outlined" onPress={() => router.push({ pathname: '/farmer/farm-form', params: { farmId } })}>
                      {t('farm.edit')}
                    </Button>
                  </Card.Actions>
                </Card>
              ) : null}
            </QueryState>
            {error ? <HelperText type="error">{error}</HelperText> : null}
          </>
        }
      >
        <Text variant="titleLarge">{t('farm.cycles')}</Text>
        <QueryState query={cycles}>
          {sortedCycles.length === 0 ? <EmptyNote>{t('farm.noCycles')}</EmptyNote> : null}
          <Grid min={280}>
            {sortedCycles.map((cycle) => (
              <Card
                key={cycle.id}
                mode="outlined"
                onPress={() => router.push({ pathname: '/farmer/cycle/[cycleId]', params: { cycleId: cycle.id } })}
              >
                <Card.Title
                  title={`${cropName(cycle.crop)}${cycle.variety ? ` · ${cycle.variety}` : ''}`}
                  titleVariant="titleMedium"
                  subtitle={t('farm.sownOn', { date: formatDate(cycle.sowingDate, i18n.language) })}
                  right={() => (
                    <Chip compact style={styles.status} mode={cycle.status === 'ACTIVE' ? 'flat' : 'outlined'}>
                      {t(`enums.cycleStatus.${cycle.status}`)}
                    </Chip>
                  )}
                />
              </Card>
            ))}
          </Grid>
        </QueryState>

        <View style={styles.headerRow}>
          <Text variant="titleLarge">{t('farm.soilReports')}</Text>
          <Button icon="plus" onPress={() => router.push({ pathname: '/farmer/soil-report/[farmId]', params: { farmId } })}>
            {t('farm.addSoilReport')}
          </Button>
        </View>
        <QueryState query={soilReports}>
          {soilReports.data?.length === 0 ? <Text variant="bodyMedium">{t('farm.noSoilReports')}</Text> : null}
          {soilReports.data?.map((report) => (
            <List.Item
              key={report.id}
              title={formatDate(report.reportDate, i18n.language)}
              description={report.notes}
              left={(props) => <List.Icon {...props} icon="file-document-outline" />}
              right={(props) => <List.Icon {...props} icon="open-in-new" />}
              onPress={() => Linking.openURL(report.fileUrl)}
            />
          ))}
        </QueryState>
      </Columns>
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text variant="bodyMedium" style={styles.factLabel}>
        {label}
      </Text>
      <Text variant="bodyLarge">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  facts: { gap: 8 },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  factLabel: { color: '#4A5A4A' },
  status: { marginRight: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
