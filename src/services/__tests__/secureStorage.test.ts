import { secureStorage } from '../secureStorage';

const mockStore = new Map<string, string>();
const MOCK_VALID_KEY = /^[\w.-]+$/;

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    if (!MOCK_VALID_KEY.test(key)) throw new Error(`Invalid SecureStore key: ${key}`);
    mockStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

// The key format Firebase Auth uses, which SecureStore would reject as-is.
const FIREBASE_KEY = 'firebase:authUser:AIzaSyExample:[DEFAULT]';

beforeEach(() => mockStore.clear());

describe('secureStorage', () => {
  it('round-trips a value under a Firebase-style key', async () => {
    await secureStorage.setItem(FIREBASE_KEY, '{"uid":"abc"}');
    await expect(secureStorage.getItem(FIREBASE_KEY)).resolves.toBe('{"uid":"abc"}');
  });

  it('splits large values into chunks below the SecureStore size limit', async () => {
    const big = 'x'.repeat(5000);
    await secureStorage.setItem(FIREBASE_KEY, big);
    for (const value of mockStore.values()) expect(value.length).toBeLessThanOrEqual(2048);
    expect(mockStore.size).toBeGreaterThan(2);
    await expect(secureStorage.getItem(FIREBASE_KEY)).resolves.toBe(big);
  });

  it('overwrites a longer previous value without leaving stale chunks', async () => {
    await secureStorage.setItem(FIREBASE_KEY, 'y'.repeat(5000));
    await secureStorage.setItem(FIREBASE_KEY, 'short');
    await expect(secureStorage.getItem(FIREBASE_KEY)).resolves.toBe('short');
    expect(mockStore.size).toBe(2); // one chunk + the count
  });

  it('removes every chunk', async () => {
    await secureStorage.setItem(FIREBASE_KEY, 'z'.repeat(4000));
    await secureStorage.removeItem(FIREBASE_KEY);
    expect(mockStore.size).toBe(0);
    await expect(secureStorage.getItem(FIREBASE_KEY)).resolves.toBeNull();
  });

  it('treats a partially written value as missing', async () => {
    await secureStorage.setItem(FIREBASE_KEY, 'w'.repeat(4000));
    const firstChunk = [...mockStore.keys()].find((key) => key.endsWith('__0'))!;
    mockStore.delete(firstChunk);
    await expect(secureStorage.getItem(FIREBASE_KEY)).resolves.toBeNull();
  });
});
