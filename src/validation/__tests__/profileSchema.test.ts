import { profileSchema } from '../profileSchema';

describe('profileSchema', () => {
  it('trims and accepts a valid profile with an empty bio', () => {
    const result = profileSchema.safeParse({ displayName: '  Maria  ', bio: '   ' });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ displayName: 'Maria', bio: '' });
  });

  it('applies the same name rules as registration', () => {
    const result = profileSchema.safeParse({ displayName: '', bio: '' });
    expect(result.error?.issues[0].message).toBe('Name is required');
  });

  it('limits the bio to 160 characters after trimming', () => {
    expect(profileSchema.safeParse({ displayName: 'Maria', bio: 'x'.repeat(160) }).success).toBe(
      true,
    );
    const result = profileSchema.safeParse({ displayName: 'Maria', bio: 'x'.repeat(161) });
    expect(result.error?.issues[0].message).toBe('Bio must be at most 160 characters');
  });
});
