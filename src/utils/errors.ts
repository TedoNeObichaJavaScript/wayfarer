import { FirebaseError } from 'firebase/app';

const MESSAGES: Record<string, string> = {
  // Firebase Auth
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/user-not-found': 'Incorrect email or password.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/email-already-in-use': 'An account with this email already exists. Try logging in.',
  'auth/weak-password': 'That password is too weak. Use at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'No internet connection. Check your network and try again.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/missing-email': 'Enter the email address of your account.',
  'auth/requires-recent-login': 'For your security, log out and log in again, then retry.',
  // Cloud Firestore
  'permission-denied': "You don't have permission to do that. Try logging in again.",
  unavailable: "Can't reach the server right now. Check your connection and try again.",
  'deadline-exceeded': 'The server took too long to answer. Please try again.',
  'not-found': 'This memory no longer exists.',
  'resource-exhausted': 'The service is busy right now. Please try again later.',
  'invalid-argument': 'Some of the data could not be saved. Please check the form.',
};

export const DEFAULT_ERROR_MESSAGE = 'Something went wrong. Please try again.';

/** Thrown by {@link withTimeout} so callers can tell a slow network from a server error. */
export class TimeoutError extends Error {
  constructor(message = "Can't reach the server right now. Check your connection and try again.") {
    super(message);
    this.name = 'TimeoutError';
  }
}

/** Turns any thrown value into a short, user-facing sentence. */
export function getErrorMessage(error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string {
  if (error instanceof FirebaseError) {
    return MESSAGES[error.code] ?? fallback;
  }
  if (error instanceof TimeoutError) {
    return error.message;
  }
  if (error instanceof Error && /offline|network/i.test(error.message)) {
    return MESSAGES.unavailable;
  }
  return fallback;
}

/** True when Firebase rejected a password the user typed (e.g. on re-authentication). */
export function isWrongPasswordError(error: unknown): boolean {
  return (
    error instanceof FirebaseError &&
    (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password')
  );
}

/**
 * Rejects if `promise` hasn't settled within `ms`. Firestore queues writes while offline and
 * only resolves once the server acknowledges them, which would otherwise leave a spinner forever.
 */
export function withTimeout<T>(promise: Promise<T>, ms = 15000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new TimeoutError()), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
