'use client';
import { useState } from 'react';
import { PostComposer } from '@/components/PostComposer';
import { PostList } from '@/components/PostList';
import { RequireLogin } from '@/components/RequireLogin';
import { api } from '@/lib/api';
import type { Post } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';

type Feed = { posts: Post[]; nextBefore: number | null };

function FeedInner() {
  const { data, setData, error } = useLoad<Feed>('/api/feed');
  const [loadingMore, setLoadingMore] = useState(false);
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  async function more() {
    if (!data?.nextBefore) return;
    setLoadingMore(true);
    const next = await api<Feed>(`/api/feed?before=${data.nextBefore}`);
    setData({ posts: [...data.posts, ...next.posts], nextBefore: next.nextBefore });
    setLoadingMore(false);
  }

  return (
    <>
      <PostComposer onPosted={(p) => setData({ ...data, posts: [p, ...data.posts] })} />
      <PostList posts={data.posts} empty="Nothing here yet. Follow some people or post an update." />
      {data.nextBefore && (
        <button type="button" className="secondary" onClick={more} disabled={loadingMore}>
          Older posts
        </button>
      )}
    </>
  );
}

export default function FeedPage() {
  return (
    <section className="narrow">
      <h1>Feed</h1>
      <RequireLogin what="your feed">
        <FeedInner />
      </RequireLogin>
    </section>
  );
}
