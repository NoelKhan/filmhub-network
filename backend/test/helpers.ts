import { createApp, type App } from '../src/app.ts';
import { openDb } from '../src/db.ts';
import { seed } from '../src/seed.ts';

export const SECRET = 'test-secret';

/** A fresh in-memory app with a clock that moves one second per read, starting 2026-12-01. */
export function makeApp(opts: { seeded?: boolean; start?: string } = {}): App & { advance(ms: number): void } {
  const db = openDb(':memory:');
  if (opts.seeded) seed(db);
  let t = Date.parse(opts.start ?? '2026-12-01T10:00:00.000Z');
  const app = createApp({ db, secret: SECRET, now: () => new Date((t += 1000)) });
  return Object.assign(app, { advance: (ms: number) => void (t += ms) });
}

let n = 0;
/** Sign up a new person and return their token and handle. */
export function signup(app: App, over: Record<string, unknown> = {}) {
  n += 1;
  const body = {
    email: `person${n}@filmhub.test`,
    password: 'correct-horse-1',
    handle: `person-${n}`,
    name: `Person ${n}`,
    kind: 'cast',
    ...over,
  };
  const res = app.dispatch('POST', '/api/auth/signup', { body });
  if (res.status !== 201) throw new Error(`signup failed: ${JSON.stringify(res.body)}`);
  const out = res.body as { token: string; user: { handle: string; id: number } };
  return { token: out.token, handle: out.user.handle, id: out.user.id };
}

/** Log in as a seeded demo person by handle. */
export function loginDemo(app: App, handle: string): string {
  const res = app.dispatch('POST', '/api/auth/login', {
    body: { email: `${handle}@filmhub.test`, password: 'filmhub-demo' },
  });
  if (res.status !== 200) throw new Error(`login failed: ${JSON.stringify(res.body)}`);
  return (res.body as { token: string }).token;
}

// Loose accessor for JSON bodies in assertions.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;
