import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { Grid } from '@/components/Grid';
import { ChipSelect } from '@/components/ChipSelect';
import { call } from '@/lib/api';
import { AREA_UNITS, IRRIGATION_TYPES, SOIL_TYPES, TENURES, WATER_SOURCES } from '@/lib/enums';
import { errorMessage } from '@/lib/errors';
import { keys, newId, useFarm, useLocationAllowed, type FarmRequest } from '@/lib/farmData';
import { parseDecimal } from '@/lib/numbers';
import { useMe } from '@/lib/useMe';

type TextField = 'name' | 'state' | 'district' | 'taluka' | 'village' | 'area';
const REQUIRED: TextField[] = ['name', 'state', 'district', 'taluka', 'village', 'area'];

/**
 * Add or edit a farm (spec 3.2). Address is pre-filled from the farmer's profile. GPS is offered
 * only if the farmer allowed location access; the server rejects coordinates without that consent.
 */
export default function FarmFormScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { farmId } = useLocalSearchParams<{ farmId?: string }>();
  const editing = !!farmId;
  const existing = useFarm(farmId ?? '');
  const profile = useMe().data?.farmerProfile;
  const locationAllowed = useLocationAllowed();

  // Generated once per screen, so pressing Save again after a timeout cannot create two farms.
  const [id] = useState(newId);
  const [text, setText] = useState<Record<TextField, string>>({
    name: '',
    state: profile?.state ?? '',
    district: profile?.district ?? '',
    taluka: profile?.taluka ?? '',
    village: profile?.village ?? '',
    area: '',
  });
  const [areaUnit, setAreaUnit] = useState<FarmRequest['areaUnit'] | undefined>('ACRE');
  const [soilType, setSoilType] = useState<FarmRequest['soilType']>();
  const [irrigationType, setIrrigationType] = useState<FarmRequest['irrigationType']>();
  const [waterSource, setWaterSource] = useState<FarmRequest['waterSource']>();
  const [tenure, setTenure] = useState<FarmRequest['tenure']>();
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // After a page refresh on the website the profile arrives later: fill the address fields still empty.
  useEffect(() => {
    if (!profile || editing) return;
    setText((s) => ({
      ...s,
      state: s.state || (profile.state ?? ''),
      district: s.district || (profile.district ?? ''),
      taluka: s.taluka || (profile.taluka ?? ''),
      village: s.village || (profile.village ?? ''),
    }));
  }, [profile, editing]);

  // When editing, fill the form once the farm has loaded.
  const farm = existing.data;
  useEffect(() => {
    if (!farm) return;
    setText({
      name: farm.name,
      state: farm.state,
      district: farm.district,
      taluka: farm.taluka,
      village: farm.village,
      area: String(farm.area),
    });
    setAreaUnit(farm.areaUnit);
    setSoilType(farm.soilType);
    setIrrigationType(farm.irrigationType);
    setWaterSource(farm.waterSource);
    setTenure(farm.tenure);
    setCoords(farm.latitude != null && farm.longitude != null ? { latitude: farm.latitude, longitude: farm.longitude } : null);
  }, [farm]);

  const area = parseDecimal(text.area);
  const complete = REQUIRED.every((f) => text[f].trim().length > 0) && area !== null && area > 0 && !!areaUnit;

  async function useGps() {
    setLocating(true);
    setError(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setError(t('farmForm.gpsDenied'));
        return;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({
        latitude: Number(position.coords.latitude.toFixed(6)),
        longitude: Number(position.coords.longitude.toFixed(6)),
      });
    } catch {
      setError(t('farmForm.gpsFailed'));
    } finally {
      setLocating(false);
    }
  }

  async function save() {
    if (!complete || area === null || !areaUnit) return;
    setBusy(true);
    setError(null);
    const body: FarmRequest = {
      name: text.name.trim(),
      state: text.state.trim(),
      district: text.district.trim(),
      taluka: text.taluka.trim(),
      village: text.village.trim(),
      area,
      areaUnit,
      soilType,
      irrigationType,
      waterSource,
      tenure,
      latitude: coords?.latitude,
      longitude: coords?.longitude,
    };
    try {
      const saved = editing
        ? await call((c) => c.PUT('/api/v1/farms/{farmId}', { params: { path: { farmId: farmId! } }, body }))
        : await call((c) => c.POST('/api/v1/farms', { body: { ...body, id } }));
      queryClient.setQueryData(keys.farm(saved.id), saved);
      await queryClient.invalidateQueries({ queryKey: keys.farms, exact: true });
      if (editing) router.back();
      else router.replace({ pathname: '/farmer/farm/[farmId]', params: { farmId: saved.id } });
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  const input = (field: TextField, label: string, extra?: Partial<React.ComponentProps<typeof TextInput>>) => (
    <TextInput
      mode="outlined"
      label={label}
      value={text[field]}
      onChangeText={(v) => setText((s) => ({ ...s, [field]: v }))}
      {...extra}
    />
  );

  return (
    <Screen
      belowHeader
      title={editing ? t('farmForm.editTitle') : t('farmForm.addTitle')}
      footer={
        <BigButton onPress={save} disabled={!complete || busy} loading={busy}>
          {t('common.save')}
        </BigButton>
      }
    >
      <Grid>
        {input('name', t('farmForm.name'), { placeholder: t('farmForm.namePlaceholder') })}
        {input('area', t('farmForm.area'), { keyboardType: 'decimal-pad', maxLength: 8 })}
      </Grid>
      <ChipSelect
        label={t('farmForm.areaUnit')}
        options={AREA_UNITS}
        value={areaUnit}
        onChange={setAreaUnit}
        optionLabel={(v) => t(`enums.areaUnit.${v}`)}
      />

      <Text variant="titleMedium" style={styles.section}>
        {t('farmForm.location')}
      </Text>
      <Grid>
        {input('state', t('farmerProfile.state'))}
        {input('district', t('farmerProfile.district'))}
        {input('taluka', t('farmerProfile.taluka'))}
        {input('village', t('farmerProfile.village'))}
      </Grid>
      {locationAllowed ? (
        <View style={styles.gps}>
          <Button mode="outlined" icon="crosshairs-gps" onPress={useGps} loading={locating} disabled={locating}>
            {coords ? t('farmForm.gpsUpdate') : t('farmForm.gpsAdd')}
          </Button>
          {coords ? (
            <View style={styles.row}>
              <Text variant="bodyMedium" style={styles.flex}>
                {t('farmForm.gpsSaved', { lat: coords.latitude.toFixed(5), lng: coords.longitude.toFixed(5) })}
              </Text>
              <Button onPress={() => setCoords(null)}>{t('farmForm.gpsRemove')}</Button>
            </View>
          ) : null}
        </View>
      ) : (
        <Text variant="bodySmall">{t('farmForm.gpsNeedsConsent')}</Text>
      )}

      <Text variant="titleMedium" style={styles.section}>
        {t('farmForm.details')} ({t('common.optional')})
      </Text>
      <ChipSelect
        label={t('farmForm.soilType')}
        options={SOIL_TYPES}
        value={soilType}
        onChange={setSoilType}
        optionLabel={(v) => t(`enums.soilType.${v}`)}
        clearable
      />
      <ChipSelect
        label={t('farmForm.irrigationType')}
        options={IRRIGATION_TYPES}
        value={irrigationType}
        onChange={setIrrigationType}
        optionLabel={(v) => t(`enums.irrigation.${v}`)}
        clearable
      />
      <ChipSelect
        label={t('farmForm.waterSource')}
        options={WATER_SOURCES}
        value={waterSource}
        onChange={setWaterSource}
        optionLabel={(v) => t(`enums.waterSource.${v}`)}
        clearable
      />
      <ChipSelect
        label={t('farmForm.tenure')}
        options={TENURES}
        value={tenure}
        onChange={setTenure}
        optionLabel={(v) => t(`enums.tenure.${v}`)}
        clearable
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  section: { marginTop: 8 },
  gps: { gap: 4 },
});
