import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { CategoryPicker } from '@/components/CategoryPicker';
import { ChipSelect } from '@/components/ChipSelect';
import { DraftPhotos } from '@/components/DraftPhotos';
import { QueryState } from '@/components/QueryState';
import { call } from '@/lib/api';
import { formatDate } from '@/lib/dates';
import { errorMessage } from '@/lib/errors';
import { useLocalName } from '@/lib/expertData';
import { useCropName, useCycle, useCycles, useFarms } from '@/lib/farmData';
import { problemKeys, useProblemCategories } from '@/lib/problemData';
import { clearDraft, newDraft, openDraft, updateDraft, uploadDraftPhotos, useProblemDraft } from '@/lib/problemDraft';
import { useMe } from '@/lib/useMe';

const MAX_DESCRIPTION = 1000;

/**
 * Report a crop problem (spec 3.4): crop, category, photos and a few one-tap questions, all on one
 * screen so it takes about a minute. Opened from a crop, that crop is already chosen.
 */
export default function ReportProblemScreen() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ cycleId?: string }>();
  const me = useMe();
  const name = useLocalName();
  const cropName = useCropName();
  const draft = useProblemDraft();

  const [resumed, setResumed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userId = me.data?.id;
  const { loaded } = draft;
  const openedFor = params.cycleId;
  useEffect(() => {
    if (loaded && userId) setResumed(openDraft(userId, openedFor));
  }, [loaded, userId, openedFor]);

  // With one farm, or one growing crop, there is nothing to choose.
  const farms = useFarms();
  const chosen = useCycle(draft.cycleId ?? '');
  const onlyFarm = farms.data?.length === 1 ? farms.data[0].id : undefined;
  const farmId = draft.farmId ?? chosen.data?.farmId ?? onlyFarm;
  const cycles = useCycles(farmId ?? '');
  const growing = cycles.data?.filter((c) => c.status === 'ACTIVE') ?? [];
  const closed = cycles.data?.filter((c) => c.status !== 'ACTIVE') ?? [];
  const cycleId = draft.cycleId ?? (growing.length === 1 ? growing[0].id : undefined);

  const categories = useProblemCategories();
  const category = categories.data?.find((c) => c.id === draft.categoryId);

  function cycleLabel(id: string) {
    const c = cycles.data?.find((x) => x.id === id);
    if (!c) return '';
    const label = `${cropName(c.crop)} · ${formatDate(c.sowingDate, i18n.language)}`;
    return c.status === 'ACTIVE' ? label : `${label} (${t(`enums.cycleStatus.${c.status}`)})`;
  }

  function startAgain() {
    if (!userId) return;
    newDraft(userId, params.cycleId);
    setResumed(false);
    setError(null);
  }

  async function send() {
    if (!cycleId || !category) return;
    setBusy(true);
    setError(null);
    try {
      await uploadDraftPhotos();
      const { photos, answers, id, description } = useProblemDraft.getState();
      const uploadIds = photos.flatMap((p) => (p.uploadId ? [p.uploadId] : []));
      if (uploadIds.length < photos.length) {
        setError(t('problem.photosFailed'));
        return;
      }
      // Answers to another category's questions stay in the draft but are not sent.
      const answered: Record<string, string> = {};
      for (const q of category.questions) {
        const answer = answers[q.code];
        if (answer) answered[q.code] = answer;
      }
      const problem = await call((c) =>
        c.POST('/api/v1/problems', {
          body: {
            id,
            cycleId,
            categoryId: category.id,
            description: description.trim() || undefined,
            answers: answered,
            photoUploadIds: uploadIds,
          },
        }),
      );
      queryClient.setQueryData(problemKeys.one(problem.id), problem);
      void queryClient.invalidateQueries({ queryKey: [...problemKeys.all, 'list'] });
      router.replace({ pathname: '/farmer/problem/[problemId]', params: { problemId: problem.id, sent: '1' } });
      clearDraft();
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  const complete = !!cycleId && !!category && draft.photos.length > 0;
  return (
    <Screen
      belowHeader
      title={t('problem.reportTitle')}
      subtitle={t('problem.reportSubtitle')}
      footer={
        <BigButton icon="send" onPress={send} loading={busy} disabled={!complete || busy}>
          {t('problem.send')}
        </BigButton>
      }
    >
      {resumed ? (
        <View style={styles.resumed}>
          <Text variant="bodyMedium" style={styles.flex}>
            {t('problem.resumed')}
          </Text>
          <Button compact onPress={startAgain} disabled={busy}>
            {t('problem.startAgain')}
          </Button>
        </View>
      ) : null}

      <QueryState query={farms}>
        {farms.data?.length === 0 ? (
          <Missing text={t('problem.needFarm')} button={t('farms.add')} onPress={() => router.push('/farmer/farm-form')} />
        ) : null}
        {farms.data && farms.data.length > 1 ? (
          <ChipSelect
            label={t('problem.farm')}
            options={farms.data.map((f) => f.id)}
            value={farmId}
            onChange={(id) => updateDraft({ farmId: id, cycleId: undefined })}
            optionLabel={(id) => farms.data.find((f) => f.id === id)?.name ?? ''}
          />
        ) : null}
      </QueryState>

      {farmId ? (
        <QueryState query={cycles}>
          {cycles.data?.length === 0 ? (
            <Missing
              text={t('problem.needCrop')}
              button={t('farm.startCycle')}
              onPress={() => router.push({ pathname: '/farmer/new-cycle/[farmId]', params: { farmId } })}
            />
          ) : (
            <ChipSelect
              label={t('problem.crop')}
              options={[...growing, ...closed].map((c) => c.id)}
              value={cycleId}
              onChange={(id) => updateDraft({ farmId, cycleId: id })}
              optionLabel={cycleLabel}
            />
          )}
        </QueryState>
      ) : null}

      <View style={styles.section}>
        <Text variant="titleSmall">{t('problem.category')}</Text>
        <QueryState query={categories}>
          <CategoryPicker
            categories={categories.data ?? []}
            value={draft.categoryId}
            onChange={(id) => updateDraft({ categoryId: id })}
          />
        </QueryState>
      </View>

      <View style={styles.section}>
        <Text variant="titleSmall">{t('problem.photos')}</Text>
        <DraftPhotos photos={draft.photos} />
      </View>

      {category?.questions.map((q) => (
        <ChipSelect
          key={q.code}
          label={name(q.names)}
          options={q.options.map((o) => o.code)}
          value={draft.answers[q.code]}
          onChange={(answer) => updateDraft({ answers: { ...draft.answers, [q.code]: answer } })}
          optionLabel={(code) => name(q.options.find((o) => o.code === code)?.names ?? {})}
          clearable
        />
      ))}

      <TextInput
        mode="outlined"
        label={`${t('problem.description')} (${t('common.optional')})`}
        placeholder={t('problem.descriptionPlaceholder')}
        value={draft.description}
        onChangeText={(description) => updateDraft({ description })}
        maxLength={MAX_DESCRIPTION}
        multiline
        numberOfLines={3}
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
      {complete ? null : <HelperText type="info">{t('problem.needed')}</HelperText>}
    </Screen>
  );
}

function Missing({ text, button, onPress }: { text: string; button: string; onPress: () => void }) {
  return (
    <View style={styles.missing}>
      <Text variant="bodyLarge">{text}</Text>
      <Button mode="outlined" icon="plus" onPress={onPress}>
        {button}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: 8 },
  missing: { gap: 8, alignItems: 'flex-start' },
  resumed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF6DD',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
