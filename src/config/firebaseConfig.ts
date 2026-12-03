/**
 * Firebase web-app configuration (Firebase console → Project settings → Your apps → Web app).
 *
 * These values only *identify* the Firebase project — they are not secrets and ship inside
 * every client build anyway. Access to data is protected by Firebase Authentication and the
 * Firestore Security Rules in `firestore.rules`, which only let a signed-in user read and
 * write their own documents.
 */
export const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
