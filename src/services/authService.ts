import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';

import { auth } from '../config/firebase';
import { withTimeout } from '../utils/errors';
import { createUserProfile } from './userService';

export interface RegisterData {
  displayName: string;
  email: string;
  password: string;
}

export async function register({ displayName, email, password }: RegisterData): Promise<void> {
  const credential = await withTimeout(createUserWithEmailAndPassword(auth, email, password));
  await updateProfile(credential.user, { displayName });
  await withTimeout(createUserProfile(credential.user.uid, { displayName, email }));
}

export async function login(email: string, password: string): Promise<void> {
  await withTimeout(signInWithEmailAndPassword(auth, email, password));
}

/**
 * Emails a password-reset link. With email-enumeration protection on (the Firebase default),
 * this also succeeds for unknown addresses, so the UI must not claim the account exists.
 */
export async function sendPasswordReset(email: string): Promise<void> {
  await withTimeout(sendPasswordResetEmail(auth, email));
}

/**
 * Firebase only lets a user change their password right after signing in, so the current
 * password is checked first (re-authentication) — which also stops someone using an unlocked
 * phone from taking over the account.
 */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const user = auth.currentUser;
  if (!user?.email) throw new Error('Not signed in');
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await withTimeout(reauthenticateWithCredential(user, credential));
  await withTimeout(updatePassword(user, newPassword));
}

export function logout(): Promise<void> {
  return signOut(auth);
}
