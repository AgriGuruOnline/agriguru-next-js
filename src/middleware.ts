import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware handles request-level logic like Auth, Rate Limiting, and Geo-IP tracking.
 * Scalable projects need this for performance and security.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Track page views (simplified for demo)
  // In reality, this could integrate with PostHog or Umami at Edge.

  // PROTECTED ROUTES EXAMPLE:
  // if (pathname.startsWith('/dashboard')) {
  //   const token = request.cookies.get('next-auth.session-token');
  //   if (!token) {
  //     return NextResponse.redirect(new URL('/login', request.url));
  //   }
  // }

  return NextResponse.next();
}

// Config for matching only specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
