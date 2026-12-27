'use client';

import { useState } from 'react';
import type { LoanInput, Resource } from '@/lib/types';

type Props = {
  resources: Resource[];
  defaultResourceId?: string;
  serverError?: string | null;
  pending?: boolean;
  onSubmit: (input: LoanInput) => void;
};

export function LoanForm({ resources, defaultResourceId = '', serverError, pending, onSubmit }: Props) {
  const [error, setError] = useState('');

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = {
      resourceId: String(form.get('resourceId')),
      quantity: Number(form.get('quantity')),
      dueDate: String(form.get('dueDate')),
    };
    if (!input.resourceId || !Number.isInteger(input.quantity) || input.quantity < 1 || !input.dueDate) {
      setError('Choose equipment, a quantity of at least 1 and a due date.');
      return;
    }
    setError('');
    onSubmit(input);
  }

  const message = error || serverError;
  return (
    <form onSubmit={submit} noValidate className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">New loan</h2>
      <label className="flex flex-col gap-1">
        Equipment
        <select name="resourceId" defaultValue={defaultResourceId}>
          <option value="">Choose…</option>
          {resources.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.availableUnits} free)</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        Quantity
        <input type="number" name="quantity" min={1} />
      </label>
      <label className="flex flex-col gap-1">
        Due date
        <input type="date" name="dueDate" />
      </label>
      {message && <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-800">{message}</p>}
      <button type="submit" disabled={pending}>{pending ? 'Sending…' : 'Request loan'}</button>
    </form>
  );
}
