'use client';
import { useState } from 'react';

/** "Load more" for a cursor-paged list; renders nothing on the last page. */
export function LoadMore({
  next,
  onMore,
  label = 'Load more',
}: {
  next: string | null;
  onMore: () => Promise<void>;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!next) return null;

  async function click() {
    setBusy(true);
    setError(null);
    try {
      await onMore();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="load-more">
      <button type="button" className="secondary" onClick={click} disabled={busy}>
        {busy ? 'Loading…' : label}
      </button>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  );
}
