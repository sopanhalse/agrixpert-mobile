import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { HelperText, TextInput } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { BigButton } from '@/components/BigButton';
import { DateField } from '@/components/DateField';
import { PhotoField } from '@/components/PhotoField';
import { call } from '@/lib/api';
import { todayIso } from '@/lib/dates';
import { errorMessage } from '@/lib/errors';
import { keys } from '@/lib/farmData';
import { uploadPhoto, type LocalPhoto } from '@/lib/upload';

/**
 * Add a soil test report as a photo of the paper report (spec 3.2). The API also accepts PDFs;
 * picking a PDF file on the phone can be added later with expo-document-picker.
 */
export default function SoilReportScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  const [reportDate, setReportDate] = useState<string | undefined>(todayIso());
  const [notes, setNotes] = useState('');
  const [uploadId, setUploadId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changePhoto(next: LocalPhoto | null) {
    setPhoto(next);
    setUploadId(null);
  }

  async function save() {
    if (!photo || !reportDate) return;
    setBusy(true);
    setError(null);
    try {
      // Keep the uploadId so a retry after a failed save does not upload the photo again.
      const id = uploadId ?? (await uploadPhoto(photo, 'SOIL_REPORT'));
      setUploadId(id);
      await call((c) =>
        c.POST('/api/v1/farms/{farmId}/soil-reports', {
          params: { path: { farmId } },
          body: { uploadId: id, reportDate, notes: notes.trim() || undefined },
        }),
      );
      await queryClient.invalidateQueries({ queryKey: keys.soilReports(farmId) });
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
      title={t('soilReport.title')}
      subtitle={t('soilReport.subtitle')}
      footer={
        <BigButton onPress={save} disabled={!photo || !reportDate || busy} loading={busy}>
          {busy ? t('photo.uploading') : t('common.save')}
        </BigButton>
      }
    >
      <PhotoField label={t('soilReport.photo')} value={photo} onChange={changePhoto} />
      <DateField label={t('soilReport.date')} value={reportDate} onChange={setReportDate} maximumDate={todayIso()} />
      <TextInput
        mode="outlined"
        label={`${t('soilReport.notes')} (${t('common.optional')})`}
        value={notes}
        onChangeText={setNotes}
        multiline
        maxLength={1000}
      />
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}
