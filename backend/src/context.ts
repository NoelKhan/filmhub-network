import { verifyToken } from './auth.ts';
import type { Db } from './db.ts';
import { unauthorized, type Request } from './http.ts';

export interface Context {
  db: Db;
  secret: string;
  /** Injected so tests and the examples generator get stable timestamps. */
  now: () => Date;
}

export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  handle: string;
  name: string;
  kind: 'cast' | 'crew';
  headline: string;
  bio: string;
  location: string;
  created_at: string;
  token_version: number;
}

export function currentUserId(ctx: Context, req: Request): number | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const claims = verifyToken(auth.slice(7), ctx.secret, ctx.now().getTime());
  if (claims === null) return null;
  const row = ctx.db.prepare('SELECT token_version FROM users WHERE id = ?').get(claims.sub) as
    { token_version: number } | undefined;
  // A token from before the last "log out everywhere" or password change is revoked.
  return row && row.token_version === claims.ver ? claims.sub : null;
}

export function requireUserId(ctx: Context, req: Request): number {
  const id = currentUserId(ctx, req);
  if (id === null) throw unauthorized();
  return id;
}

export const nowIso = (ctx: Context) => ctx.now().toISOString();

/** The short public card used in lists, feeds and threads. */
export function userCard(u: Pick<UserRow, 'id' | 'handle' | 'name' | 'kind' | 'headline' | 'location'>) {
  return { id: u.id, handle: u.handle, name: u.name, kind: u.kind, headline: u.headline, location: u.location };
}

export function userByHandle(ctx: Context, handle: string): UserRow | undefined {
  return ctx.db.prepare('SELECT * FROM users WHERE handle = ?').get(handle) as UserRow | undefined;
}

export function userById(ctx: Context, id: number): UserRow {
  return ctx.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRow;
}

/** Read the paging query: ?limit=1..50 (default 20) and ?before=<id>. */
export function paging(req: Request): { limit: number; before: number } {
  const limit = Math.min(50, Math.max(1, Number(req.query.get('limit')) || 20));
  const before = Number(req.query.get('before')) || Number.MAX_SAFE_INTEGER;
  return { limit, before };
}
