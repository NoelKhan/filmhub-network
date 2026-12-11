'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';

export function Nav() {
  const { user, ready, signOut } = useSession();
  return (
    <header className="nav">
      <Link href="/" className="brand">
        FilmHub
      </Link>
      <nav aria-label="Main">
        <Link href="/feed">Feed</Link>
        <Link href="/people">People</Link>
        <Link href="/productions">Productions</Link>
        <Link href="/casting">Casting</Link>
        <Link href="/messages">Messages</Link>
      </nav>
      <div className="nav-user">
        {!ready ? null : user ? (
          <>
            <Link href={`/people/${user.handle}`}>{user.name}</Link>
            <Link href="/settings">Edit profile</Link>
            <button type="button" className="link" onClick={signOut}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link href="/login">Log in</Link>
            <Link href="/signup" className="button small">
              Sign up
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
