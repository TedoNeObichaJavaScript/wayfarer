import type { Category, Entry } from '../types/entry';
import { countByCategory, foldText } from './entries';

export interface TravelStats {
  total: number;
  favorites: number;
  withGps: number;
  /** Mean star rating, or null for an empty journal. */
  averageRating: number | null;
  /** Distinct countries, read from places written as "City, Country". */
  countries: number;
  /** Memories whose visit falls in the current calendar year. */
  thisYear: number;
  /** Most used category; ties go to the one listed first in the category picker. */
  topCategory: Category | null;
}

/** "Plovdiv, Bulgaria" → "Bulgaria". A place without a comma has no recognisable country. */
export function countryOf(place: string): string | null {
  const parts = place.split(',');
  if (parts.length < 2) return null;
  const country = parts[parts.length - 1].trim();
  return country || null;
}

export function computeTravelStats(entries: Entry[], now = new Date()): TravelStats {
  const countries = new Set<string>();
  let ratingSum = 0;

  for (const entry of entries) {
    ratingSum += entry.rating;
    const country = countryOf(entry.place);
    if (country) countries.add(foldText(country));
  }

  const top = countByCategory(entries).reduce<{ category: Category; count: number } | null>(
    (best, current) => (!best || current.count > best.count ? current : best),
    null,
  );

  return {
    total: entries.length,
    favorites: entries.filter((e) => e.isFavorite).length,
    withGps: entries.filter((e) => e.location).length,
    averageRating: entries.length ? ratingSum / entries.length : null,
    countries: countries.size,
    thisYear: entries.filter((e) => e.visitedAt.getFullYear() === now.getFullYear()).length,
    topCategory: top?.category ?? null,
  };
}
