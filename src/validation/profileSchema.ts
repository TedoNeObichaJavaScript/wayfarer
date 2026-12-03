import { z } from 'zod';

import { displayNameSchema } from './authSchemas';

export const profileSchema = z.object({
  displayName: displayNameSchema,
  bio: z.string().trim().max(160, 'Bio must be at most 160 characters'),
});

export type ProfileFormValues = z.input<typeof profileSchema>;
