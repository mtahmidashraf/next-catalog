import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

/**
 * The root layout is a Server Component (everything is, unless it opts out with
 * `"use client"`). It renders on the server, ships zero JavaScript for itself, and
 * wraps every route.
 *
 * `metadata` is the App Router's declarative head — no `next/head`, no client-side
 * title juggling. Next hoists it into the document on the server.
 */
export const metadata: Metadata = {
  title: {
    default: 'Catalog — Next.js App Router demo',
    template: '%s · Catalog',
  },
  description:
    'A small Next.js 15 App Router app demonstrating Server Components, Server Actions, streaming SSR and route handlers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="masthead">
          <nav className="masthead__inner" aria-label="Primary">
            <Link className="masthead__brand" href="/">
              Catalog
            </Link>
            <span className="masthead__note">Next.js 15 · Server Components</span>
          </nav>
        </header>
        <main id="main" className="page">
          {children}
        </main>
      </body>
    </html>
  );
}
