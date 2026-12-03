import { entrySchema, EntryFormValues } from '../entrySchema';

const valid: EntryFormValues = {
  title: 'Sunrise at Rila Lakes',
  place: 'Rila, Bulgaria',
  description: 'Seven lakes in one hike.',
  category: 'mountains',
  rating: 5,
  visitedAt: new Date(2025, 7, 14),
  isFavorite: true,
  photo: null,
  location: { latitude: 42.2, longitude: 23.3 },
};

/** First error message per field — the one the form shows. */
const errorsFor = (values: Partial<EntryFormValues>) => {
  const result = entrySchema.safeParse({ ...valid, ...values });
  const errors: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) {
    errors[String(issue.path[0])] ??= issue.message;
  }
  return errors;
};

describe('entrySchema', () => {
  it('accepts a complete entry and trims text', () => {
    const result = entrySchema.safeParse({ ...valid, title: '  Sunrise at Rila Lakes  ' });
    expect(result.success).toBe(true);
    expect(result.data?.title).toBe('Sunrise at Rila Lakes');
  });

  it('applies several rules to the title', () => {
    expect(errorsFor({ title: '   ' }).title).toBe('Title is required');
    expect(errorsFor({ title: 'Ab' }).title).toBe('Title must be at least 3 characters');
    expect(errorsFor({ title: 'x'.repeat(61) }).title).toBe('Title must be at most 60 characters');
  });

  it('requires a category and a rating', () => {
    expect(errorsFor({ category: undefined }).category).toBe('Pick a category');
    expect(errorsFor({ rating: 0 }).rating).toBe('Give the place a rating');
  });

  it('rejects a visit date in the future', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(errorsFor({ visitedAt: tomorrow }).visitedAt).toBe(
      'The visit date cannot be in the future',
    );
    expect(errorsFor({ visitedAt: new Date() }).visitedAt).toBeUndefined();
  });

  it('limits the notes length', () => {
    expect(errorsFor({ description: 'x'.repeat(501) }).description).toBe(
      'Notes must be at most 500 characters',
    );
  });

  it('rejects impossible coordinates', () => {
    expect(errorsFor({ location: { latitude: 120, longitude: 0 } }).location).toBeDefined();
    expect(errorsFor({ location: null }).location).toBeUndefined();
  });
});
