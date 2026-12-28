import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Card, HelperText, Icon, Text } from 'react-native-paper';
import { Screen } from '@/components/Screen';
import { Grid } from '@/components/Grid';
import { QueryState } from '@/components/QueryState';
import { call } from '@/lib/api';
import { formatDate, toIsoDate } from '@/lib/dates';
import { confirm } from '@/lib/confirm';
import { errorMessage } from '@/lib/errors';
import { DOCUMENT_TYPES, REQUIRED_DOCUMENTS, useMyExpert, useSetMyExpert, type DocumentType } from '@/lib/expertData';
import { pickPhoto, uploadPhoto } from '@/lib/upload';

/**
 * Verification documents (spec 3.6), photographed with the camera or picked from the gallery.
 * They go to a private bucket that only admins can open.
 */
export default function ExpertDocumentsScreen() {
  const { t, i18n } = useTranslation();
  const me = useMyExpert();
  const setMe = useSetMyExpert();
  const [busyType, setBusyType] = useState<DocumentType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const editable = me.data?.editable ?? false;

  async function add(type: DocumentType, source: 'camera' | 'gallery') {
    setError(null);
    const photo = await pickPhoto(source);
    if (!photo) return;
    setBusyType(type);
    try {
      const uploadId = await uploadPhoto(photo, 'EXPERT_DOCUMENT');
      setMe(await call((c) => c.POST('/api/v1/experts/me/documents', { body: { uploadId, type } })));
    } catch (e) {
      setError(errorMessage(t, e));
    } finally {
      setBusyType(null);
    }
  }

  async function confirmRemove(documentId: string) {
    const confirmed = await confirm({
      title: t('expertDocuments.removeTitle'),
      cancelLabel: t('common.cancel'),
      confirmLabel: t('expertDocuments.remove'),
    });
    if (!confirmed) return;
    setError(null);
    try {
      setMe(await call((c) => c.DELETE('/api/v1/experts/me/documents/{documentId}', { params: { path: { documentId } } })));
    } catch (e) {
      setError(errorMessage(t, e));
    }
  }

  return (
    <Screen layout="page" belowHeader title={t('expertDocuments.title')} subtitle={t('expertDocuments.subtitle')}>
      <QueryState query={me}>
        <Grid min={320}>
          {DOCUMENT_TYPES.map((type) => {
            const docs = me.data?.documents.filter((d) => d.type === type) ?? [];
            const required = REQUIRED_DOCUMENTS.includes(type);
            return (
              <Card key={type} mode="outlined">
                <Card.Title
                  title={t(`expertDocuments.types.${type}`)}
                  titleVariant="titleMedium"
                  titleNumberOfLines={2}
                  subtitle={required ? t('expertDocuments.required') : t('common.optional')}
                  left={(p) => (
                    <Icon
                      {...p}
                      source={docs.length ? 'check-circle' : 'file-outline'}
                      color={docs.length ? '#2E7D32' : undefined}
                    />
                  )}
                />
                <Card.Content style={styles.content}>
                  {docs.map((d) => (
                    <View key={d.id} style={styles.row}>
                      <Text variant="bodyMedium" style={styles.flex}>
                        {t('expertDocuments.uploadedOn', { date: formatDate(toIsoDate(new Date(d.uploadedAt)), i18n.language) })}
                        {d.status === 'CHECKED' ? ` · ${t('expertDocuments.checked')}` : ''}
                      </Text>
                      {editable ? (
                        <Button compact onPress={() => confirmRemove(d.id)}>
                          {t('expertDocuments.remove')}
                        </Button>
                      ) : null}
                    </View>
                  ))}
                  {editable ? (
                    <View style={styles.row}>
                      {Platform.OS === 'web' ? null : (
                        <Button
                          mode="outlined"
                          icon="camera"
                          style={styles.flex}
                          loading={busyType === type}
                          disabled={busyType !== null}
                          onPress={() => add(type, 'camera')}
                        >
                          {t('photo.camera')}
                        </Button>
                      )}
                      <Button
                        mode="outlined"
                        icon="image"
                        style={styles.flex}
                        loading={Platform.OS === 'web' && busyType === type}
                        disabled={busyType !== null}
                        onPress={() => add(type, 'gallery')}
                      >
                        {t(Platform.OS === 'web' ? 'web.choosePhoto' : 'photo.gallery')}
                      </Button>
                    </View>
                  ) : null}
                </Card.Content>
              </Card>
            );
          })}
        </Grid>
        <Text variant="bodySmall">{t('expertDocuments.privacy')}</Text>
      </QueryState>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
});
