'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { Production } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';

function OwnerTools({ p, onChange }: { p: Production; onChange(p: Production): void }) {
  const [error, setError] = useState<string | null>(null);
  // Wrap a form submit: read its fields, call the API, show the updated production.
  const run = (fn: (f: FormData) => Promise<Production>) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      onChange(await fn(new FormData(form)));
      form.reset();
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };
  return (
    <section className="card">
      <h2>Manage</h2>
      <form
        className="form row"
        aria-label="Add crew"
        onSubmit={run((f) =>
          api<Production>(`/api/productions/${p.id}/crew`, {
            method: 'POST',
            body: { handle: f.get('handle'), role: f.get('role') },
          }),
        )}
      >
        <label>
          Handle
          <input name="handle" required placeholder="sasha-lindqvist" />
        </label>
        <label>
          Role
          <input name="role" required placeholder="Gaffer" />
        </label>
        <button type="submit">Add to crew</button>
      </form>
      <form
        className="form"
        aria-label="New casting call"
        onSubmit={run(async (f) => {
          await api('/api/casting', {
            method: 'POST',
            body: {
              productionId: p.id,
              roleName: f.get('roleName'),
              description: f.get('description'),
              closesOn: f.get('closesOn'),
            },
          });
          return api<Production>(`/api/productions/${p.id}`);
        })}
      >
        <h3>Post a casting call</h3>
        <label>
          Role
          <input name="roleName" required maxLength={80} placeholder="Lead, 25-35" />
        </label>
        <label>
          Description
          <textarea name="description" required maxLength={2000} />
        </label>
        <label>
          Closes on
          <input name="closesOn" type="date" required />
        </label>
        <button type="submit">Post casting call</button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </section>
  );
}

export default function ProductionPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useSession();
  const { data: p, setData, error } = useLoad<Production>(`/api/productions/${id}`);
  if (error) return <p className="error">{error}</p>;
  if (!p) return <p className="muted">Loading…</p>;
  const isOwner = user?.id === p.owner.id;

  async function remove(memberId: number) {
    setData(await api<Production>(`/api/productions/${p!.id}/crew/${memberId}`, { method: 'DELETE' }));
  }

  return (
    <section className="narrow">
      <header className="card">
        <p className="kind">
          {p.format} · {p.status}
          {p.location && ` · ${p.location}`}
        </p>
        <h1>{p.title}</h1>
        <p>{p.logline}</p>
      </header>
      <section className="card">
        <h2>Crew</h2>
        <table aria-label="Crew">
          <tbody>
            {p.crew.map((c) => (
              <tr key={c.memberId}>
                <td>{c.role}</td>
                <td>
                  <Link href={`/people/${c.person.handle}`}>{c.person.name}</Link>
                </td>
                {isOwner && (
                  <td>
                    {c.person.id !== p.owner.id && (
                      <button type="button" className="link" onClick={() => remove(c.memberId)}>
                        Remove
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>Casting calls</h2>
        {p.castingCalls.length === 0 ? (
          <p className="muted">None yet.</p>
        ) : (
          <ul>
            {p.castingCalls.map((c) => (
              <li key={c.id}>
                <Link href={`/casting/${c.id}`}>{c.roleName}</Link> <span className="muted">closes {c.closesOn}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      {isOwner && <OwnerTools p={p} onChange={setData} />}
    </section>
  );
}
