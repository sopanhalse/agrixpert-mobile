import { Image, Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Text } from 'react-native-paper';
import { pickPhoto, type LocalPhoto } from '@/lib/upload';

interface Props {
  label: string;
  value: LocalPhoto | null;
  onChange: (photo: LocalPhoto | null) => void;
}

/** Take a photo or choose one from the gallery, with a preview and a remove button. */
export function PhotoField({ label, value, onChange }: Props) {
  const { t } = useTranslation();

  async function choose(source: 'camera' | 'gallery') {
    const photo = await pickPhoto(source);
    if (photo) onChange(photo);
  }

  return (
    <View style={styles.wrap}>
      <Text variant="titleSmall">{label}</Text>
      {value ? (
        <>
          <Image source={{ uri: value.uri }} style={styles.preview} resizeMode="cover" />
          <Button icon="delete" onPress={() => onChange(null)} style={Platform.OS === 'web' ? styles.removeWeb : undefined}>
            {t('photo.remove')}
          </Button>
        </>
      ) : (
        <View style={styles.row}>
          {Platform.OS === 'web' ? null : (
            <Button mode="outlined" icon="camera" onPress={() => choose('camera')} style={styles.flex}>
              {t('photo.camera')}
            </Button>
          )}
          <Button
            mode="outlined"
            icon="image"
            onPress={() => choose('gallery')}
            style={Platform.OS === 'web' ? undefined : styles.flex}
          >
            {t(Platform.OS === 'web' ? 'web.choosePhoto' : 'photo.gallery')}
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  removeWeb: { alignSelf: 'flex-start' },
  preview: {
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 320 : undefined,
    aspectRatio: 4 / 3,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
});
