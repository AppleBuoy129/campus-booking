import { apiFetch } from '@/lib/api';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const correlationId = req.headers.get('x-correlation-id');
  let api: 'up' | 'down' = 'down';
  try {
    const res = await apiFetch('/resources?limit=1', { correlationId, cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (res.ok) api = 'up';
  } catch {
    // apiFetch already logged the failure
  }
  const status = api === 'up' ? 'healthy' : 'unhealthy';
  logger.info({ correlationId, status, api }, 'health check');
  return Response.json(
    { status, uptime: process.uptime(), timestamp: new Date().toISOString(), dependencies: { api } },
    { status: api === 'up' ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  );
}
