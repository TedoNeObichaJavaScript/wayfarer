import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .pipe(z.email('Enter a valid email address'));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export const resetPasswordSchema = z.object({ email });

export const PASSWORD_MIN_LENGTH = 6;

/** Password: required + min length + must mix letters and digits. */
export const passwordSchema = z
  .string()
  .min(1, 'Password is required')
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(64, 'Password must be at most 64 characters')
  .regex(/[A-Za-z]/, 'Password must contain at least one letter')
  .regex(/\d/, 'Password must contain at least one number');

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .min(2, 'Name must be at least 2 characters')
  .max(30, 'Name must be at most 30 characters')
  // ’ is what iOS "smart punctuation" types for an apostrophe, so O’Neil must pass too.
  .regex(/^[\p{L}\p{M}'’ .-]+$/u, 'Name can only contain letters, spaces, dots and dashes');

export const registerSchema = z
  .object({
    displayName: displayNameSchema,
    email,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => !data.currentPassword || data.newPassword !== data.currentPassword, {
    message: 'Choose a password different from the current one',
    path: ['newPassword'],
  });

export type LoginFormValues = z.input<typeof loginSchema>;
export type RegisterFormValues = z.input<typeof registerSchema>;
export type ResetPasswordFormValues = z.input<typeof resetPasswordSchema>;
export type ChangePasswordFormValues = z.input<typeof changePasswordSchema>;
