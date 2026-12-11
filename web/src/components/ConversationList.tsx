import Link from 'next/link';
import { timeAgo } from '@/lib/api';
import type { Conversation } from '@/lib/types';

export function ConversationList({ conversations }: { conversations: Conversation[] }) {
  if (conversations.length === 0) {
    return <p className="muted">No messages yet. Open someone&apos;s profile and press Message.</p>;
  }
  return (
    <ul className="conversations" aria-label="Conversations">
      {conversations.map((c) => (
        <li key={c.with.handle} className={c.unread ? 'card unread' : 'card'}>
          <Link href={`/messages/${c.with.handle}`}>
            <strong>{c.with.name}</strong>
            {c.unread > 0 && <span className="badge">{c.unread} new</span>}
          </Link>
          <p className="muted">
            {c.lastMessage.fromMe ? 'You: ' : ''}
            {c.lastMessage.body} · {timeAgo(c.lastMessage.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}
