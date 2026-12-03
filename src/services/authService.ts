import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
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

export function logout(): Promise<void> {
  return signOut(auth);
}
