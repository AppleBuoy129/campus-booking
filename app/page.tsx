import Link from 'next/link';

export const dynamic = 'force-static'; // SSG

export default function Home() {
  return (
    <>
      <h1>Campus Resource Booking</h1>
      <p className="mb-6 max-w-xl text-slate-600">
        Browse the lab equipment on campus, check how many units are free, and request a loan. Staff approve requests and record returns.
      </p>
      <div className="flex gap-3">
        <Link href="/resources" className="button">Browse equipment</Link>
        <Link href="/dashboard" className="button">My loans</Link>
      </div>
    </>
  );
}
