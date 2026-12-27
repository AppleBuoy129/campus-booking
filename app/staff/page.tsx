import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { serverToken } from '@/lib/auth';
import type { Loan } from '@/lib/types';
import { AdvanceButton } from './AdvanceButton';

export default async function StaffPage() {
  // Role checked again on the server; the middleware is not the only guard.
  const token = await serverToken();
  if (!token) redirect('/login?callbackUrl=/staff');
  if (token.role !== 'staff') redirect('/login?error=staff-only');

  const res = await apiFetch('/bookings', {
    token: token.accessToken,
    cache: 'no-store',
    correlationId: (await headers()).get('x-correlation-id'),
  });
  if (!res.ok) throw new Error(`Could not load loans (${res.status})`);
  const { data }: { data: Loan[] } = await res.json();

  return (
    <>
      <h1>Staff: loan requests</h1>
      {data.length === 0 && <p>No loans yet.</p>}
      <ul className="space-y-2">
        {data.map((loan) => (
          <li key={loan.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3">
            <span>{loan.resourceName ?? loan.resourceId} × {loan.quantity} · due {loan.dueDate} · <b>{loan.status}</b></span>
            {loan.status !== 'returned' && <AdvanceButton id={loan.id} to={loan.status === 'requested' ? 'approved' : 'returned'} />}
          </li>
        ))}
      </ul>
    </>
  );
}
