import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import type { Resource } from '@/lib/types';

export const revalidate = 30; // ISR

// Nothing is pre-built; each page is generated on first visit, then cached and revalidated.
export function generateStaticParams() {
  return [];
}

export default async function ResourcePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await apiFetch(`/resources/${encodeURIComponent(id)}`, { next: { revalidate } });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Could not load equipment (${res.status})`);
  const resource: Resource = await res.json();

  return (
    <>
      <h1>{resource.name}</h1>
      <p className="mb-4 text-slate-600">{resource.description}</p>
      <dl className="mb-6 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1">
        <dt className="font-medium">Category</dt><dd>{resource.category}</dd>
        <dt className="font-medium">Location</dt><dd>{resource.location}</dd>
        <dt className="font-medium">Available</dt><dd>{resource.availableUnits} of {resource.totalUnits}</dd>
      </dl>
      <div className="flex items-center gap-4">
        <Link href={`/dashboard?resourceId=${resource.id}`} className="button">Borrow this</Link>
        <Link href="/resources" className="text-blue-700 underline">Back to list</Link>
      </div>
    </>
  );
}
