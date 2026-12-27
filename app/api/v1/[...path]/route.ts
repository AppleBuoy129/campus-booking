// Stand-in booking API following the exam's endpoint table. One catch-all route so all endpoints share memory.
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { logger } from '@/lib/logger';
import { items, loans, users, withAvailability } from '@/lib/store';
import type { LoanStatus, Role } from '@/lib/types';

export const dynamic = 'force-dynamic';

const NEXT_STATUS: Record<LoanStatus, LoanStatus | null> = { requested: 'approved', approved: 'returned', returned: null };

const reply = (status: number, body: unknown) => Response.json(body, { status });
const fail = (status: number, message: string) => reply(status, { message });

function sign(data: string) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error('NEXTAUTH_SECRET is not set');
  return createHmac('sha256', secret).update(data).digest('base64url');
}

function readUser(req: Request): { id: string; role: Role } | null {
  const [data, signature] = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '').split('.');
  if (!data || !signature) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const payload = JSON.parse(Buffer.from(data, 'base64url').toString());
  return payload.exp > Date.now() ? payload : null;
}

async function route(req: Request, path: string[]): Promise<Response> {
  const url = new URL(req.url);
  const endpoint = `${req.method} /${path.join('/')}`;
  const body = req.method === 'GET' ? {} : await req.json().catch(() => ({}));

  if (endpoint === 'POST /auth/login') {
    const user = users.find((u) => u.username === body?.username && u.password === body?.password);
    if (!user) return fail(401, 'Wrong username or password.');
    const data = Buffer.from(JSON.stringify({ id: user.id, role: user.role, exp: Date.now() + 8 * 3600_000 })).toString('base64url');
    return reply(200, { accessToken: `${data}.${sign(data)}`, user: { id: user.id, username: user.username, role: user.role } });
  }

  if (endpoint === 'GET /resources') {
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const limit = Math.min(Math.max(Math.trunc(Number(url.searchParams.get('limit'))) || 6, 1), 100);
    const page = Math.max(Math.trunc(Number(url.searchParams.get('page'))) || 1, 1);
    const found = items.filter((i) => `${i.name} ${i.category}`.toLowerCase().includes(q));
    return reply(200, {
      data: found.slice((page - 1) * limit, page * limit).map(withAvailability),
      meta: { page, limit, total: found.length, totalPages: Math.ceil(found.length / limit) },
    });
  }

  if (req.method === 'GET' && path.length === 2 && path[0] === 'resources') {
    const found = items.find((i) => i.id === path[1]);
    return found ? reply(200, withAvailability(found)) : fail(404, 'Equipment not found.');
  }

  if (path[0] !== 'bookings') return fail(404, 'Not found.');
  const user = readUser(req);
  if (!user) return fail(401, 'Missing or invalid token.');

  if (endpoint === 'GET /bookings/mine') {
    if (user.role !== 'student') return fail(403, 'Students only.');
    return reply(200, { data: loans.filter((l) => l.userId === user.id) });
  }

  if (endpoint === 'POST /bookings') {
    if (user.role !== 'student') return fail(403, 'Students only.');
    const { resourceId, quantity, dueDate } = body ?? {};
    const found = items.find((i) => i.id === resourceId);
    const today = new Date().toISOString().slice(0, 10);
    const validDate = typeof dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dueDate) && !Number.isNaN(Date.parse(dueDate));
    if (!found) return fail(422, 'Choose a valid piece of equipment.');
    if (!Number.isInteger(quantity) || quantity < 1) return fail(422, 'Quantity must be a whole number of at least 1.');
    if (!validDate || dueDate < today) return fail(422, 'Due date must be today or later.');
    const { availableUnits } = withAvailability(found);
    if (quantity > availableUnits) return fail(409, `Not enough units left: ${found.name} has ${availableUnits} available.`);
    const loan = { id: randomUUID(), userId: user.id, resourceId: found.id, resourceName: found.name, quantity, dueDate, status: 'requested' as const };
    loans.unshift(loan);
    return reply(201, loan);
  }

  // Not in the exam table: lets the staff page list loans.
  if (endpoint === 'GET /bookings') {
    if (user.role !== 'staff') return fail(403, 'Staff only.');
    return reply(200, { data: loans });
  }

  if (req.method === 'PATCH' && path.length === 3 && path[2] === 'status') {
    if (user.role !== 'staff') return fail(403, 'Staff only.');
    const loan = loans.find((l) => l.id === path[1]);
    if (!loan) return fail(404, 'Loan not found.');
    if (body?.status !== NEXT_STATUS[loan.status]) return fail(422, 'Status can only move forward: requested, approved, returned.');
    loan.status = body.status;
    return reply(200, loan);
  }

  return fail(404, 'Not found.');
}

async function handle(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const res = await route(req, path);
  logger.info({ correlationId: req.headers.get('x-correlation-id'), method: req.method, path: `/api/v1/${path.join('/')}`, status: res.status }, 'api handled');
  return res;
}

export { handle as GET, handle as POST, handle as PATCH };
