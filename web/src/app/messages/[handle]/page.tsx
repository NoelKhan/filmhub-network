'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { MessageThread } from '@/components/MessageThread';
import { RequireLogin } from '@/components/RequireLogin';
import type { Card, Message } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';

function Thread({ handle }: { handle: string }) {
  const { data, setData, error } = useLoad<{ with: Card; messages: Message[] }>(`/api/messages/${handle}`);
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;
  return (
    <>
      <h1>
        <Link href={`/people/${data.with.handle}`}>{data.with.name}</Link>
      </h1>
      <MessageThread
        handle={data.with.handle}
        name={data.with.name}
        messages={data.messages}
        onSent={(m) => setData({ ...data, messages: [...data.messages, m] })}
      />
    </>
  );
}

export default function ThreadPage() {
  const { handle } = useParams<{ handle: string }>();
  return (
    <section className="narrow">
      <p>
        <Link href="/messages">← All messages</Link>
      </p>
      <RequireLogin what="this conversation">
        <Thread handle={handle} />
      </RequireLogin>
    </section>
  );
}
