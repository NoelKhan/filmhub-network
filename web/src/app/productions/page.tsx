'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { FORMATS, type Production, type ProductionCard } from '@/lib/types';
import { LoadMore } from '@/components/LoadMore';
import { usePaged } from '@/lib/usePaged';

const STATUSES = ['development', 'pre-production', 'shooting', 'post', 'released'];

function NewProduction() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const p = await api<Production>('/api/productions', { method: 'POST', body });
      router.push(`/productions/${p.id}`);
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <details className="card">
      <summary>Start a production</summary>
      <form className="form" onSubmit={submit} aria-label="New production">
        <label>
          Title
          <input name="title" required maxLength={120} />
        </label>
        <label>
          Logline
          <textarea name="logline" maxLength={300} />
        </label>
        <label>
          Format
          <select name="format" defaultValue="short">
            {FORMATS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" defaultValue="development">
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Location
          <input name="location" maxLength={80} />
        </label>
        <label>
          Your role on it
          <input name="ownerRole" placeholder="Producer" maxLength={60} />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button type="submit">Create production</button>
      </form>
    </details>
  );
}

export default function ProductionsPage() {
  const { user } = useSession();
  const { items, next, more } = usePaged<ProductionCard>('/api/productions', 'productions');
  return (
    <section>
      <h1>Productions</h1>
      {user && <NewProduction />}
      <ul className="grid" aria-label="Productions">
        {items?.map((p) => (
          <li key={p.id} className="card">
            <p className="kind">
              {p.format} · {p.status}
            </p>
            <Link href={`/productions/${p.id}`}>
              <strong>{p.title}</strong>
            </Link>
            <p>{p.logline}</p>
            <p className="muted small">
              {p.owner.name}
              {p.location && ` · ${p.location}`}
            </p>
          </li>
        ))}
      </ul>
      <LoadMore next={next} onMore={more} />
    </section>
  );
}
