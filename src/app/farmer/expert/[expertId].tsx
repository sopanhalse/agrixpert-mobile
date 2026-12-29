import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Card, Chip, Icon, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { AvailabilityBadge } from '@/components/AvailabilityBadge';
import { Columns } from '@/components/Columns';
import { ExpertPhoto, useRatingText } from '@/components/ExpertCard';
import { QueryState } from '@/components/QueryState';
import { formatTime, weekdayName } from '@/lib/dates';
import { EXPERT_LANGUAGES, useLocalName } from '@/lib/expertData';
import { useExpert } from '@/lib/expertSearch';

/** A verified expert's profile (spec 3.8). Contact details are never shown. */
export default function ExpertProfileScreen() {
  const { t, i18n } = useTranslation();
  const name = useLocalName();
  const rating = useRatingText();
  const { expertId } = useLocalSearchParams<{ expertId: string }>();
  const expert = useExpert(expertId);
  const e = expert.data;

  return (
    <Screen layout="page" belowHeader title={e?.name ?? ''} subtitle={e?.organization}>
      <QueryState query={expert}>
        {e ? (
          <Columns
            aside={
              <Card mode="outlined">
                <Card.Content style={styles.card}>
                  <View style={styles.top}>
                    <ExpertPhoto expert={e} size={88} />
                    <View style={styles.flex}>
                      <View style={styles.verified}>
                        <Icon source="check-decagram" size={20} color="#2E7D32" />
                        <Text variant="labelLarge" style={styles.verifiedText}>
                          {t('experts.verified')}
                        </Text>
                      </View>
                      <Text variant="bodyMedium">
                        {e.district}, {e.state}
                      </Text>
                    </View>
                  </View>
                  <AvailabilityBadge expert={e} />
                  <Text variant="bodyLarge">{rating(e)}</Text>
                  <Text variant="bodyLarge">{t('experts.years', { count: e.yearsExperience })}</Text>
                  <Text variant="bodyLarge">{t('experts.consultations', { count: e.consultationCount })}</Text>
                  <Text variant="bodyMedium" style={styles.muted}>
                    {t('experts.requestSoon')}
                  </Text>
                </Card.Content>
              </Card>
            }
          >
            <Section title={t('experts.about')}>
              <Text variant="bodyLarge">{e.bio}</Text>
            </Section>
            <Section title={t('expertProfile.specializations')}>
              <Chips items={e.specializations.map((s) => name(s.names))} />
            </Section>
            {e.crops.length ? (
              <Section title={t('experts.crops')}>
                <Chips items={e.crops.map((c) => name(c.names))} />
              </Section>
            ) : null}
            <Section title={t('experts.language')}>
              <Chips items={e.languages.map((c) => EXPERT_LANGUAGES.find((l) => l.code === c)?.name ?? c)} />
            </Section>
            <Section title={t('expertProfile.qualifications')}>
              {e.qualifications.map((q) => (
                <Text key={`${q.degree}-${q.institution}`} variant="bodyLarge">
                  {q.degree}, {q.institution}
                  {q.yearCompleted ? ` (${q.yearCompleted})` : ''}
                </Text>
              ))}
            </Section>
            {e.workingHours.length ? (
              <Section title={t('availability.hours')}>
                {e.workingHours.map((d) => (
                  <Text key={d.weekday} variant="bodyLarge">
                    {weekdayName(d.weekday, i18n.language)}: {formatTime(d.from, i18n.language)} –{' '}
                    {formatTime(d.to, i18n.language)}
                  </Text>
                ))}
              </Section>
            ) : null}
            {e.verifiedDocumentTypes.length ? (
              <Section title={t('experts.checked')}>
                {e.verifiedDocumentTypes.map((d) => (
                  <Text key={d} variant="bodyLarge">
                    {t(`experts.documents.${d}`)}
                  </Text>
                ))}
              </Section>
            ) : null}
          </Columns>
        ) : null}
      </QueryState>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="titleMedium">{title}</Text>
      {children}
    </View>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <View style={styles.chips}>
      {items.map((i) => (
        <Chip key={i} mode="outlined">
          {i}
        </Chip>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  flex: { flex: 1, gap: 4 },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verifiedText: { color: '#2E7D32', flexShrink: 1 },
  muted: { color: '#4A5A4A' },
  section: { gap: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
