'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api';
import type { Profile } from '@/lib/types';

interface Props {
  profile: Profile;
  /** The signed-in viewer's handle, or null when logged out. */
  viewer: string | null;
  onChange(p: Profile): void;
}

export function ProfileView({ profile: p, viewer, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const isMe = viewer === p.handle;

  async function toggleFollow() {
    setBusy(true);
    try {
      onChange(await api<Profile>(`/api/profiles/${p.handle}/follow`, { method: p.isFollowing ? 'DELETE' : 'POST' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="profile">
      <header className="card">
        <p className="kind">{p.kind === 'cast' ? 'Cast' : 'Crew'}</p>
        <h1>{p.name}</h1>
        <p className="muted">
          @{p.handle}
          {p.location && ` · ${p.location}`}
        </p>
        {p.headline && <p className="headline">{p.headline}</p>}
        <ul className="tags" aria-label="Roles">
          {p.roles.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="muted">
          <span>{p.followers} followers</span> · <span>{p.following} following</span>
        </p>
        <div className="actions">
          {isMe ? (
            <Link className="button secondary" href="/settings">
              Edit profile
            </Link>
          ) : viewer ? (
            <>
              <button type="button" onClick={toggleFollow} disabled={busy}>
                {p.isFollowing ? 'Unfollow' : 'Follow'}
              </button>
              <Link className="button secondary" href={`/messages/${p.handle}`}>
                Message
              </Link>
            </>
          ) : (
            <Link href="/login">Log in to follow or message</Link>
          )}
        </div>
      </header>
      {p.bio && (
        <section className="card">
          <h2>About</h2>
          <p>{p.bio}</p>
        </section>
      )}
      <section className="card">
        <h2>Reels</h2>
        {p.reels.length === 0 ? (
          <p className="muted">No reels yet.</p>
        ) : (
          <ul aria-label="Reels">
            {p.reels.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer">
                  {r.title}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="card">
        <h2>Credits</h2>
        {p.credits.length === 0 ? (
          <p className="muted">No credits yet.</p>
        ) : (
          <table aria-label="Credits">
            <tbody>
              {p.credits.map((c) => (
                <tr key={c.id}>
                  <td>{c.year}</td>
                  <td>{c.productionId ? <Link href={`/productions/${c.productionId}`}>{c.title}</Link> : c.title}</td>
                  <td className="muted">{c.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </article>
  );
}
