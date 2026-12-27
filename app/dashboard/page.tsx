import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { apiFetch } from '@/lib/api';
import { authOptions } from '@/lib/auth';
import { Dashboard } from './Dashboard';

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ resourceId?: string }> }) {
  const session = await getServerSession(authOptions); // reads cookies, so this page is SSR
  if (!session) redirect('/login?callbackUrl=/dashboard');
  if (session.user.role !== 'student') {
    return (
      <>
        <h1>My loans</h1>
        <p>Loans are for student accounts. Use the Staff page to manage requests.</p>
      </>
    );
  }

  const res = await apiFetch('/resources?limit=100', {
    cache: 'no-store',
    correlationId: (await headers()).get('x-correlation-id'),
  });
  if (!res.ok) throw new Error(`Could not load equipment (${res.status})`);
  const { data } = await res.json();
  const { resourceId } = await searchParams;

  return (
    <>
      <h1>My loans</h1>
      <Dashboard resources={data} defaultResourceId={resourceId} />
    </>
  );
}
