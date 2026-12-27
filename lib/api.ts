import { logger } from './logger';

type Options = RequestInit & { token?: string; correlationId?: string | null }; // Next adds `next` to RequestInit

export async function apiFetch(path: string, { token, correlationId, ...init }: Options = {}) {
  const base = process.env.API_BASE_URL;
  if (!base) throw new Error('API_BASE_URL is not set');

  const headers = new Headers(init.headers);
  if (token) headers.set('authorization', `Bearer ${token}`);
  if (correlationId) headers.set('x-correlation-id', correlationId);
  if (init.body) headers.set('content-type', 'application/json');

  const log = logger.child(correlationId ? { correlationId } : {});
  const url = `${base.replace(/\/+$/, '').replace(/\/api\/v1$/, '')}/api/v1${path}`;
  try {
    const res = await fetch(url, { ...init, headers });
    log.info({ path, status: res.status }, 'api call');
    return res;
  } catch (err) {
    log.error({ path, err }, 'api unreachable');
    throw err;
  }
}

// Passes an API response through to the browser, turning network failures into a 502.
export async function forward(path: string, options: Options) {
  try {
    const res = await apiFetch(path, { cache: 'no-store', ...options });
    return Response.json(await res.json(), { status: res.status });
  } catch {
    return Response.json({ message: 'The booking API is not reachable. Try again later.' }, { status: 502 });
  }
}
