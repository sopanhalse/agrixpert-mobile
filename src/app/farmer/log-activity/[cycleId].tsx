import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { HelperText, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { ChipSelect } from '@/components/ChipSelect';
import { DateField } from '@/components/DateField';
import { PhotoField } from '@/components/PhotoField';
import { call, type Schemas } from '@/lib/api';
import { todayIso } from '@/lib/dates';
import { ACTIVITY_TYPES } from '@/lib/enums';
import { errorMessage } from '@/lib/errors';
import { keys, newId, useCycle } from '@/lib/farmData';
import { uploadPhoto, type LocalPhoto } from '@/lib/upload';

type ActivityType = Schemas['ActivityRequest']['type'];

/**
 * Log what was done on the field, with an optional photo (spec 3.3). The farmer records what they
 * did; the app never suggests products or doses.
 */
export default function LogActivityScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { cycleId } = useLocalSearchParams<{ cycleId: string }>();
  const cycle = useCycle(cycleId);

  const [id] = useState(newId);
  const [type, setType] = useState<ActivityType>();
  const [date, setDate] = useState<string | undefined>(todayIso());
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changePhoto(next: LocalPhoto | null) {
    setPhoto(next);
    setUploadId(null);
  }

  async function save() {
    if (!type || !date) return;
    setBusy(true);
    setError(null);
    try {
      let photoUploadId = uploadId ?? undefined;
      if (photo && !photoUploadId) {
        photoUploadId = await uploadPhoto(photo, 'CROP_ACTIVITY_PHOTO');
        setUploadId(photoUploadId);
      }
      await call((c) =>
        c.POST('/api/v1/cycles/{cycleId}/activities', {
          params: { path: { cycleId } },
          body: { id, type, activityDate: date, notes: notes.trim() || undefined, photoUploadId },
        }),
      );
      await queryClient.invalidateQueries({ queryKey: keys.activities(cycleId) });
      router.back();
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      belowHeader
      title={t('activityForm.title')}
      footer={
        <BigButton onPress={save} disabled={!type || !date || busy} loading={busy}>
          {busy && photo && !uploadId ? t('photo.uploading') : t('common.save')}
        </BigButton>
      }
    >
      <ChipSelect
        label={t('activityForm.type')}
        options={ACTIVITY_TYPES}
        value={type}
        onChange={setType}
        optionLabel={(v) => t(`enums.activityType.${v}`)}
      />
      <DateField
        label={t('activityForm.date')}
        value={date}
        onChange={setDate}
        minimumDate={cycle.data?.sowingDate}
        maximumDate={todayIso()}
      />
      <TextInput
        mode="outlined"
        label={`${t('activityForm.notes')} (${t('common.optional')})`}
        placeholder={t('activityForm.notesPlaceholder')}
        value={notes}
        onChangeText={setNotes}
        multiline
        maxLength={1000}
      />
      <PhotoField label={`${t('activityForm.photo')} (${t('common.optional')})`} value={photo} onChange={changePhoto} />
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}
