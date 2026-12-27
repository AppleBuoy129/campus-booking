'use client';

import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LoanForm } from '@/components/LoanForm';
import type { Loan, LoanInput, Resource } from '@/lib/types';

const key = ['loans', 'mine'];
type Row = Loan & { optimistic?: boolean };

async function json(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const body = await res.json();
  if (!res.ok) throw new Error(body.message ?? body.error?.message ?? 'Request failed');
  return body;
}

export function Dashboard({ resources, defaultResourceId }: { resources: Resource[]; defaultResourceId?: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const loans = useQuery<Row[]>({
    queryKey: key,
    queryFn: async () => {
      const body = await json('/api/bookings');
      return body.data ?? body;
    },
  });

  const create = useMutation({
    mutationFn: (input: LoanInput) => json('/api/bookings', { method: 'POST', body: JSON.stringify(input) }),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Row[]>(key);
      const temp: Row = { ...input, id: `temp-${Date.now()}`, userId: '', status: 'requested', optimistic: true };
      queryClient.setQueryData<Row[]>(key, (old = []) => [temp, ...old]);
      return { previous };
    },
    onError: (_error, _input, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => {
      router.refresh(); // the free counts in the dropdown come from the server page
      return queryClient.invalidateQueries({ queryKey: key });
    },
  });

  const name = (loan: Row) => resources.find((r) => r.id === loan.resourceId)?.name ?? loan.resourceName ?? loan.resourceId;

  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <LoanForm
        resources={resources}
        defaultResourceId={defaultResourceId}
        serverError={create.error?.message}
        pending={create.isPending}
        onSubmit={create.mutate}
      />
      <section>
        <h2 className="mb-2 font-semibold">Your loans</h2>
        {loans.isPending && <p>Loading your loans…</p>}
        {loans.isError && <p role="alert" className="text-red-700">Could not load your loans: {loans.error.message}</p>}
        {loans.data?.length === 0 && <p className="text-slate-500">You have no loans yet.</p>}
        <ul className="space-y-2" data-testid="loan-list">
          {loans.data?.map((loan) => (
            <li key={loan.id} className={`rounded-lg border border-slate-200 bg-white p-3 ${loan.optimistic ? 'opacity-60' : ''}`}>
              <p className="font-medium">{name(loan)} × {loan.quantity}</p>
              <p className="text-sm text-slate-500">Due {loan.dueDate} · {loan.optimistic ? 'saving…' : loan.status}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
