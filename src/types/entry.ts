import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export const CATEGORY_KEYS = ['nature', 'city', 'beach', 'mountains', 'culture', 'food'] as const;

export type Category = (typeof CATEGORY_KEYS)[number];

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export const CATEGORIES: Record<Category, { label: string; icon: IoniconName }> = {
  nature: { label: 'Nature', icon: 'leaf-outline' },
  city: { label: 'City', icon: 'business-outline' },
  beach: { label: 'Beach', icon: 'water-outline' },
  mountains: { label: 'Mountains', icon: 'trail-sign-outline' },
  culture: { label: 'Culture', icon: 'library-outline' },
  food: { label: 'Food', icon: 'restaurant-outline' },
};

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** A single travel memory, as used throughout the app (Firestore Timestamps already converted). */
export interface Entry {
  id: string;
  title: string;
  place: string;
  description: string;
  category: Category;
  /** 1–5 stars */
  rating: number;
  visitedAt: Date;
  isFavorite: boolean;
  /** Compressed JPEG as a data URI, or null when the entry has no photo. */
  photo: string | null;
  location: Coordinates | null;
  createdAt: Date;
  updatedAt: Date;
}

/** The user-editable part of an entry: what the form produces and the API accepts. */
export type EntryInput = Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>;
