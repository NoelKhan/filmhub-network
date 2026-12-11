'use client';
import Link from 'next/link';
import { useSession } from '@/lib/session';

export default function Home() {
  const { user } = useSession();
  return (
    <section className="hero">
      <h1>Where cast and crew find their next project.</h1>
      <p>
        Show your roles, credits and reels. Crew up a production. Post a casting call and shortlist applicants. Follow
        people and message them directly.
      </p>
      {user ? (
        <p>
          <Link className="button" href="/feed">
            Go to your feed
          </Link>
        </p>
      ) : (
        <>
          <p>
            <Link className="button" href="/signup">
              Create an account
            </Link>{' '}
            <Link className="button secondary" href="/login">
              Log in
            </Link>
          </p>
          <p className="muted">
            Demo: log in as <code>juniper-ashby@filmhub.test</code> with password <code>filmhub-demo</code>. Everyone in
            the demo data is made up.
          </p>
        </>
      )}
    </section>
  );
}
