import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { HelperText, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Grid } from '@/components/Grid';
import { ChipSelect } from '@/components/ChipSelect';
import { call, type Schemas } from '@/lib/api';
import { YIELD_UNITS } from '@/lib/enums';
import { errorMessage } from '@/lib/errors';
import { keys } from '@/lib/farmData';
import { parseOptionalDecimal } from '@/lib/numbers';

type YieldUnit = NonNullable<Schemas['CloseCycleRequest']['yieldUnit']>;

/** Close a crop cycle with optional yield, cost and revenue (spec 3.3). Closed cycles are read-only. */
export default function CloseCycleScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { cycleId } = useLocalSearchParams<{ cycleId: string }>();
  const [yieldText, setYieldText] = useState('');
  const [yieldUnit, setYieldUnit] = useState<YieldUnit | undefined>('QUINTAL');
  const [costText, setCostText] = useState('');
  const [revenueText, setRevenueText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const yieldQuantity = parseOptionalDecimal(yieldText);
  const costInr = parseOptionalDecimal(costText);
  const revenueInr = parseOptionalDecimal(revenueText);
  const valid = yieldQuantity !== null && costInr !== null && revenueInr !== null;

  async function close() {
    if (!valid) return;
    setBusy(true);
    setError(null);
    try {
      const cycle = await call((c) =>
        c.POST('/api/v1/cycles/{cycleId}/close', {
          params: { path: { cycleId } },
          body: {
            yieldQuantity,
            yieldUnit: yieldQuantity !== undefined ? yieldUnit : undefined,
            costInr,
            revenueInr,
          },
        }),
      );
      queryClient.setQueryData(keys.cycle(cycleId), cycle);
      await queryClient.invalidateQueries({ queryKey: keys.cycles(cycle.farmId) });
      router.back();
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  const numberInput = (label: string, value: string, onChange: (v: string) => void) => (
    <TextInput
      mode="outlined"
      label={`${label} (${t('common.optional')})`}
      value={value}
      onChangeText={onChange}
      keyboardType="decimal-pad"
      maxLength={12}
      error={value.trim() !== '' && parseOptionalDecimal(value) === null}
    />
  );

  return (
    <Screen
      belowHeader
      title={t('closeCycle.title')}
      subtitle={t('closeCycle.subtitle')}
      footer={
        <BigButton onPress={close} disabled={!valid || busy} loading={busy}>
          {t('closeCycle.confirm')}
        </BigButton>
      }
    >
      {numberInput(t('closeCycle.yield'), yieldText, setYieldText)}
      <ChipSelect
        label={t('closeCycle.yieldUnit')}
        options={YIELD_UNITS}
        value={yieldUnit}
        onChange={setYieldUnit}
        optionLabel={(v) => t(`enums.yieldUnit.${v}`)}
      />
      <Grid>
        {numberInput(t('closeCycle.cost'), costText, setCostText)}
        {numberInput(t('closeCycle.revenue'), revenueText, setRevenueText)}
      </Grid>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}
