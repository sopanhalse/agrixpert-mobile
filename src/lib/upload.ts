import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { call, type Schemas } from './api';

type Purpose = Schemas['PresignRequest']['purpose'];

export interface LocalPhoto {
  uri: string;
  width: number;
}

/** Longest edge after compression; enough for an expert to see leaf spots, small enough for 2G/3G. */
const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.7;
const ATTEMPTS = 3;

/** Opens the camera or the gallery. Returns null if the user cancels or denies permission. */
export async function pickPhoto(source: 'camera' | 'gallery'): Promise<LocalPhoto | null> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, exif: false };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled || result.assets.length === 0) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, width: asset.width };
}

/** Resizes to at most MAX_EDGE wide and re-encodes as JPEG, which also strips EXIF/GPS metadata. */
async function compress(photo: LocalPhoto): Promise<string> {
  const context = ImageManipulator.manipulate(photo.uri);
  if (photo.width > MAX_EDGE) context.resize({ width: MAX_EDGE });
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY });
  return saved.uri;
}

/**
 * Compresses a photo, asks the API for a signed upload URL and PUTs the file to S3. Returns the
 * uploadId to attach to an activity or soil report. Each step is retried a few times because
 * rural connections drop often; a failed attempt leaves only an unused PENDING upload behind.
 */
export async function uploadPhoto(photo: LocalPhoto, purpose: Purpose): Promise<string> {
  const uri = await compress(photo);
  const blob = await (await fetch(uri)).blob();
  return withRetry(async () => {
    const presign = await call((c) =>
      c.POST('/api/v1/uploads/presign', {
        body: { purpose, contentType: 'image/jpeg', sizeBytes: blob.size },
      }),
    );
    const put = await fetch(presign.uploadUrl, {
      method: presign.method,
      headers: presign.headers,
      body: blob,
    });
    if (!put.ok) throw new TypeError(`Upload failed with ${put.status}`);
    return presign.uploadId;
  });
}

async function withRetry<T>(task: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      return await task();
    } catch (e) {
      lastError = e;
      // Only network-level failures are worth retrying; API errors (4xx) will not change.
      if (!(e instanceof TypeError) || attempt === ATTEMPTS) break;
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
  throw lastError;
}
