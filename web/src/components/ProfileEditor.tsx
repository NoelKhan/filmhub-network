'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Profile } from '@/lib/types';

const splitLines = (s: string) =>
  s
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/** Edit headline, bio, location, roles (comma list) and reels (one "Title | URL" per line). */
export function ProfileEditor({ profile, onSaved }: { profile: Profile; onSaved(p: Profile): void }) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const reels = splitLines(String(f.get('reels'))).map((line) => {
      const [title, url] = line.includes('|') ? line.split('|').map((x) => x.trim()) : ['Reel', line];
      return { title, url };
    });
    try {
      const p = await api<Profile>('/api/profiles/me', {
        method: 'PATCH',
        body: {
          name: f.get('name'),
          headline: f.get('headline'),
          location: f.get('location'),
          bio: f.get('bio'),
          roles: String(f.get('roles'))
            .split(',')
            .map((r) => r.trim())
            .filter(Boolean),
          reels,
        },
      });
      setError(null);
      setSaved(true);
      onSaved(p);
    } catch (err) {
      setSaved(false);
      setError((err as Error).message);
    }
  }

  return (
    <form className="card form" onSubmit={submit} aria-label="Edit profile">
      <label>
        Name
        <input name="name" defaultValue={profile.name} required maxLength={80} />
      </label>
      <label>
        Headline
        <input name="headline" defaultValue={profile.headline} maxLength={120} />
      </label>
      <label>
        Location
        <input name="location" defaultValue={profile.location} maxLength={80} />
      </label>
      <label>
        Roles <span className="muted">(comma separated, e.g. Actor, Voice Actor)</span>
        <input name="roles" defaultValue={profile.roles.join(', ')} />
      </label>
      <label>
        Bio
        <textarea name="bio" defaultValue={profile.bio} maxLength={2000} />
      </label>
      <label>
        Reels <span className="muted">(one per line: Title | https://...)</span>
        <textarea name="reels" defaultValue={profile.reels.map((r) => `${r.title} | ${r.url}`).join('\n')} />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {saved && <p role="status">Saved.</p>}
      <button type="submit">Save profile</button>
    </form>
  );
}
