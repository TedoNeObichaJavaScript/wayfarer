import type { Entry } from '../../types/entry';
import { buildShareMessage } from '../share';

const base: Entry = {
  id: 'rila',
  title: 'Seven Rila Lakes',
  place: 'Rila, Bulgaria',
  description: '  Sunrise hike above the clouds  ',
  category: 'mountains',
  rating: 4,
  visitedAt: new Date(2025, 7, 14),
  isFavorite: true,
  photo: null,
  location: { latitude: 42.2, longitude: 23.3 },
  createdAt: new Date(2025, 7, 15),
  updatedAt: new Date(2025, 7, 15),
};

describe('buildShareMessage', () => {
  it('includes the title, rating, place, date, notes and a maps link', () => {
    expect(buildShareMessage(base)).toBe(
      [
        'Seven Rila Lakes ★★★★☆',
        'Rila, Bulgaria · 14 Aug 2025',
        '',
        'Sunrise hike above the clouds',
        '',
        'https://www.google.com/maps/search/?api=1&query=42.2,23.3',
        '',
        'Shared from my Wayfarer travel journal',
      ].join('\n'),
    );
  });

  it('leaves out empty notes and a missing location', () => {
    const message = buildShareMessage({ ...base, description: ' ', location: null });
    expect(message).not.toContain('maps');
    expect(message.split('\n')).toEqual([
      'Seven Rila Lakes ★★★★☆',
      'Rila, Bulgaria · 14 Aug 2025',
      '',
      'Shared from my Wayfarer travel journal',
    ]);
  });
});
