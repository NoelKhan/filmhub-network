'use client';
import { useState, type FormEvent } from 'react';
import { api, timeAgo } from '@/lib/api';
import type { Message } from '@/lib/types';

interface Props {
  handle: string;
  name: string;
  messages: Message[];
  onSent(m: Message): void;
}

export function MessageThread({ handle, name, messages, onSent }: Props) {
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    try {
      onSent(await api<Message>(`/api/messages/${handle}`, { method: 'POST', body: { body } }));
      setBody('');
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section className="thread">
      <ol aria-label={`Conversation with ${name}`}>
        {messages.map((m) => (
          <li key={m.id} className={m.fromMe ? 'bubble me' : 'bubble them'}>
            <p>{m.body}</p>
            <time className="muted" dateTime={m.createdAt}>
              {m.fromMe ? 'You' : name} · {timeAgo(m.createdAt)}
            </time>
          </li>
        ))}
      </ol>
      {messages.length === 0 && <p className="muted">No messages yet. Say hello.</p>}
      <form onSubmit={send} className="composer">
        <label htmlFor="message" className="sr-only">
          Message {name}
        </label>
        <textarea
          id="message"
          value={body}
          maxLength={2000}
          onChange={(e) => setBody(e.target.value)}
          placeholder={`Message ${name}`}
        />
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button type="submit" disabled={!body.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
