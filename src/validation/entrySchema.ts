import { z } from 'zod';

import { CATEGORY_KEYS } from '../types/entry';

const endOfToday = () => {
  const date = new Date();
  date.setHours(23, 59, 59, 999);
  return date;
};

export const entrySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(60, 'Title must be at most 60 characters'),
  place: z
    .string()
    .trim()
    .min(1, 'Place is required')
    .min(2, 'Place must be at least 2 characters')
    .max(80, 'Place must be at most 80 characters'),
  description: z.string().trim().max(500, 'Notes must be at most 500 characters'),
  // `undefined` until the user picks one, so the schema reports a friendly message.
  category: z
    .enum(CATEGORY_KEYS, { error: 'Pick a category' })
    .optional()
    .refine((value) => value !== undefined, 'Pick a category')
    .transform((value) => value!),
  rating: z
    .number()
    .int()
    .min(1, 'Give the place a rating')
    .max(5, 'Rating can be at most 5 stars'),
  visitedAt: z
    .date({ error: 'Pick the date of your visit' })
    .min(new Date(1900, 0, 1), 'That date is too far in the past')
    // Checked at validation time (not at import time) so it stays right past midnight.
    .refine((date) => date <= endOfToday(), 'The visit date cannot be in the future'),
  isFavorite: z.boolean(),
  photo: z.string().nullable(),
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    })
    .nullable(),
});

export type EntryFormValues = z.input<typeof entrySchema>;
export type EntryFormOutput = z.output<typeof entrySchema>;
