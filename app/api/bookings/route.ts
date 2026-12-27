import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { forward } from '@/lib/api';

async function asStudent(req: NextRequest, path: string, init: RequestInit = {}) {
  const token = await getToken({ req });
  if (!token) return Response.json({ message: 'Please log in.' }, { status: 401 });
  if (token.role !== 'student') return Response.json({ message: 'Students only.' }, { status: 403 });
  return forward(path, { ...init, token: token.accessToken, correlationId: req.headers.get('x-correlation-id') });
}

export function GET(req: NextRequest) {
  return asStudent(req, '/bookings/mine');
}

export async function POST(req: NextRequest) {
  return asStudent(req, '/bookings', { method: 'POST', body: await req.text() });
}
