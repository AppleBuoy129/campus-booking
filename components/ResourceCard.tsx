import Link from 'next/link';
import type { Resource } from '@/lib/types';

export function ResourceCard({ resource }: { resource: Resource }) {
  const { id, name, category, availableUnits, totalUnits } = resource;
  return (
    <Link href={`/resources/${id}`} className="block rounded-lg border border-slate-200 bg-white p-4 hover:border-blue-500">
      <h2 className="font-semibold">{name}</h2>
      <p className="text-sm text-slate-500">{category}</p>
      <p className={availableUnits > 0 ? 'mt-2 text-green-700' : 'mt-2 text-red-700'}>
        {availableUnits > 0 ? `${availableUnits} of ${totalUnits} available` : 'Not available'}
      </p>
    </Link>
  );
}
