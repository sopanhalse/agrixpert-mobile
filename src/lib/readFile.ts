import { File } from 'expo-file-system';

/** Reads a file on the phone. Returns no bytes if it does not exist. */
export async function readFileBytes(uri: string): Promise<Uint8Array<ArrayBuffer>> {
  const file = new File(uri);
  return file.exists ? file.bytes() : new Uint8Array();
}
