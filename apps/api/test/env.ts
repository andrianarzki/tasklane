// The tests use their own databases and never read apps/api/.env.
const testEnv = {
  NODE_ENV: 'test',
  DATABASE_URL:
    process.env.TEST_DATABASE_URL ??
    'postgresql://tasklane:tasklane@localhost:5433/tasklane_test?schema=public',
  MONGODB_URI: process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/tasklane_test',
  JWT_ACCESS_SECRET: 'test-secret-that-is-at-least-32-characters',
  ALLOWED_ORIGINS: 'http://localhost:3000',
  COOKIE_SECURE: 'false',
  RATE_LIMIT_DEFAULT: '100000',
  RATE_LIMIT_AUTH: '100000',
  RATE_LIMIT_EVENTS: '100000',
};
Object.assign(process.env, testEnv);

for (const name of ['DATABASE_URL', 'MONGODB_URI'] as const) {
  if (!new URL(testEnv[name]).pathname.endsWith('_test')) {
    throw new Error(`${name} must point to a database whose name ends with "_test".`);
  }
}
