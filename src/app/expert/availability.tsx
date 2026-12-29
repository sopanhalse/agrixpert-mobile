import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { HelperText, IconButton, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { MultiChipSelect } from '@/components/MultiChipSelect';
import { QueryState } from '@/components/QueryState';
import { call } from '@/lib/api';
import { formatTime, weekdayName } from '@/lib/dates';
import { errorMessage } from '@/lib/errors';
import { useMyExpert, useSetMyExpert, type MyExpert } from '@/lib/expertData';

const DAYS = ['1', '2', '3', '4', '5', '6', '7'];
const STEP = 30;
const LAST = 24 * 60 - STEP;

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** Weekly working hours: the days, and one time range used for all of them (spec 3.7). */
export default function AvailabilityScreen() {
  const { t } = useTranslation();
  const me = useMyExpert();
  if (me.data && me.data.status !== 'VERIFIED') return <Redirect href="/expert" />;
  if (me.data?.availability) return <HoursForm availability={me.data.availability} />;
  return (
    <Screen belowHeader title={t('availability.hours')}>
      <QueryState query={me}>{null}</QueryState>
    </Screen>
  );
}

function HoursForm({ availability }: { availability: NonNullable<MyExpert['availability']> }) {
  const { t, i18n } = useTranslation();
  const setMe = useSetMyExpert();
  const saved = availability.workingHours;
  const [days, setDays] = useState<string[]>(saved.map((d) => String(d.weekday)));
  const [from, setFrom] = useState(saved.length ? toMinutes(saved[0].from) : 9 * 60);
  const [to, setTo] = useState(saved.length ? toMinutes(saved[0].to) : 18 * 60);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const workingHours = days.map((d) => ({ weekday: Number(d), from: toTime(from), to: toTime(to) }));
      setMe(await call((c) => c.PUT('/api/v1/experts/availability', { body: { status: availability.status, workingHours } })));
      if (router.canGoBack()) router.back();
      else router.replace('/expert');
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      belowHeader
      title={t('availability.hours')}
      subtitle={t('availability.hoursHint')}
      footer={
        <BigButton onPress={save} loading={busy} disabled={busy}>
          {t('common.save')}
        </BigButton>
      }
    >
      <MultiChipSelect
        label={t('availability.days')}
        options={DAYS.map((d) => ({ value: d, label: weekdayName(Number(d), i18n.language) }))}
        values={days}
        onChange={setDays}
      />
      {days.length ? (
        <>
          <TimeStepper label={t('availability.from')} value={from} min={0} max={to - STEP} onChange={setFrom} />
          <TimeStepper label={t('availability.to')} value={to} min={from + STEP} max={LAST} onChange={setTo} />
        </>
      ) : (
        <Text variant="bodyMedium">{t('availability.noHours')}</Text>
      )}
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/** A time changed in half-hour steps: large buttons, no typing. */
function TimeStepper({ label, value, min, max, onChange }: StepperProps) {
  const { t, i18n } = useTranslation();
  return (
    <View style={styles.stepper}>
      <Text variant="titleSmall" style={styles.label}>
        {label}
      </Text>
      <IconButton
        icon="minus"
        mode="outlined"
        accessibilityLabel={t('availability.earlier', { label })}
        disabled={value - STEP < min}
        onPress={() => onChange(value - STEP)}
      />
      <Text variant="titleMedium" style={styles.time}>
        {formatTime(toTime(value), i18n.language)}
      </Text>
      <IconButton
        icon="plus"
        mode="outlined"
        accessibilityLabel={t('availability.later', { label })}
        disabled={value + STEP > max}
        onPress={() => onChange(value + STEP)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  label: { width: 72 },
  time: { minWidth: 96, textAlign: 'center' },
});
