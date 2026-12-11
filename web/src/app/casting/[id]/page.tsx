'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ApplicationsList } from '@/components/ApplicationsList';
import { ApplyForm } from '@/components/ApplyForm';
import { SaveToggle } from '@/components/SaveToggle';
import { useSession } from '@/lib/session';
import type { Application, CastingCall } from '@/lib/types';
import { useLoad } from '@/lib/useLoad';

function OwnerView({ callId }: { callId: number }) {
  const { data, setData } = useLoad<{ applications: Application[] }>(`/api/casting/${callId}/applications`);
  if (!data) return null;
  return (
    <section>
      <h2>Applications</h2>
      <ApplicationsList
        applications={data.applications}
        onChange={(id, status) =>
          setData({ applications: data.applications.map((a) => (a.id === id ? { ...a, status } : a)) })
        }
      />
    </section>
  );
}

export default function CastingCallPage() {
  const { id } = useParams<{ id: string }>();
  const { user, ready } = useSession();
  const { data: c, setData, error } = useLoad<CastingCall>(ready ? `/api/casting/${id}` : null);
  if (error) return <p className="error">{error}</p>;
  if (!c) return <p className="muted">Loading…</p>;
  const defaultReel = user?.reels[0]?.url ?? '';
  return (
    <section className="narrow">
      <header className="card">
        <p className="kind">
          <Link href={`/productions/${c.production.id}`}>{c.production.title}</Link> · {c.production.format} ·{' '}
          {c.production.location}
        </p>
        <div className="card-head">
          <h1>{c.roleName}</h1>
          {user && (
            <SaveToggle
              callId={c.id}
              roleName={c.roleName}
              saved={c.saved}
              onChange={(saved) => setData({ ...c, saved })}
            />
          )}
        </div>
        <p>{c.description}</p>
        <p className="muted">
          {c.open ? `Closes ${c.closesOn}` : 'Closed'} · {c.applicationCount} applied
        </p>
      </header>
      {c.isOwner ? (
        <OwnerView callId={c.id} />
      ) : c.myApplication ? (
        <p className="card" role="status">
          You applied. Status: <strong>{c.myApplication.status}</strong>
        </p>
      ) : !user ? (
        <p className="card">
          <Link href="/login">Log in</Link> to apply.
        </p>
      ) : c.open ? (
        <ApplyForm
          callId={c.id}
          defaultReel={defaultReel}
          onApplied={(a) => setData({ ...c, myApplication: a, applicationCount: c.applicationCount + 1 })}
        />
      ) : (
        <p className="card">This call is closed.</p>
      )}
    </section>
  );
}
