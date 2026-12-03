import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Shrinks a photo and returns it as a JPEG data URI small enough to live inside a Firestore
 * document (max 1 MiB) — so photos work on Firebase's free plan without Cloud Storage.
 */
export async function compressToDataUri(
  uri: string,
  { width, maxWidth, quality }: { width: number; maxWidth: number; quality: number },
): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  if (width > maxWidth) {
    context.resize({ width: maxWidth, height: null });
  }
  const image = await context.renderAsync();
  const result = await image.saveAsync({ compress: quality, format: SaveFormat.JPEG, base64: true });
  if (!result.base64) throw new Error('Image compression returned no data');
  return `data:image/jpeg;base64,${result.base64}`;
}
