'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';

export function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState(params.get('error') === 'staff-only' ? 'That page is for staff. Log in with a staff account.' : '');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const result = await signIn('credentials', {
      username: form.get('username'),
      password: form.get('password'),
      redirect: false,
    });
    if (!result?.ok) {
      setError('Wrong username or password.');
      setBusy(false);
      return;
    }
    // Only same-site paths, so the callbackUrl cannot send people elsewhere.
    const target = new URL(params.get('callbackUrl') ?? '/dashboard', window.location.origin);
    window.location.assign(target.origin === window.location.origin ? target.href : '/dashboard');
  }

  return (
    <form method="post" onSubmit={submit} className="mx-auto max-w-sm space-y-3">
      <label className="flex flex-col gap-1">
        Username
        <input name="username" autoComplete="username" required />
      </label>
      <label className="flex flex-col gap-1">
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
    </form>
  );
}
