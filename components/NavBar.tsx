'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

export function NavBar() {
  const { data: session } = useSession();
  return (
    <header className="bg-slate-900 text-white">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-4 px-4 py-3">
        <Link href="/" className="mr-auto font-bold">Campus Booking</Link>
        <Link href="/resources">Equipment</Link>
        <Link href="/dashboard">My loans</Link>
        {session?.user.role === 'staff' && <Link href="/staff">Staff</Link>}
        {session ? (
          <>
            <span className="text-sm text-slate-300">{session.user.name} ({session.user.role})</span>
            <button onClick={() => signOut({ callbackUrl: '/' })}>Log out</button>
          </>
        ) : (
          <Link href="/login">Log in</Link>
        )}
      </nav>
    </header>
  );
}
