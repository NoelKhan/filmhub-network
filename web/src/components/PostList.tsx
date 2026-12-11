import Link from 'next/link';
import { timeAgo } from '@/lib/api';
import type { Post } from '@/lib/types';

export function PostList({ posts, empty }: { posts: Post[]; empty: string }) {
  if (posts.length === 0) return <p className="muted">{empty}</p>;
  return (
    <ul className="posts" aria-label="Posts">
      {posts.map((p) => (
        <li key={p.id} className="card post">
          <div className="post-head">
            <Link href={`/people/${p.author.handle}`}>
              <strong>{p.author.name}</strong>
            </Link>{' '}
            <span className="muted">
              {p.author.headline} · <time dateTime={p.createdAt}>{timeAgo(p.createdAt)}</time>
            </span>
          </div>
          <p>{p.body}</p>
        </li>
      ))}
    </ul>
  );
}
