import { editProfileSchema, loginSchema, registerSchema } from '../src/features/auth/schemas';

describe('auth schemas', () => {
  describe('loginSchema', () => {
    it('accepts DummyJSON demo credentials (emilys / emilyspass)', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: 'emilyspass',
      });
      expect(result.success).toBe(true);
    });

    it('rejects empty username or password', () => {
      expect(loginSchema.safeParse({ username: '   ', password: 'secret' }).success).toBe(false);
      expect(loginSchema.safeParse({ username: 'emilys', password: '' }).success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    const validPayload = {
      firstName: 'Emily',
      lastName: 'Smith',
      username: 'emilys',
      email: 'emily@example.com',
      password: 'Password1',
      confirmPassword: 'Password1',
    };

    it('accepts valid registration data', () => {
      expect(registerSchema.safeParse(validPayload).success).toBe(true);
    });

    it('rejects weak passwords without letters/numbers or under 8 chars', () => {
      expect(
        registerSchema.safeParse({
          ...validPayload,
          password: 'short1',
          confirmPassword: 'short1',
        }).success,
      ).toBe(false);

      expect(
        registerSchema.safeParse({
          ...validPayload,
          password: 'onlyletters',
          confirmPassword: 'onlyletters',
        }).success,
      ).toBe(false);

      expect(
        registerSchema.safeParse({
          ...validPayload,
          password: '12345678',
          confirmPassword: '12345678',
        }).success,
      ).toBe(false);
    });

    it('rejects mismatched confirmPassword', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        confirmPassword: 'Password2',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('editProfileSchema', () => {
    it('accepts valid profile updates and rejects invalid email or short username', () => {
      expect(
        editProfileSchema.safeParse({
          firstName: 'Emily',
          lastName: 'Johnson',
          username: 'emilys',
          email: 'emily@example.com',
        }).success,
      ).toBe(true);

      expect(
        editProfileSchema.safeParse({
          firstName: 'Emily',
          lastName: 'Johnson',
          username: 'em',
          email: 'not-an-email',
        }).success,
      ).toBe(false);
    });
  });
});
