import { Platform } from 'react-native';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  connectAuthEmulator,
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  Firestore,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';

import { secureStorage } from '../services/secureStorage';
import { firebaseConfig } from './firebaseConfig';

/**
 * Local development can run against the Firebase Emulator Suite instead of a real project:
 * set EXPO_PUBLIC_USE_FIREBASE_EMULATOR=true (see README → "Running against the emulators").
 */
const useEmulator = process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATOR === 'true';
const emulatorHost =
  process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST ??
  Platform.select({ android: '10.0.2.2', default: '127.0.0.1' });

const emulatorConfig = {
  apiKey: 'demo-api-key',
  authDomain: 'demo-wayfarer.firebaseapp.com',
  projectId: 'demo-wayfarer',
  appId: 'demo-app-id',
};

export const isFirebaseConfigured =
  useEmulator || !Object.values(firebaseConfig).some((value) => value.startsWith('YOUR_'));

const app: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp(useEmulator ? emulatorConfig : firebaseConfig);

function createAuth(): Auth {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(secureStorage) });
  } catch {
    // initializeAuth throws if it already ran (e.g. after a Fast Refresh) — reuse that instance.
    return getAuth(app);
  }
}

function createFirestore(): Firestore {
  try {
    return initializeFirestore(app, { ignoreUndefinedProperties: true });
  } catch {
    return getFirestore(app);
  }
}

export const auth = createAuth();
export const db = createFirestore();

if (useEmulator) {
  try {
    connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, emulatorHost, 8080);
  } catch {
    // Already connected during a previous Fast Refresh.
  }
}
