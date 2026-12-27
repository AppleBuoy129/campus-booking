import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getToken, type GetTokenParams } from 'next-auth/jwt';
import { cookies, headers } from 'next/headers';
import { apiFetch } from './api';

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt', maxAge: 60 * 60 * 8 },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: { username: { label: 'Username' }, password: { label: 'Password', type: 'password' } },
      async authorize(credentials, req) {
        const res = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username: credentials?.username, password: credentials?.password }),
          correlationId: req.headers?.['x-correlation-id'],
          cache: 'no-store',
        });
        if (!res.ok) return null;
        const { accessToken, user } = await res.json();
        return { id: String(user.id ?? user.username), name: user.username, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) Object.assign(token, { role: user.role, accessToken: user.accessToken });
      return token;
    },
    // The API access token stays in the encrypted cookie and is never put in the browser-visible session.
    session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
};

// The decrypted JWT (with the API access token), for use inside Server Components.
export async function serverToken() {
  const req = {
    headers: Object.fromEntries(await headers()),
    cookies: Object.fromEntries((await cookies()).getAll().map((c) => [c.name, c.value])),
  };
  return getToken({ req: req as unknown as GetTokenParams['req'] });
}
