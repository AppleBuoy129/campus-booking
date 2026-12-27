import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { forward } from '@/lib/api';
import { logger } from '@/lib/logger';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const correlationId = req.headers.get('x-correlation-id');
  const token = await getToken({ req });
  // Checked here as well: this route is not covered by the /staff middleware redirect.
  if (!token) return Response.json({ message: 'Please log in.' }, { status: 401 });
  if (token.role !== 'staff') {
    logger.warn({ correlationId }, 'non-staff tried to change a loan status');
    return Response.json({ message: 'Staff only.' }, { status: 403 });
  }
  const { id } = await params;
  return forward(`/bookings/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: await req.text(),
    token: token.accessToken,
    correlationId,
  });
}
