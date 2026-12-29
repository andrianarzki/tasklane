import { Throttle } from '@nestjs/throttler';

const MINUTE = 60_000;
const limitFrom = (name: string, fallback: number) => () =>
  Number(process.env[name] ?? fallback);

export const defaultRateLimit = {
  ttl: MINUTE,
  limit: limitFrom('RATE_LIMIT_DEFAULT', 300),
};
export const AuthRateLimit = () =>
  Throttle({ default: { ttl: MINUTE, limit: limitFrom('RATE_LIMIT_AUTH', 10) } });
export const EventsRateLimit = () =>
  Throttle({ default: { ttl: MINUTE, limit: limitFrom('RATE_LIMIT_EVENTS', 120) } });
