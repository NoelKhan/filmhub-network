'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useSession } from '@/lib/session';

/** Render children only for a signed-in person; otherwise point them at the log-in page. */
export function RequireLogin({ children, what }: { children: ReactNode; what: string }) {
  const { user, ready } = useSession();
  if (!ready) return <p className="muted">Loading…</p>;
  if (!user) {
    return (
      <p className="card">
        <Link href="/login">Log in</Link> or <Link href="/signup">sign up</Link> to see {what}.
      </p>
    );
  }
  return <>{children}</>;
}
