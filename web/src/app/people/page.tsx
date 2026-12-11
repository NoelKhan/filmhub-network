'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Card } from '@/lib/types';
import { LoadMore } from '@/components/LoadMore';
import { usePaged } from '@/lib/usePaged';

type Row = Card & { roles: string[] };

export default function PeoplePage() {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('');
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (kind) params.set('kind', kind);
  const { items, next, more } = usePaged<Row>(`/api/profiles?${params}`, 'profiles');
  return (
    <section>
      <h1>People</h1>
      <div className="filters">
        <label>
          Search
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, role or headline" />
        </label>
        <label>
          Show
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">Everyone</option>
            <option value="cast">Cast</option>
            <option value="crew">Crew</option>
          </select>
        </label>
      </div>
      <ul className="grid" aria-label="People">
        {items?.map((p) => (
          <li key={p.handle} className="card">
            <Link href={`/people/${p.handle}`}>
              <strong>{p.name}</strong>
            </Link>
            <p className="muted">{p.headline}</p>
            <p className="muted small">
              {p.roles.join(' · ')}
              {p.location && ` — ${p.location}`}
            </p>
          </li>
        ))}
      </ul>
      {items && items.length === 0 && <p className="muted">Nobody matches that search.</p>}
      <LoadMore next={next} onMore={more} />
    </section>
  );
}
