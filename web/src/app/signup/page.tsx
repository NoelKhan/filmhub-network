'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/AuthForm';
import { useSession } from '@/lib/session';

export default function SignupPage() {
  const { signIn } = useSession();
  const router = useRouter();
  return (
    <section className="narrow">
      <h1>Join FilmHub</h1>
      <AuthForm
        mode="signup"
        onDone={(token, user) => {
          signIn(token, user);
          router.push('/settings');
        }}
      />
      <p className="muted">
        Already have an account? <Link href="/login">Log in</Link>.
      </p>
    </section>
  );
}
