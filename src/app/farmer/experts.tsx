import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { ChipSelect } from '@/components/ChipSelect';
import { Columns } from '@/components/Columns';
import { EmptyNote } from '@/components/EmptyNote';
import { ExpertCard } from '@/components/ExpertCard';
import { Grid } from '@/components/Grid';
import { QueryState } from '@/components/QueryState';
import { EXPERT_LANGUAGES, useLocalName, useSpecializations } from '@/lib/expertData';
import { useExperts, type ExpertQuery } from '@/lib/expertSearch';
import { useFarm } from '@/lib/farmData';
import { useProblem } from '@/lib/problemData';
import { useMe } from '@/lib/useMe';
import { NARROW } from '@/webTheme';

type Extra = 'AVAILABLE_NOW' | 'CROP';
type Place = 'DISTRICT' | 'STATE';

/**
 * Verified experts, best match first (spec 3.8). Opened from a problem, the list starts with the
 * suggested expert type and prefers experts who know that crop; the farmer can change everything.
 */
export default function ExpertsScreen() {
  const { t, i18n } = useTranslation();
  const name = useLocalName();
  const wide = useWindowDimensions().width >= NARROW;
  const { problemId } = useLocalSearchParams<{ problemId?: string }>();

  const problem = useProblem(problemId ?? '');
  const farm = useFarm(problem.data?.farmId ?? '');
  const me = useMe();
  const specializations = useSpecializations();

  // undefined: not touched, so the suggested type applies. null: all types.
  const [type, setType] = useState<string | null>();
  const [language, setLanguage] = useState<string>();
  const [place, setPlace] = useState<Place>();
  const [availableNow, setAvailableNow] = useState<Extra>();
  const [cropOnly, setCropOnly] = useState<Extra>();
  const [minRating, setMinRating] = useState<'4' | '3'>();
  const [minYears, setMinYears] = useState<'5' | '10'>();
  const [open, setOpen] = useState(false);

  const suggested = problem.data?.suggestedType?.suggested;
  const typeId = type === undefined ? suggested?.id : (type ?? undefined);
  const crop = problem.data?.crop;
  const home = farm.data ?? me.data?.farmerProfile;
  const query: ExpertQuery = {
    specializationId: typeId,
    cropId: cropOnly ? crop?.id : undefined,
    language,
    state: place ? home?.state : undefined,
    district: place === 'DISTRICT' ? home?.district : undefined,
    availableNow: availableNow ? true : undefined,
    minRating: minRating ? Number(minRating) : undefined,
    minExperience: minYears ? Number(minYears) : undefined,
    matchCropId: crop?.id,
    matchSpecializationId: suggested?.id,
    matchLanguage: i18n.language,
  };
  const experts = useExperts(query, !problemId || !!problem.data);
  const list = experts.data?.pages.flat() ?? [];
  const extraFilters = [language, place, availableNow, cropOnly, minRating, minYears].filter(Boolean).length;

  function clearFilters() {
    setType(null);
    setLanguage(undefined);
    setPlace(undefined);
    setAvailableNow(undefined);
    setCropOnly(undefined);
    setMinRating(undefined);
    setMinYears(undefined);
  }

  const typeName = specializations.data?.find((s) => s.id === typeId)?.names ?? suggested?.names;
  const filters = (
    <View style={styles.filters}>
      <ChipSelect
        label={t('experts.type')}
        options={specializations.data?.map((s) => s.id) ?? []}
        value={typeId}
        onChange={(id) => setType(id ?? null)}
        optionLabel={(id) => {
          const label = name(specializations.data?.find((s) => s.id === id)?.names ?? {});
          return id === suggested?.id ? t('experts.suggestedType', { type: label }) : label;
        }}
        clearable
      />
      <ChipSelect
        label={t('experts.availability')}
        options={['AVAILABLE_NOW'] as const}
        value={availableNow}
        onChange={setAvailableNow}
        optionLabel={() => t('availability.AVAILABLE')}
        clearable
      />
      {crop ? (
        <ChipSelect
          label={t('problem.crop')}
          options={['CROP'] as const}
          value={cropOnly}
          onChange={setCropOnly}
          optionLabel={() => t('experts.knowsCrop', { crop: name(crop.names) })}
          clearable
        />
      ) : null}
      <ChipSelect
        label={t('experts.language')}
        options={EXPERT_LANGUAGES.map((l) => l.code)}
        value={language}
        onChange={setLanguage}
        optionLabel={(code) => EXPERT_LANGUAGES.find((l) => l.code === code)?.name ?? code}
        clearable
      />
      {home?.district ? (
        <ChipSelect
          label={t('experts.location')}
          options={['DISTRICT', 'STATE'] as const}
          value={place}
          onChange={setPlace}
          optionLabel={(p) => (p === 'DISTRICT' ? home.district : home.state)}
          clearable
        />
      ) : null}
      <ChipSelect
        label={t('experts.ratingFilter')}
        options={['4', '3'] as const}
        value={minRating}
        onChange={setMinRating}
        optionLabel={(n) => t('experts.ratingFrom', { rating: n })}
        clearable
      />
      <ChipSelect
        label={t('expertProfile.years')}
        options={['5', '10'] as const}
        value={minYears}
        onChange={setMinYears}
        optionLabel={(n) => t('experts.yearsFrom', { years: n })}
        clearable
      />
    </View>
  );

  const results = (
    <>
      <View style={styles.bar}>
        <Text variant="titleMedium" style={styles.flex}>
          {typeId && typeName ? name(typeName) : t('experts.allTypes')}
        </Text>
        {wide ? null : (
          <Button mode="outlined" icon="tune-variant" onPress={() => setOpen(!open)}>
            {extraFilters ? t('experts.filtersCount', { count: extraFilters }) : t('experts.filters')}
          </Button>
        )}
      </View>
      {!wide && open ? filters : null}
      <QueryState query={problemId && !problem.data ? problem : experts}>
        {list.length === 0 ? (
          <View style={styles.empty}>
            <EmptyNote icon="account-search">{t('experts.none')}</EmptyNote>
            {typeId || extraFilters ? (
              <Button mode="outlined" onPress={clearFilters}>
                {t('experts.showAll')}
              </Button>
            ) : null}
          </View>
        ) : null}
        <Grid min={300}>
          {list.map((e) => (
            <ExpertCard
              key={e.id}
              expert={e}
              query={query}
              onPress={() => router.push({ pathname: '/farmer/expert/[expertId]', params: { expertId: e.id } })}
            />
          ))}
        </Grid>
        {experts.hasNextPage ? (
          <Button mode="outlined" loading={experts.isFetchingNextPage} onPress={() => experts.fetchNextPage()}>
            {t('experts.more')}
          </Button>
        ) : null}
      </QueryState>
      <Button icon="information-outline" style={styles.start} onPress={() => router.push('/farmer/ranking')}>
        {t('ranking.title')}
      </Button>
    </>
  );

  return (
    <Screen layout="page" belowHeader title={t('experts.title')} subtitle={t('experts.subtitle')}>
      {wide ? <Columns aside={filters}>{results}</Columns> : results}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 18 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  empty: { gap: 12, alignItems: 'flex-start' },
  start: { alignSelf: 'flex-start' },
});
