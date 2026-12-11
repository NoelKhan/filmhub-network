'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Profile } from '@/lib/types';

/** Change the password. The API logs out every other device and returns a fresh token. */
export function PasswordForm({ onChanged }: { onChanged(token: string, user: Profile): void }) {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setDone(false);
    if (f.get('newPassword') !== f.get('confirmPassword')) {
      setError('The new passwords do not match');
      return;
    }
    try {
      const out = await api<{ token: string; user: Profile }>('/api/auth/password', {
        method: 'POST',
        body: { currentPassword: f.get('currentPassword'), newPassword: f.get('newPassword') },
      });
      form.reset();
      setError(null);
      setDone(true);
      onChanged(out.token, out.user);
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <form className="card form" onSubmit={submit} aria-label="Change password">
      <label>
        Current password
        <input name="currentPassword" type="password" required autoComplete="current-password" />
      </label>
      <label>
        New password
        <input name="newPassword" type="password" required minLength={8} maxLength={200} autoComplete="new-password" />
      </label>
      <label>
        Repeat new password
        <input
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          maxLength={200}
          autoComplete="new-password"
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {done && <p role="status">Password changed. Other devices have been logged out.</p>}
      <button type="submit">Change password</button>
    </form>
  );
}

/** Revoke every token this person holds, this browser's included. */
export function LogoutEverywhere({ onDone }: { onDone(): void }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function logoutAll() {
    setBusy(true);
    try {
      await api('/api/auth/logout-all', { method: 'POST' });
      setError(null);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="card">
      <p className="muted">Signed in somewhere you shouldn&apos;t be? This ends every session, this one included.</p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="button" onClick={logoutAll} disabled={busy}>
        Log out everywhere
      </button>
    </div>
  );
}
