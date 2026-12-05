/**
 * Firebase web-app configuration (Firebase console → Project settings → Your apps → Web app).
 *
 * These values only *identify* the Firebase project — they are not secrets and ship inside
 * every client build anyway. Access to data is protected by Firebase Authentication and the
 * Firestore Security Rules in `firestore.rules`, which only let a signed-in user read and
 * write their own documents.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyDF_LRvDO1U54UfrEaWfiyAcJaJQRlE5CU',
  authDomain: 'wayfarer-1a2b3.firebaseapp.com',
  projectId: 'wayfarer-1a2b3',
  storageBucket: 'wayfarer-1a2b3.firebasestorage.app',
  messagingSenderId: '832439717459',
  appId: '1:832439717459:web:d4873591c26e2d473300a6',
};
