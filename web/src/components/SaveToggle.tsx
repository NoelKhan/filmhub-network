'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import type { CastingCall } from '@/lib/types';

/** Save a casting call to my list, or take it off again. */
export function SaveToggle({
  callId,
  roleName,
  saved,
  onChange,
}: {
  callId: number;
  roleName: string;
  saved: boolean;
  onChange: (saved: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const call = await api<CastingCall>(`/api/casting/${callId}/save`, { method: saved ? 'DELETE' : 'POST' });
      onChange(call.saved);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="save-toggle">
      <button
        type="button"
        className="secondary small"
        aria-pressed={saved}
        aria-label={`Save ${roleName}`}
        onClick={toggle}
        disabled={busy}
      >
        {saved ? '★ Saved' : '☆ Save'}
      </button>
      {error && (
        <span role="alert" className="error small">
          {error}
        </span>
      )}
    </span>
  );
}
