import type { Entry } from '../../types/entry';
import { countByCategory, foldText, searchEntries, sortEntries } from '../entries';

const entry = (overrides: Partial<Entry>): Entry => ({
  id: overrides.id ?? 'id',
  title: 'Untitled',
  place: 'Somewhere',
  description: '',
  category: 'city',
  rating: 3,
  visitedAt: new Date(2025, 0, 1),
  isFavorite: false,
  photo: null,
  location: null,
  createdAt: new Date(2025, 0, 1),
  updatedAt: new Date(2025, 0, 1),
  ...overrides,
});

const rila = entry({
  id: 'rila',
  title: 'Seven Rila Lakes',
  place: 'Rila, Bulgaria',
  description: 'Sunrise hike above the clouds',
  category: 'mountains',
  rating: 5,
  visitedAt: new Date(2025, 7, 14),
});
const zurich = entry({
  id: 'zurich',
  title: 'Old town walk',
  place: 'Zürich, Switzerland',
  category: 'city',
  rating: 4,
  visitedAt: new Date(2024, 4, 2),
});
const sozopol = entry({
  id: 'sozopol',
  title: 'Fish by the sea',
  place: 'Sozopol, Bulgaria',
  category: 'food',
  rating: 5,
  visitedAt: new Date(2023, 6, 20),
});
const all = [zurich, rila, sozopol];
const ids = (list: Entry[]) => list.map((e) => e.id);

describe('foldText', () => {
  it('ignores case and accents', () => {
    expect(foldText('Zürich ÉCOLE')).toBe('zurich ecole');
  });
});

describe('searchEntries', () => {
  it('returns everything for a blank query', () => {
    expect(searchEntries(all, '   ')).toBe(all);
  });

  it('matches title, place, notes and category name', () => {
    expect(ids(searchEntries(all, 'lakes'))).toEqual(['rila']);
    expect(ids(searchEntries(all, 'bulgaria'))).toEqual(['rila', 'sozopol']);
    expect(ids(searchEntries(all, 'sunrise'))).toEqual(['rila']);
    expect(ids(searchEntries(all, 'food'))).toEqual(['sozopol']);
  });

  it('is accent-insensitive and needs every word to match', () => {
    expect(ids(searchEntries(all, 'zurich'))).toEqual(['zurich']);
    expect(ids(searchEntries(all, 'bulgaria sea'))).toEqual(['sozopol']);
    expect(searchEntries(all, 'bulgaria paris')).toEqual([]);
  });
});

describe('sortEntries', () => {
  it('sorts by visit date in both directions', () => {
    expect(ids(sortEntries(all, 'newest'))).toEqual(['rila', 'zurich', 'sozopol']);
    expect(ids(sortEntries(all, 'oldest'))).toEqual(['sozopol', 'zurich', 'rila']);
  });

  it('sorts by rating, newest first on ties', () => {
    expect(ids(sortEntries(all, 'rating'))).toEqual(['rila', 'sozopol', 'zurich']);
  });

  it('does not mutate the input', () => {
    sortEntries(all, 'oldest');
    expect(ids(all)).toEqual(['zurich', 'rila', 'sozopol']);
  });
});

describe('countByCategory', () => {
  it('counts per category in the canonical order and skips empty ones', () => {
    expect(countByCategory([...all, entry({ id: 'x', category: 'city' })])).toEqual([
      { category: 'city', count: 2 },
      { category: 'mountains', count: 1 },
      { category: 'food', count: 1 },
    ]);
  });
});
