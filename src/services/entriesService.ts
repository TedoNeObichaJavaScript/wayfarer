import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentData,
  getDoc,
  getDocs,
  orderBy,
  query,
  QueryDocumentSnapshot,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';

import { db } from '../config/firebase';
import type { Entry, EntryInput } from '../types/entry';
import { withTimeout } from '../utils/errors';

/** Entries live under each user: users/{uid}/entries/{entryId}. */
const entriesCollection = (uid: string) => collection(db, 'users', uid, 'entries');
const entryDoc = (uid: string, entryId: string) => doc(db, 'users', uid, 'entries', entryId);

function toDate(value: unknown): Date {
  // A pending serverTimestamp() reads back as null until the server confirms it.
  return value instanceof Timestamp ? value.toDate() : new Date();
}

function fromFirestore(id: string, data: DocumentData): Entry {
  return {
    id,
    title: data.title ?? '',
    place: data.place ?? '',
    description: data.description ?? '',
    category: data.category ?? 'city',
    rating: data.rating ?? 0,
    visitedAt: toDate(data.visitedAt),
    isFavorite: Boolean(data.isFavorite),
    photo: data.photo ?? null,
    location: data.location ?? null,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function toFirestore(input: Partial<EntryInput>): DocumentData {
  const { visitedAt, ...rest } = input;
  return visitedAt ? { ...rest, visitedAt: Timestamp.fromDate(visitedAt) } : rest;
}

/** GET — every entry of the user, newest trip first. */
export async function fetchEntries(uid: string): Promise<Entry[]> {
  const snapshot = await withTimeout(
    getDocs(query(entriesCollection(uid), orderBy('visitedAt', 'desc'))),
  );
  return snapshot.docs.map((d: QueryDocumentSnapshot) => fromFirestore(d.id, d.data()));
}

/** GET one — returns null when the entry doesn't exist (e.g. deleted on another device). */
export async function fetchEntry(uid: string, entryId: string): Promise<Entry | null> {
  const snapshot = await withTimeout(getDoc(entryDoc(uid, entryId)));
  return snapshot.exists() ? fromFirestore(snapshot.id, snapshot.data()) : null;
}

/** POST */
export async function createEntry(uid: string, input: EntryInput): Promise<Entry> {
  const ref = await withTimeout(
    addDoc(entriesCollection(uid), {
      ...toFirestore(input),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );
  const now = new Date();
  return { ...input, id: ref.id, createdAt: now, updatedAt: now };
}

/** PUT / PATCH — accepts the full form or a partial change such as `{ isFavorite }`. */
export async function updateEntry(
  uid: string,
  entryId: string,
  changes: Partial<EntryInput>,
): Promise<void> {
  await withTimeout(
    updateDoc(entryDoc(uid, entryId), { ...toFirestore(changes), updatedAt: serverTimestamp() }),
  );
}

/** DELETE */
export async function deleteEntry(uid: string, entryId: string): Promise<void> {
  await withTimeout(deleteDoc(entryDoc(uid, entryId)));
}
