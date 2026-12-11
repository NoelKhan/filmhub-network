'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Profile } from '@/lib/types';

interface Props {
  mode: 'login' | 'signup';
  onDone(token: string, user: Profile): void;
}

/** Log-in and sign-up form. Errors from the API (taken handle, wrong password) are shown inline. */
export function AuthForm({ mode, onDone }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError(null);
    try {
      const out = await api<{ token: string; user: Profile }>(
        mode === 'login' ? '/api/auth/login' : '/api/auth/signup',
        { method: 'POST', body: f },
      );
      onDone(out.token, out.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit} aria-label={mode === 'login' ? 'Log in' : 'Sign up'}>
      {mode === 'signup' && (
        <>
          <label>
            Name
            <input name="name" required maxLength={80} autoComplete="name" />
          </label>
          <label>
            Handle
            <input name="handle" required pattern="[a-zA-Z0-9][a-zA-Z0-9\-]{1,29}" placeholder="e.g. wren-ellery" />
          </label>
          <fieldset>
            <legend>I work</legend>
            <label className="inline">
              <input type="radio" name="kind" value="cast" defaultChecked /> in front of the camera (cast)
            </label>
            <label className="inline">
              <input type="radio" name="kind" value="crew" /> behind the camera (crew)
            </label>
          </fieldset>
          <label>
            Headline <span className="muted">(optional)</span>
            <input name="headline" maxLength={120} placeholder="Actor, Sydney" />
          </label>
        </>
      )}
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength={mode === 'signup' ? 8 : undefined}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy}>
        {mode === 'login' ? 'Log in' : 'Create account'}
      </button>
    </form>
  );
}
