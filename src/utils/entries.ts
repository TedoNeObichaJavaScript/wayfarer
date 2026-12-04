import { CATEGORIES, CATEGORY_KEYS, Category, Entry } from '../types/entry';

export type SortMode = 'newest' | 'oldest' | 'rating';

export const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'rating', label: 'Top rated' },
];

/** Lower-cases and strips accents, so "plovdiv" finds "Plovdiv" and "zurich" finds "Zürich". */
export function foldText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/** Every word of the query must appear in the title, place, notes or category name. */
export function searchEntries(entries: Entry[], query: string): Entry[] {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return entries;

  return entries.filter((entry) => {
    const haystack = foldText(
      [entry.title, entry.place, entry.description, CATEGORIES[entry.category].label].join(' '),
    );
    return words.every((word) => haystack.includes(word));
  });
}

const byVisitDate = (a: Entry, b: Entry) => a.visitedAt.getTime() - b.visitedAt.getTime();

/** Returns a sorted copy; ties in rating are broken by the most recent visit. */
export function sortEntries(entries: Entry[], mode: SortMode): Entry[] {
  const sorted = [...entries];
  switch (mode) {
    case 'newest':
      return sorted.sort((a, b) => byVisitDate(b, a));
    case 'oldest':
      return sorted.sort(byVisitDate);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || byVisitDate(b, a));
  }
}

/** How many entries each category has, in the canonical category order, skipping empty ones. */
export function countByCategory(entries: Entry[]): { category: Category; count: number }[] {
  const counts = new Map<Category, number>();
  for (const entry of entries) counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
  return CATEGORY_KEYS.filter((key) => counts.has(key)).map((category) => ({
    category,
    count: counts.get(category)!,
  }));
}
