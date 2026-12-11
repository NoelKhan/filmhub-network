'use client';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { Application } from '@/lib/types';

interface Props {
  applications: Application[];
  onChange(id: number, status: Application['status']): void;
}

/** What the production owner sees: every applicant, with shortlist / decline buttons. */
export function ApplicationsList({ applications, onChange }: Props) {
  async function set(id: number, status: Application['status']) {
    await api(`/api/applications/${id}`, { method: 'PATCH', body: { status } });
    onChange(id, status);
  }
  if (applications.length === 0) return <p className="muted">No applications yet.</p>;
  return (
    <ul className="applications" aria-label="Applications">
      {applications.map((a) => (
        <li key={a.id} className="card">
          <div className="post-head">
            <Link href={`/people/${a.applicant.handle}`}>
              <strong>{a.applicant.name}</strong>
            </Link>{' '}
            <span className={`status status-${a.status}`}>{a.status}</span>
          </div>
          <p>{a.note}</p>
          {a.reelUrl && (
            <p>
              <a href={a.reelUrl} target="_blank" rel="noopener noreferrer">
                Reel
              </a>
            </p>
          )}
          <div className="actions">
            <button type="button" disabled={a.status === 'shortlisted'} onClick={() => set(a.id, 'shortlisted')}>
              Shortlist {a.applicant.name}
            </button>
            <button
              type="button"
              className="secondary"
              disabled={a.status === 'declined'}
              onClick={() => set(a.id, 'declined')}
            >
              Decline {a.applicant.name}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
