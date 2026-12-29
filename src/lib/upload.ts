import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { fetch } from 'expo/fetch';
import { Platform } from 'react-native';
import { call, type Schemas } from './api';
import { readFileBytes } from './readFile';

type Purpose = Schemas['PresignRequest']['purpose'];

export interface LocalPhoto {
  uri: string;
  width: number;
}

/** The compressed photo could not be read back from the phone's storage. */
export class PhotoUnreadableError extends Error {}

/** Longest edge after compression; enough for an expert to see leaf spots, small enough for 2G/3G. */
const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.7;
const ATTEMPTS = 3;
/** Enough for a photo on 2G; after that the connection has stalled. */
const UPLOAD_TIMEOUT_MS = 120_000;

/** One photo, or null if the user cancels or denies permission. */
export async function pickPhoto(source: 'camera' | 'gallery'): Promise<LocalPhoto | null> {
  return (await pickPhotos(source, 1))[0] ?? null;
}

/** Opens the camera (one photo) or the gallery (up to `limit`). Empty if the user cancels or denies permission. */
export async function pickPhotos(source: 'camera' | 'gallery', limit: number): Promise<LocalPhoto[]> {
  // Browsers have no permission step, and only open the picker directly from the button press.
  if (Platform.OS !== 'web') {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return [];
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, exif: false };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync({
          ...options,
          allowsMultipleSelection: limit > 1,
          selectionLimit: limit,
        });
  if (result.canceled) return [];
  // Browsers ignore selectionLimit.
  return result.assets.slice(0, limit).map(({ uri, width }) => ({ uri, width }));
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
  // Read the bytes directly and check they are a JPEG. fetch() on a local file once returned the text
  // "File not found", which was uploaded and rejected by the API as "not a photo".
  const uri = await compress(photo);
  const bytes = await readFileBytes(uri);
  if (!isJpeg(bytes)) throw new PhotoUnreadableError(uri);
  const size = bytes.byteLength;
  return withRetry(async () => {
    const presign = await call((c) =>
      c.POST('/api/v1/uploads/presign', {
        body: { purpose, contentType: 'image/jpeg', sizeBytes: size },
      }),
    );
    const stalled = new AbortController();
    const timer = setTimeout(() => stalled.abort(), UPLOAD_TIMEOUT_MS);
    const put = await fetch(String(presign.uploadUrl), {
      method: presign.method,
      headers: presign.headers,
      body: bytes,
      signal: stalled.signal,
    })
      .catch((e: unknown) => {
        // The request itself failed, so the connection did. The app treats TypeError as "no network".
        throw new TypeError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => clearTimeout(timer));
    if (!put.ok) throw new TypeError(`Upload failed with ${put.status}`);
    return presign.uploadId;
  });
}

/** JPEG files start with the bytes FF D8 FF. */
function isJpeg(bytes: Uint8Array): boolean {
  return bytes.byteLength > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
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
