import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../authSchemas';

const messagesFor = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }, field: string) =>
  result.error?.issues.filter((issue) => issue.path[0] === field).map((issue) => issue.message) ?? [];

describe('loginSchema', () => {
  it('requires email and password', () => {
    const result = loginSchema.safeParse({ email: '', password: '' });
    expect(messagesFor(result, 'email')).toEqual(['Email is required']);
    expect(messagesFor(result, 'password')).toEqual(['Password is required']);
  });

  it('rejects a malformed email', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'x' });
    expect(messagesFor(result, 'email')).toEqual(['Enter a valid email address']);
  });

  it('trims the email before validating', () => {
    const result = loginSchema.safeParse({ email: '  maria@example.com ', password: 'x' });
    expect(result.success).toBe(true);
    expect(result.data?.email).toBe('maria@example.com');
  });
});

describe('resetPasswordSchema', () => {
  it('requires a well-formed email', () => {
    expect(messagesFor(resetPasswordSchema.safeParse({ email: ' ' }), 'email')).toEqual([
      'Email is required',
    ]);
    expect(messagesFor(resetPasswordSchema.safeParse({ email: 'maria@' }), 'email')).toEqual([
      'Enter a valid email address',
    ]);
    expect(resetPasswordSchema.safeParse({ email: 'maria@example.com' }).success).toBe(true);
  });
});

describe('registerSchema', () => {
  const valid = {
    displayName: 'Maria Petrova',
    email: 'maria@example.com',
    password: 'travel123',
    confirmPassword: 'travel123',
  };

  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    ['', 'Password is required'],
    ['ab1', 'Password must be at least 6 characters'],
    ['abcdefg', 'Password must contain at least one number'],
    ['1234567', 'Password must contain at least one letter'],
  ])('password %p fails with "%s"', (password, message) => {
    const result = registerSchema.safeParse({ ...valid, password, confirmPassword: password });
    expect(messagesFor(result, 'password')).toContain(message);
  });

  it('requires matching passwords', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'travel124' });
    expect(messagesFor(result, 'confirmPassword')).toEqual(['Passwords do not match']);
  });

  it('validates the display name', () => {
    expect(messagesFor(registerSchema.safeParse({ ...valid, displayName: 'A' }), 'displayName')).toEqual([
      'Name must be at least 2 characters',
    ]);
    expect(
      messagesFor(registerSchema.safeParse({ ...valid, displayName: 'R2-D2' }), 'displayName'),
    ).toEqual(['Name can only contain letters, spaces, dots and dashes']);
    // Both the plain and the typographic (iOS smart punctuation) apostrophe are accepted.
    expect(registerSchema.safeParse({ ...valid, displayName: "Zoë O'Neil-Ivanova" }).success).toBe(
      true,
    );
    expect(registerSchema.safeParse({ ...valid, displayName: 'Zoë O’Neil-Ivanova' }).success).toBe(
      true,
    );
  });
});

describe('changePasswordSchema', () => {
  const valid = {
    currentPassword: 'oldpass1',
    newPassword: 'newpass2',
    confirmPassword: 'newpass2',
  };

  it('accepts a valid change', () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true);
  });

  it('requires the current password and applies the password rules to the new one', () => {
    const result = changePasswordSchema.safeParse({ ...valid, currentPassword: '' });
    expect(messagesFor(result, 'currentPassword')).toEqual(['Enter your current password']);
    expect(
      messagesFor(
        changePasswordSchema.safeParse({ ...valid, newPassword: 'short', confirmPassword: 'short' }),
        'newPassword',
      ),
    ).toContain('Password must be at least 6 characters');
  });

  it('rejects a mismatch and reusing the current password', () => {
    expect(
      messagesFor(
        changePasswordSchema.safeParse({ ...valid, confirmPassword: 'newpass3' }),
        'confirmPassword',
      ),
    ).toEqual(['Passwords do not match']);
    expect(
      messagesFor(
        changePasswordSchema.safeParse({
          ...valid,
          newPassword: 'oldpass1',
          confirmPassword: 'oldpass1',
        }),
        'newPassword',
      ),
    ).toEqual(['Choose a password different from the current one']);
  });
});
