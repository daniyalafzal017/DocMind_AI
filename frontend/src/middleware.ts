import { NextRequest, NextResponse } from 'next/server';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/documents',
  '/chat',
  '/analytics',
  '/settings',
  '/profile',
  '/help',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // Enforce cookie presence on same-host deployments (e.g. localhost)
  const isLocalhost =
    request.nextUrl.hostname === 'localhost' ||
    request.nextUrl.hostname === '127.0.0.1';
  const hasAuthCookie = Boolean(request.cookies.get('docmind_token')?.value);

  if (isLocalhost && !hasAuthCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/documents/:path*',
    '/chat/:path*',
    '/analytics/:path*',
    '/settings/:path*',
    '/profile/:path*',
    '/help/:path*',
  ],
};
