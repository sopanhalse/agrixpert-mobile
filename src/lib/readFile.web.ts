/** Web version of readFile.ts: in a browser the photo is a blob: or data: URL, which fetch can read. */
export async function readFileBytes(uri: string): Promise<Uint8Array<ArrayBuffer>> {
  const response = await fetch(uri);
  return new Uint8Array(await response.arrayBuffer());
}
