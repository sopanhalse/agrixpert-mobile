import { useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Button, Icon, IconButton, Text } from 'react-native-paper';
import {
  addDraftPhotos,
  MAX_PROBLEM_PHOTOS,
  removeDraftPhoto,
  retryDraftPhotos,
  type DraftPhoto,
} from '@/lib/problemDraft';
import { pickPhotos } from '@/lib/upload';

/** The photos of the unsent report. They upload in the background as soon as they are added. */
export function DraftPhotos({ photos }: { photos: DraftPhoto[] }) {
  const { t } = useTranslation();
  const left = MAX_PROBLEM_PHOTOS - photos.length;

  async function add(source: 'camera' | 'gallery') {
    const picked = await pickPhotos(source, left);
    if (picked.length) addDraftPhotos(picked);
  }

  return (
    <View style={styles.wrap}>
      <Text variant="bodyMedium" style={styles.hint}>
        {t('problem.photosHint', { count: photos.length, max: MAX_PROBLEM_PHOTOS })}
      </Text>
      {photos.length ? (
        <View style={styles.row}>
          {photos.map((p, i) => (
            <Thumbnail key={p.key} photo={p} number={i + 1} />
          ))}
        </View>
      ) : null}
      {left > 0 ? (
        <View style={styles.row}>
          {Platform.OS === 'web' ? null : (
            <Button mode="outlined" icon="camera" onPress={() => add('camera')} style={styles.flex}>
              {t('photo.camera')}
            </Button>
          )}
          <Button
            mode="outlined"
            icon="image"
            onPress={() => add('gallery')}
            style={Platform.OS === 'web' ? undefined : styles.flex}
          >
            {t(Platform.OS === 'web' ? 'problem.addPhotos' : 'photo.gallery')}
          </Button>
        </View>
      ) : null}
    </View>
  );
}

function Thumbnail({ photo, number }: { photo: DraftPhoto; number: number }) {
  const { t } = useTranslation();
  // A browser forgets the picture itself when the page is reloaded; an uploaded photo is still safe.
  const [missing, setMissing] = useState(false);
  const uploading = !photo.uploadId && !photo.failed;
  return (
    <View style={styles.thumb}>
      {missing ? (
        <View style={styles.center}>
          <Icon source="image-check" size={32} color="#2E7D32" />
        </View>
      ) : (
        <Image
          source={{ uri: photo.uri }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setMissing(true)}
          accessibilityLabel={t('problem.photoNumber', { number })}
        />
      )}
      {uploading ? (
        <View style={[styles.center, styles.overlay]}>
          <ActivityIndicator color="#FFFFFF" accessibilityLabel={t('photo.uploading')} />
        </View>
      ) : null}
      {photo.failed ? (
        <View style={[styles.center, styles.overlay]}>
          <IconButton
            icon="reload"
            mode="contained"
            accessibilityLabel={t('common.retry')}
            onPress={retryDraftPhotos}
          />
        </View>
      ) : null}
      <IconButton
        icon="close"
        mode="contained"
        size={18}
        style={styles.remove}
        accessibilityLabel={t('photo.remove')}
        onPress={() => removeDraftPhoto(photo.key)}
      />
    </View>
  );
}

const SIZE = 104;
const styles = StyleSheet.create({
  wrap: { gap: 8 },
  hint: { color: '#4A5A4A' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flex: { flex: 1 },
  thumb: { width: SIZE, height: SIZE, borderRadius: 10, overflow: 'hidden', backgroundColor: '#E3EAE0' },
  image: { width: SIZE, height: SIZE },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  overlay: { backgroundColor: 'rgba(0,0,0,0.45)' },
  remove: { position: 'absolute', top: 0, right: 0, margin: 2 },
});
