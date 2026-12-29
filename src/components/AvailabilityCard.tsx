import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Card, HelperText, Text } from 'react-native-paper';
import { ChipSelect } from '@/components/ChipSelect';
import { call } from '@/lib/api';
import { formatTime, weekdayName } from '@/lib/dates';
import { errorMessage } from '@/lib/errors';
import { useSetMyExpert, type MyExpert } from '@/lib/expertData';
import { AVAILABILITIES, type Availability } from '@/lib/expertSearch';

/** A verified expert's status, changed with one tap, and their working hours (spec 3.7). */
export function AvailabilityCard({ availability }: { availability: NonNullable<MyExpert['availability']> }) {
  const { t, i18n } = useTranslation();
  const setMe = useSetMyExpert();
  const [saving, setSaving] = useState<Availability>();
  const [error, setError] = useState<string | null>(null);

  async function choose(status: Availability | undefined) {
    if (!status || saving) return;
    setSaving(status);
    setError(null);
    try {
      setMe(
        await call((c) =>
          c.PUT('/api/v1/experts/availability', { body: { status, workingHours: availability.workingHours } }),
        ),
      );
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setSaving(undefined);
    }
  }

  return (
    <Card mode="outlined">
      <Card.Content style={styles.content}>
        <Text variant="titleMedium">{t('availability.title')}</Text>
        <ChipSelect
          options={AVAILABILITIES}
          value={saving ?? availability.status}
          onChange={choose}
          optionLabel={(s) => t(`availability.${s}`)}
        />
        {error ? <HelperText type="error">{error}</HelperText> : null}
        {availability.workingHours.length ? (
          <Text variant="bodyMedium">
            {availability.workingHours
              .map(
                (d) =>
                  `${weekdayName(d.weekday, i18n.language, 'short')} ${formatTime(d.from, i18n.language)}–${formatTime(d.to, i18n.language)}`,
              )
              .join(' · ')}
          </Text>
        ) : (
          <Text variant="bodyMedium">{t('availability.noHours')}</Text>
        )}
        <Button mode="outlined" icon="clock-edit-outline" style={styles.button} onPress={() => router.push('/expert/availability')}>
          {t('availability.setHours')}
        </Button>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  button: { alignSelf: 'flex-start' },
});
