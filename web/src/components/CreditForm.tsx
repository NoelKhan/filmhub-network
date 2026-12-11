'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Credit } from '@/lib/types';

export function CreditForm({ onAdded }: { onAdded(c: Credit): void }) {
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      onAdded(
        await api<Credit>('/api/profiles/me/credits', {
          method: 'POST',
          body: { title: f.get('title'), role: f.get('role'), year: Number(f.get('year')) },
        }),
      );
      form.reset();
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <form className="card form row" onSubmit={submit} aria-label="Add credit">
      <label>
        Title
        <input name="title" required maxLength={120} />
      </label>
      <label>
        Role
        <input name="role" required maxLength={60} />
      </label>
      <label>
        Year
        <input name="year" type="number" required min={1900} max={2100} defaultValue={new Date().getFullYear()} />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit">Add credit</button>
    </form>
  );
}
