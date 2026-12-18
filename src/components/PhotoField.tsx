import { Image, StyleSheet, View } from 'react-native';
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
          <Button icon="delete" onPress={() => onChange(null)}>
            {t('photo.remove')}
          </Button>
        </>
      ) : (
        <View style={styles.row}>
          <Button mode="outlined" icon="camera" onPress={() => choose('camera')} style={styles.flex}>
            {t('photo.camera')}
          </Button>
          <Button mode="outlined" icon="image" onPress={() => choose('gallery')} style={styles.flex}>
            {t('photo.gallery')}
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
  preview: { width: '100%', aspectRatio: 4 / 3, borderRadius: 8, backgroundColor: '#E0E0E0' },
});
