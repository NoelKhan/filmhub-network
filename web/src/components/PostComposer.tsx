'use client';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api';
import type { Post } from '@/lib/types';

export function PostComposer({ onPosted }: { onPosted(post: Post): void }) {
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    try {
      onPosted(await api<Post>('/api/posts', { method: 'POST', body: { body } }));
      setBody('');
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="card composer" onSubmit={submit}>
      <label htmlFor="composer" className="sr-only">
        Share an update
      </label>
      <textarea
        id="composer"
        value={body}
        maxLength={1000}
        onChange={(e) => setBody(e.target.value)}
        placeholder="What are you working on?"
      />
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={!body.trim()}>
        Post
      </button>
    </form>
  );
}
