import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { HelperText, Searchbar, Text, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Grid } from '@/components/Grid';
import { ChipSelect } from '@/components/ChipSelect';
import { DateField } from '@/components/DateField';
import { QueryState } from '@/components/QueryState';
import { call } from '@/lib/api';
import { fromIsoDate, toIsoDate, todayIso } from '@/lib/dates';
import { AREA_UNITS, IRRIGATION_TYPES, STAGES } from '@/lib/enums';
import { errorMessage } from '@/lib/errors';
import { keys, newId, useCropName, useCrops, useFarm, type CycleRequest } from '@/lib/farmData';
import { parseDecimal } from '@/lib/numbers';

/** The server allows sowing up to 60 days ahead (CycleService.MAX_DAYS_SOWING_AHEAD). */
function maxSowingDate(): string {
  const d = fromIsoDate(todayIso());
  d.setDate(d.getDate() + 60);
  return toIsoDate(d);
}

/** Start a crop cycle on a farm (spec 3.3). */
export default function NewCycleScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const farm = useFarm(farmId);
  const crops = useCrops();
  const cropName = useCropName();

  const [id] = useState(newId);
  const [search, setSearch] = useState('');
  const [cropId, setCropId] = useState<string>();
  const [variety, setVariety] = useState('');
  const [areaText, setAreaText] = useState('');
  const [areaUnit, setAreaUnit] = useState<CycleRequest['areaUnit'] | undefined>(farm.data?.areaUnit ?? 'ACRE');
  const [sowingDate, setSowingDate] = useState<string | undefined>(todayIso());
  const [harvestDate, setHarvestDate] = useState<string>();
  const [stage, setStage] = useState<CycleRequest['stage'] | undefined>('SOWING');
  const [irrigation, setIrrigation] = useState<CycleRequest['irrigationMethod']>(farm.data?.irrigationType);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const area = parseDecimal(areaText);
  const complete = !!cropId && area !== null && area > 0 && !!areaUnit && !!sowingDate && !!stage;

  const query = search.trim().toLowerCase();
  const visibleCrops = (crops.data ?? []).filter(
    (c) => !query || c.id === cropId || Object.values(c.names).some((n) => n.toLowerCase().includes(query)),
  );

  async function save() {
    if (!complete || !cropId || area === null || !areaUnit || !sowingDate || !stage) return;
    setBusy(true);
    setError(null);
    try {
      const cycle = await call((c) =>
        c.POST('/api/v1/farms/{farmId}/cycles', {
          params: { path: { farmId } },
          body: {
            id,
            cropId,
            variety: variety.trim() || undefined,
            area,
            areaUnit,
            sowingDate,
            expectedHarvestDate: harvestDate,
            stage,
            irrigationMethod: irrigation,
          },
        }),
      );
      queryClient.setQueryData(keys.cycle(cycle.id), cycle);
      await queryClient.invalidateQueries({ queryKey: keys.cycles(farmId) });
      router.replace({ pathname: '/farmer/cycle/[cycleId]', params: { cycleId: cycle.id } });
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      belowHeader
      title={t('cycleForm.title')}
      subtitle={farm.data?.name}
      footer={
        <BigButton onPress={save} disabled={!complete || busy} loading={busy}>
          {t('common.save')}
        </BigButton>
      }
    >
      <Text variant="titleSmall">{t('cycleForm.crop')}</Text>
      <Searchbar placeholder={t('cycleForm.searchCrop')} value={search} onChangeText={setSearch} />
      <QueryState query={crops}>
        <ChipSelect
          options={visibleCrops.map((c) => c.id)}
          value={cropId}
          onChange={setCropId}
          optionLabel={(cid) => {
            const crop = crops.data?.find((c) => c.id === cid);
            return crop ? cropName(crop) : '';
          }}
        />
      </QueryState>
      <TextInput
        mode="outlined"
        label={`${t('cycleForm.variety')} (${t('common.optional')})`}
        value={variety}
        onChangeText={setVariety}
      />
      <View style={styles.gap}>
        <TextInput
          mode="outlined"
          label={t('cycleForm.area')}
          value={areaText}
          onChangeText={setAreaText}
          keyboardType="decimal-pad"
          maxLength={8}
        />
        <ChipSelect
          label={t('farmForm.areaUnit')}
          options={AREA_UNITS}
          value={areaUnit}
          onChange={setAreaUnit}
          optionLabel={(v) => t(`enums.areaUnit.${v}`)}
        />
      </View>
      <Grid>
        <DateField label={t('cycleForm.sowingDate')} value={sowingDate} onChange={setSowingDate} maximumDate={maxSowingDate()} />
        <DateField
          label={`${t('cycleForm.harvestDate')} (${t('common.optional')})`}
          value={harvestDate}
          onChange={setHarvestDate}
          minimumDate={sowingDate}
          clearable
        />
      </Grid>
      <ChipSelect
        label={t('cycleForm.stage')}
        options={STAGES}
        value={stage}
        onChange={setStage}
        optionLabel={(v) => t(`enums.stage.${v}`)}
      />
      <ChipSelect
        label={`${t('cycleForm.irrigation')} (${t('common.optional')})`}
        options={IRRIGATION_TYPES}
        value={irrigation}
        onChange={setIrrigation}
        optionLabel={(v) => t(`enums.irrigation.${v}`)}
        clearable
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: 12 },
});
