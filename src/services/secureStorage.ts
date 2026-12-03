import * as SecureStore from 'expo-secure-store';

/**
 * Storage adapter that keeps the Firebase Auth session in the device's encrypted store
 * (Android Keystore / iOS Keychain) instead of plain-text AsyncStorage.
 *
 * SecureStore has two constraints the Firebase SDK doesn't know about:
 *  - keys may only contain letters, digits, ".", "-" and "_" (Firebase uses ":" and "[ ]")
 *  - values should stay under ~2 KB, while a serialized Firebase user is often larger
 * so keys are sanitized and values are split into chunks.
 */
const CHUNK_SIZE = 1800;

const sanitizeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');
const countKey = (base: string) => `${base}__count`;
const chunkKey = (base: string, index: number) => `${base}__${index}`;

function splitIntoChunks(value: string): string[] {
  if (value.length === 0) return [''];
  const chunks: string[] = [];
  for (let i = 0; i < value.length; i += CHUNK_SIZE) {
    chunks.push(value.slice(i, i + CHUNK_SIZE));
  }
  return chunks;
}

async function getItem(key: string): Promise<string | null> {
  const base = sanitizeKey(key);
  const rawCount = await SecureStore.getItemAsync(countKey(base));
  if (rawCount === null) return null;

  const count = Number(rawCount);
  const parts = await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(chunkKey(base, i))),
  );
  // A missing chunk means the value was only partially written — treat it as absent.
  if (parts.some((part) => part === null)) return null;
  return parts.join('');
}

async function removeItem(key: string): Promise<void> {
  const base = sanitizeKey(key);
  const rawCount = await SecureStore.getItemAsync(countKey(base));
  const count = rawCount === null ? 0 : Number(rawCount);
  await SecureStore.deleteItemAsync(countKey(base));
  await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(chunkKey(base, i))),
  );
}

async function setItem(key: string, value: string): Promise<void> {
  const base = sanitizeKey(key);
  await removeItem(key);
  const chunks = splitIntoChunks(value);
  await Promise.all(chunks.map((chunk, i) => SecureStore.setItemAsync(chunkKey(base, i), chunk)));
  // Written last, so a crash mid-write leaves no count and the value reads as absent.
  await SecureStore.setItemAsync(countKey(base), String(chunks.length));
}

export const secureStorage = { getItem, setItem, removeItem };
