import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { logger } from './lib/logger';

export async function middleware(req: NextRequest) {
  const correlationId = req.headers.get('x-correlation-id') || crypto.randomUUID();
  const log = logger.child({ correlationId });
  const { pathname, search } = req.nextUrl;
  log.info({ method: req.method, path: pathname }, 'request received');

  let res: NextResponse | undefined;
  const staffArea = pathname === '/staff' || pathname.startsWith('/staff/');
  if (staffArea || pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    const token = await getToken({ req });
    if (!token || (staffArea && token.role !== 'staff')) {
      const login = new URL('/login', req.url);
      login.searchParams.set('callbackUrl', pathname + search);
      if (token) login.searchParams.set('error', 'staff-only');
      log.warn({ path: pathname, role: token?.role ?? null }, 'access denied, redirecting to login');
      res = NextResponse.redirect(login);
    }
  }
  if (!res) {
    const headers = new Headers(req.headers);
    headers.set('x-correlation-id', correlationId);
    res = NextResponse.next({ request: { headers } });
  }
  res.headers.set('x-correlation-id', correlationId);
  return res;
}

export const config = {
  runtime: 'nodejs', // pino needs Node, not the Edge runtime
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
