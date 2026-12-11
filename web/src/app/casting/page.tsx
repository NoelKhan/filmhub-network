'use client';
import Link from 'next/link';
import type { CastingCall } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';
import { useSession } from '@/lib/session';

export default function CastingPage() {
  const { ready } = useSession();
  const { data } = useLoad<{ castingCalls: CastingCall[] }>(ready ? '/api/casting' : null);
  return (
    <section>
      <h1>Casting calls</h1>
      <p className="muted">
        Open calls, closing soonest first. Production owners post calls from their production page.
      </p>
      <ul className="grid" aria-label="Casting calls">
        {data?.castingCalls.map((c) => (
          <li key={c.id} className="card">
            <p className="kind">
              {c.production.title} · {c.production.format}
            </p>
            <Link href={`/casting/${c.id}`}>
              <strong>{c.roleName}</strong>
            </Link>
            <p>{c.description}</p>
            <p className="muted small">
              Closes {c.closesOn} · {c.applicationCount} applied
              {c.myApplication && ` · you applied (${c.myApplication.status})`}
            </p>
          </li>
        ))}
      </ul>
      {data && data.castingCalls.length === 0 && <p className="muted">No open calls right now.</p>}
    </section>
  );
}
