import type { Entry } from '../../types/entry';
import { computeTravelStats, countryOf } from '../stats';

const entry = (overrides: Partial<Entry>): Entry => ({
  id: 'id',
  title: 'Trip',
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

describe('countryOf', () => {
  it('takes the part after the last comma', () => {
    expect(countryOf('Plovdiv, Bulgaria')).toBe('Bulgaria');
    expect(countryOf('Old Town, Prague, Czechia ')).toBe('Czechia');
  });

  it('returns null when no country is written', () => {
    expect(countryOf('Rila Lakes')).toBeNull();
    expect(countryOf('Rila Lakes, ')).toBeNull();
  });
});

describe('computeTravelStats', () => {
  it('handles an empty journal', () => {
    expect(computeTravelStats([])).toEqual({
      total: 0,
      favorites: 0,
      withGps: 0,
      averageRating: null,
      countries: 0,
      thisYear: 0,
      topCategory: null,
    });
  });

  it('summarises the journal', () => {
    const now = new Date(2026, 5, 1);
    const stats = computeTravelStats(
      [
        entry({ place: 'Sofia, Bulgaria', rating: 5, isFavorite: true, category: 'city' }),
        entry({ place: 'Rila, bulgaria', rating: 4, category: 'mountains' }),
        entry({
          place: 'Zürich, Switzerland',
          rating: 3,
          category: 'mountains',
          visitedAt: new Date(2026, 1, 3),
          location: { latitude: 47.37, longitude: 8.54 },
        }),
        entry({ place: 'Home', rating: 4, category: 'food' }),
      ],
      now,
    );

    expect(stats).toEqual({
      total: 4,
      favorites: 1,
      withGps: 1,
      averageRating: 4,
      countries: 2, // "Bulgaria" and "bulgaria" count once
      thisYear: 1,
      topCategory: 'mountains',
    });
  });

  it('breaks category ties by picker order', () => {
    const stats = computeTravelStats([entry({ category: 'food' }), entry({ category: 'nature' })]);
    expect(stats.topCategory).toBe('nature');
  });
});
