import type { Metadata } from 'next';
import './globals.css';
import { NavBar } from '@/components/NavBar';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = { title: 'Campus Resource Booking', description: 'Borrow lab equipment on campus.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Providers>
          <NavBar />
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        </Providers>
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-600">
          Jamil Ahmad · FA23-BCS-038
        </footer>
      </body>
    </html>
  );
}
