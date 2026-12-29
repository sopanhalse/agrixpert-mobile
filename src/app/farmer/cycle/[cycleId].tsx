import { Image, Platform, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, Card, Chip, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Columns } from '@/components/Columns';
import { EmptyNote } from '@/components/EmptyNote';
import { ProblemList } from '@/components/ProblemList';
import { QueryState } from '@/components/QueryState';
import { formatDate } from '@/lib/dates';
import { ACTIVITY_ICONS } from '@/lib/enums';
import { useActivities, useCropName, useCycle, type Activity, type Cycle } from '@/lib/farmData';

/** A crop cycle and its activity timeline, oldest first (spec 3.3). */
export default function CycleDetailScreen() {
  const { t, i18n } = useTranslation();
  const { cycleId } = useLocalSearchParams<{ cycleId: string }>();
  const cycle = useCycle(cycleId);
  const activities = useActivities(cycleId);
  const cropName = useCropName();
  const c = cycle.data;
  const active = c?.status === 'ACTIVE';

  return (
    <Screen
      layout="page"
      belowHeader
      title={c ? `${cropName(c.crop)}${c.variety ? ` · ${c.variety}` : ''}` : ''}
      subtitle={c ? t('farm.sownOn', { date: formatDate(c.sowingDate, i18n.language) }) : undefined}
      footer={
        c ? (
          <>
            <BigButton
              icon="alert-circle-outline"
              onPress={() => router.push({ pathname: '/farmer/report-problem', params: { cycleId } })}
            >
              {t('problem.report')}
            </BigButton>
            {active ? (
              <BigButton
                icon="plus"
                mode="outlined"
                onPress={() => router.push({ pathname: '/farmer/log-activity/[cycleId]', params: { cycleId } })}
              >
                {t('cycle.logActivity')}
              </BigButton>
            ) : null}
          </>
        ) : undefined
      }
    >
      <Columns aside={<QueryState query={cycle}>{c ? <Summary cycle={c} /> : null}</QueryState>}>
        <ProblemList cycleId={cycleId} />
        <Text variant="titleLarge">{t('cycle.timeline')}</Text>
        <QueryState query={activities}>
          {activities.data?.length === 0 ? <EmptyNote icon="notebook-outline">{t('cycle.noActivities')}</EmptyNote> : null}
          {activities.data?.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </QueryState>

        {active ? (
          <Button
            mode="outlined"
            icon="flag-checkered"
            style={Platform.OS === 'web' ? styles.closeWeb : undefined}
            onPress={() => router.push({ pathname: '/farmer/close-cycle/[cycleId]', params: { cycleId } })}
          >
            {t('cycle.close')}
          </Button>
        ) : null}
      </Columns>
    </Screen>
  );
}

function Summary({ cycle }: { cycle: Cycle }) {
  const { t, i18n } = useTranslation();
  const rows: [string, string][] = [
    [t('cycleForm.area'), `${cycle.area} ${t(`enums.areaUnit.${cycle.areaUnit}`)}`],
    [t('cycleForm.stage'), t(`enums.stage.${cycle.stage}`)],
  ];
  if (cycle.expectedHarvestDate) rows.push([t('cycleForm.harvestDate'), formatDate(cycle.expectedHarvestDate, i18n.language)]);
  if (cycle.irrigationMethod) rows.push([t('cycleForm.irrigation'), t(`enums.irrigation.${cycle.irrigationMethod}`)]);
  if (cycle.status === 'CLOSED') {
    if (cycle.yieldQuantity != null) {
      rows.push([
        t('closeCycle.yield'),
        `${cycle.yieldQuantity} ${cycle.yieldUnit ? t(`enums.yieldUnit.${cycle.yieldUnit}`) : ''}`,
      ]);
    }
    if (cycle.costInr != null) rows.push([t('closeCycle.cost'), `₹${cycle.costInr}`]);
    if (cycle.revenueInr != null) rows.push([t('closeCycle.revenue'), `₹${cycle.revenueInr}`]);
  }
  return (
    <Card mode="outlined">
      <Card.Content style={styles.summary}>
        <Chip compact style={styles.status} mode={cycle.status === 'ACTIVE' ? 'flat' : 'outlined'}>
          {t(`enums.cycleStatus.${cycle.status}`)}
        </Chip>
        {rows.map(([label, value]) => (
          <View key={label} style={styles.fact}>
            <Text variant="bodyMedium" style={styles.factLabel}>
              {label}
            </Text>
            <Text variant="bodyLarge">{value}</Text>
          </View>
        ))}
      </Card.Content>
    </Card>
  );
}

function ActivityCard({ activity }: { activity: Activity }) {
  const { t, i18n } = useTranslation();
  return (
    <Card mode="outlined">
      <Card.Title
        title={t(`enums.activityType.${activity.type}`)}
        titleVariant="titleMedium"
        subtitle={formatDate(activity.activityDate, i18n.language)}
        left={(props) => <Avatar.Icon {...props} icon={ACTIVITY_ICONS[activity.type]} />}
      />
      {activity.notes || activity.photoUrl ? (
        <Card.Content style={styles.activityBody}>
          {activity.notes ? <Text variant="bodyLarge">{activity.notes}</Text> : null}
          {activity.photoUrl ? <Image source={{ uri: activity.photoUrl }} style={styles.photo} resizeMode="cover" /> : null}
        </Card.Content>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  summary: { gap: 8 },
  closeWeb: { alignSelf: 'flex-start' },
  status: { alignSelf: 'flex-start' },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  factLabel: { color: '#4A5A4A' },
  activityBody: { gap: 8, paddingBottom: 12 },
  photo: {
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    aspectRatio: 4 / 3,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
});
