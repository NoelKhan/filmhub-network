import { verifyToken } from './auth.ts';
import type { Db } from './db.ts';
import { badRequest, unauthorized, type Request } from './http.ts';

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

/** ?limit=1..50, default 20 (the same rule as paging()). */
export const pageLimit = (req: Request): number => paging(req).limit;

/** An opaque list cursor: the sort key of the last row on a page, as base64url JSON. */
export const encodeCursor = (key: (string | number)[]): string =>
  Buffer.from(JSON.stringify(key)).toString('base64url');

/**
 * Read ?cursor= as a sort key whose parts have the given types ('s' string, 'n' integer).
 * Returns null when there is no cursor; a malformed one is a 400.
 */
export function readCursor(req: Request, shape: readonly ('s' | 'n')[]): (string | number)[] | null {
  const raw = req.query.get('cursor');
  if (raw === null || raw === '') return null;
  let key: unknown;
  try {
    key = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
  } catch {
    key = undefined;
  }
  const ok =
    Array.isArray(key) &&
    key.length === shape.length &&
    key.every((k, i) => (shape[i] === 's' ? typeof k === 'string' : Number.isInteger(k)));
  if (!ok) throw badRequest('cursor is not valid; use the next value from the previous page');
  return key as (string | number)[];
}

/** Fetch limit + 1 rows, then split into the page and the cursor for the next one. */
export function pageOf<T>(rows: T[], limit: number, keyOf: (row: T) => (string | number)[]) {
  const page = rows.slice(0, limit);
  return { page, next: rows.length > limit ? encodeCursor(keyOf(page[page.length - 1])) : null };
}
