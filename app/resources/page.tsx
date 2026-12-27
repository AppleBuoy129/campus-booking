import Link from 'next/link';
import { headers } from 'next/headers';
import { ResourceCard } from '@/components/ResourceCard';
import { apiFetch } from '@/lib/api';
import type { Resource } from '@/lib/types';

export const dynamic = 'force-dynamic'; // SSR: results depend on the query string and live availability

type Props = { searchParams: Promise<{ page?: string; q?: string }> };

export default async function ResourcesPage({ searchParams }: Props) {
  const { page = '1', q = '' } = await searchParams;
  const res = await apiFetch(`/resources?${new URLSearchParams({ page, limit: '6', q })}`, {
    cache: 'no-store',
    correlationId: (await headers()).get('x-correlation-id'),
  });
  if (!res.ok) throw new Error(`Could not load equipment (${res.status})`);
  const { data, meta }: { data: Resource[]; meta: { page: number; totalPages: number; total: number } } = await res.json();
  const href = (p: number) => `/resources?${new URLSearchParams({ page: String(p), q })}`;

  return (
    <>
      <h1>Equipment</h1>
      <form action="/resources" className="mb-6 flex gap-2">
        <input type="search" name="q" defaultValue={q} placeholder="Search by name or category" aria-label="Search equipment" className="flex-1" />
        <button type="submit">Search</button>
      </form>
      {data.length === 0 ? (
        <p>No equipment found.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((r) => <ResourceCard key={r.id} resource={r} />)}
        </div>
      )}
      <nav aria-label="Pagination" className="mt-6 flex items-center gap-4">
        {meta.page > 1 && <Link href={href(meta.page - 1)} className="button">Previous</Link>}
        <span className="text-sm text-slate-600">Page {meta.page} of {Math.max(meta.totalPages, 1)} ({meta.total} items)</span>
        {meta.page < meta.totalPages && <Link href={href(meta.page + 1)} className="button">Next</Link>}
      </nav>
    </>
  );
}
