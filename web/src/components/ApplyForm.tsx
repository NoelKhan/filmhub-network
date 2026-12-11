'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';

interface Props {
  callId: number;
  defaultReel?: string;
  onApplied(app: { id: number; status: string }): void;
}

export function ApplyForm({ callId, defaultReel = '', onApplied }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const out = await api<{ id: number; status: string }>(`/api/casting/${callId}/applications`, {
        method: 'POST',
        body: { note: f.get('note'), reelUrl: f.get('reelUrl') },
      });
      onApplied(out);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit} aria-label="Apply">
      <h2>Apply for this role</h2>
      <label>
        Note to the casting team
        <textarea name="note" required maxLength={1000} placeholder="Availability, why you fit the role..." />
      </label>
      <label>
        Reel or self-tape link <span className="muted">(optional)</span>
        <input name="reelUrl" type="url" defaultValue={defaultReel} placeholder="https://" />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy}>
        Send application
      </button>
    </form>
  );
}
