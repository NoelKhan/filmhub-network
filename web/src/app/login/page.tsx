'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthForm } from '@/components/AuthForm';
import { useSession } from '@/lib/session';

export default function LoginPage() {
  const { signIn } = useSession();
  const router = useRouter();
  return (
    <section className="narrow">
      <h1>Log in</h1>
      <AuthForm
        mode="login"
        onDone={(token, user) => {
          signIn(token, user);
          router.push('/feed');
        }}
      />
      <p className="muted">
        New here? <Link href="/signup">Create an account</Link>.
      </p>
    </section>
  );
}
