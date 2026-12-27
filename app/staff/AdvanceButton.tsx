'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { LoanStatus } from '@/lib/types';

export function AdvanceButton({ id, to }: { id: string; to: LoanStatus }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function advance() {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/staff/bookings/${id}`, { method: 'PATCH', body: JSON.stringify({ status: to }) });
    if (!res.ok) setError((await res.json()).message);
    else router.refresh();
    setBusy(false);
  }

  return (
    <span className="flex items-center gap-2">
      {error && <span role="alert" className="text-sm text-red-700">{error}</span>}
      <button onClick={advance} disabled={busy}>Mark {to}</button>
    </span>
  );
}
