'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogoutEverywhere, PasswordForm } from '@/components/AccountSecurity';
import { CreditForm } from '@/components/CreditForm';
import { ProfileEditor } from '@/components/ProfileEditor';
import { RequireLogin } from '@/components/RequireLogin';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';

function Editor() {
  const { user, refresh, signIn, signOut } = useSession();
  const router = useRouter();
  if (!user) return null;
  async function removeCredit(id: number) {
    await api(`/api/profiles/me/credits/${id}`, { method: 'DELETE' });
    await refresh();
  }
  return (
    <>
      <p>
        <Link href={`/people/${user.handle}`}>View my profile</Link>
      </p>
      <ProfileEditor profile={user} onSaved={() => void refresh()} />
      <h2>Credits</h2>
      <ul aria-label="My credits">
        {user.credits.map((c) => (
          <li key={c.id}>
            {c.year} · {c.title} · <span className="muted">{c.role}</span>{' '}
            <button type="button" className="link" onClick={() => removeCredit(c.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <CreditForm onAdded={() => void refresh()} />
      <h2>Password</h2>
      <PasswordForm onChanged={(token, u) => signIn(token, u)} />
      <h2>Sessions</h2>
      <LogoutEverywhere
        onDone={() => {
          signOut();
          router.push('/login');
        }}
      />
    </>
  );
}

export default function SettingsPage() {
  return (
    <section className="narrow">
      <h1>Edit profile</h1>
      <RequireLogin what="your profile settings">
        <Editor />
      </RequireLogin>
    </section>
  );
}
