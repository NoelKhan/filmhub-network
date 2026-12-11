'use client';
import { useParams } from 'next/navigation';
import { PostList } from '@/components/PostList';
import { ProfileView } from '@/components/ProfileView';
import { useSession } from '@/lib/session';
import type { Post, Profile } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';

export default function PersonPage() {
  const { handle } = useParams<{ handle: string }>();
  const { user, ready } = useSession();
  // Wait for the session so isFollowing reflects the viewer.
  const profile = useLoad<Profile>(ready ? `/api/profiles/${handle}` : null);
  const posts = useLoad<{ posts: Post[] }>(`/api/profiles/${handle}/posts`);
  if (profile.error) return <p className="error">{profile.error}</p>;
  if (!profile.data) return <p className="muted">Loading…</p>;
  return (
    <section className="narrow">
      <ProfileView profile={profile.data} viewer={user?.handle ?? null} onChange={profile.setData} />
      <h2>Posts</h2>
      <PostList posts={posts.data?.posts ?? []} empty="No posts yet." />
    </section>
  );
}
