import { CookieOptions } from 'express';

export const ACCESS_COOKIE = 'tl_access';
export const REFRESH_COOKIE = 'tl_refresh';
export const AUTH_PATH = '/api/v1/auth';

export const accessCookieOptions = (secure: boolean): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure,
  path: '/',
});

/** The refresh token is only ever sent to the auth endpoints. */
export const refreshCookieOptions = (secure: boolean): CookieOptions => ({
  httpOnly: true,
  sameSite: 'strict',
  secure,
  path: AUTH_PATH,
});
