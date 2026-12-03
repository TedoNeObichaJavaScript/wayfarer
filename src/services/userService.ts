import { updateProfile, User } from 'firebase/auth';
import {
  doc,
  DocumentData,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';

import { auth, db } from '../config/firebase';
import type { ProfileUpdate, UserProfile } from '../types/user';
import { withTimeout } from '../utils/errors';

const userDoc = (uid: string) => doc(db, 'users', uid);

function fallbackName(user: User): string {
  return user.displayName || user.email?.split('@')[0] || 'Traveler';
}

function toProfile(user: User, data: DocumentData | undefined): UserProfile {
  return {
    uid: user.uid,
    displayName: data?.displayName || fallbackName(user),
    email: data?.email ?? user.email ?? '',
    bio: data?.bio ?? '',
    photo: data?.photo ?? null,
    createdAt: data?.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
  };
}

export function createUserProfile(
  uid: string,
  { displayName, email }: { displayName: string; email: string },
): Promise<void> {
  return setDoc(userDoc(uid), {
    displayName,
    email,
    bio: '',
    photo: null,
    createdAt: serverTimestamp(),
  });
}

/**
 * Live profile subscription: any write (registration, profile edits, a new avatar) flows
 * straight back into the UI without manual refreshing.
 */
export function subscribeToUserProfile(
  user: User,
  onChange: (profile: UserProfile) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userDoc(user.uid),
    (snapshot) => onChange(toProfile(user, snapshot.data())),
    onError,
  );
}

export async function updateUserProfile(uid: string, update: ProfileUpdate): Promise<void> {
  // merge: also heals accounts whose profile document is missing.
  await withTimeout(setDoc(userDoc(uid), update, { merge: true }));
  if (update.displayName && auth.currentUser?.uid === uid) {
    await updateProfile(auth.currentUser, { displayName: update.displayName });
  }
}
