import { type NextRequest, NextResponse } from 'next/server';
import { HOME } from '@/lib/safe-next';

/**
 * Sends visitors to the right page early, based on whether a session cookie
 * exists. It is not a security check: the API verifies every request itself.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has('tl_access');
  const isAuthPage = pathname === '/login' || pathname === '/register';

  if (isAuthPage) {
    return hasSession
      ? NextResponse.redirect(new URL(HOME, request.url))
      : NextResponse.next();
  }
  if (hasSession) return NextResponse.next();
  const login = new URL('/login', request.url);
  login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/login', '/register', '/tasks/:path*', '/events/:path*'],
};
