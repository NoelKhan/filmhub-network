'use client';
import { ConversationList } from '@/components/ConversationList';
import { RequireLogin } from '@/components/RequireLogin';
import type { Conversation } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';

function Inbox() {
  const { data } = useLoad<{ conversations: Conversation[] }>('/api/messages');
  if (!data) return <p className="muted">Loading…</p>;
  return <ConversationList conversations={data.conversations} />;
}

export default function MessagesPage() {
  return (
    <section className="narrow">
      <h1>Messages</h1>
      <RequireLogin what="your messages">
        <Inbox />
      </RequireLogin>
    </section>
  );
}
