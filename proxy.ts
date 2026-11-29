import { NextResponse, type NextRequest } from 'next/server';
import { adminEnabled, isAuthorized } from '@/lib/adminAuth';

/** Protects /admin and /api/admin with HTTP Basic auth. Returns 404 when admin is not configured. */
export function proxy(request: NextRequest) {
  if (!adminEnabled()) return new NextResponse('Not found', { status: 404 });
  if (isAuthorized(request.headers.get('authorization'))) {
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Next Show admin", charset="UTF-8"' },
  });
}

export const config = { matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'] };
