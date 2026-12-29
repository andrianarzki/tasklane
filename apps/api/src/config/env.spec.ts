import { validateEnv } from './env';

const valid = {
  DATABASE_URL: 'postgresql://localhost/db',
  MONGODB_URI: 'mongodb://localhost/db',
  JWT_ACCESS_SECRET: 'x'.repeat(32),
};

describe('validateEnv', () => {
  it('converts values and fills in defaults', () => {
    const env = validateEnv({ ...valid, PORT: '5000', COOKIE_SECURE: 'false' });
    expect(env).toMatchObject({
      PORT: 5000,
      COOKIE_SECURE: false,
      EVENT_RETENTION_DAYS: 90,
    });
    expect(validateEnv({ ...valid, COOKIE_SECURE: 'true' }).COOKIE_SECURE).toBe(true);
  });

  it('refuses the placeholder secret', () => {
    expect(() => validateEnv({ ...valid, JWT_ACCESS_SECRET: 'change-me' })).toThrow(
      /setup:env/,
    );
  });
});
