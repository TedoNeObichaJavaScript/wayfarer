import { FirebaseError } from 'firebase/app';

import {
  DEFAULT_ERROR_MESSAGE,
  getErrorMessage,
  isWrongPasswordError,
  TimeoutError,
  withTimeout,
} from '../errors';

describe('getErrorMessage', () => {
  it('maps Firebase Auth codes to friendly text', () => {
    expect(getErrorMessage(new FirebaseError('auth/invalid-credential', 'raw'))).toBe(
      'Incorrect email or password.',
    );
    expect(getErrorMessage(new FirebaseError('auth/email-already-in-use', 'raw'))).toMatch(
      /already exists/,
    );
  });

  it('maps Firestore codes to friendly text', () => {
    expect(getErrorMessage(new FirebaseError('unavailable', 'raw'))).toMatch(/reach the server/);
  });

  it('falls back for unknown errors', () => {
    expect(getErrorMessage(new FirebaseError('auth/some-new-code', 'raw'))).toBe(
      DEFAULT_ERROR_MESSAGE,
    );
    expect(getErrorMessage('boom', 'Custom fallback')).toBe('Custom fallback');
  });

  it('recognises offline errors from plain Errors', () => {
    expect(getErrorMessage(new Error('Failed to get document because the client is offline.'))).toMatch(
      /reach the server/,
    );
  });
});

describe('withTimeout', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('resolves when the promise settles in time', async () => {
    const result = withTimeout(Promise.resolve(42), 1000);
    await expect(result).resolves.toBe(42);
  });

  it('passes through the original rejection', async () => {
    const error = new Error('denied');
    await expect(withTimeout(Promise.reject(error), 1000)).rejects.toBe(error);
  });

  it('rejects with TimeoutError when the promise hangs', async () => {
    const hanging = new Promise<never>(() => {});
    const result = withTimeout(hanging, 1000);
    jest.advanceTimersByTime(1000);
    await expect(result).rejects.toBeInstanceOf(TimeoutError);
  });
});

describe('isWrongPasswordError', () => {
  it('recognises rejected passwords only', () => {
    expect(isWrongPasswordError(new FirebaseError('auth/invalid-credential', 'raw'))).toBe(true);
    expect(isWrongPasswordError(new FirebaseError('auth/wrong-password', 'raw'))).toBe(true);
    expect(isWrongPasswordError(new FirebaseError('auth/network-request-failed', 'raw'))).toBe(
      false,
    );
    expect(isWrongPasswordError(new Error('auth/invalid-credential'))).toBe(false);
  });
});
