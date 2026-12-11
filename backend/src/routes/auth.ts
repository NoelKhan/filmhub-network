import { hashPassword, issueToken, verifyPassword } from '../auth.ts';
import { nowIso, requireUserId, userById, type Context, type UserRow } from '../context.ts';
import { tx } from '../db.ts';
import { conflict, HttpError, type Router } from '../http.ts';
import * as v from '../validate.ts';
import { profileOf } from './profiles.ts';

export const KINDS = ['cast', 'crew'] as const;

/** Failed logins allowed per email within the window before logins are refused. */
export const MAX_FAILED_LOGINS = 5;
export const FAILED_LOGIN_WINDOW_MS = 15 * 60 * 1000;

function session(ctx: Context, user: UserRow, nowMs = ctx.now().getTime()) {
  return {
    token: issueToken(user.id, ctx.secret, nowMs, user.token_version),
    user: profileOf(ctx, user, user.id),
  };
}

const badCredentials = () => new HttpError(401, 'bad_credentials', 'Email or password is wrong');

/**
 * Refuse the attempt while this email has MAX_FAILED_LOGINS failures in the last window.
 * Counted per email whether or not an account exists, so the limit reveals nothing.
 */
function checkLoginLimit(ctx: Context, email: string, nowMs: number): void {
  const since = nowMs - FAILED_LOGIN_WINDOW_MS;
  ctx.db.prepare('DELETE FROM login_failures WHERE at_ms <= ?').run(since);
  const row = ctx.db
    .prepare('SELECT COUNT(*) AS n, MIN(at_ms) AS oldest FROM login_failures WHERE email = ? AND at_ms > ?')
    .get(email, since) as { n: number; oldest: number | null };
  if (row.n < MAX_FAILED_LOGINS || row.oldest === null) return;
  // The oldest failure in the window leaves it first; that frees one more attempt.
  const retryAfter = Math.max(1, Math.ceil((row.oldest + FAILED_LOGIN_WINDOW_MS - nowMs) / 1000));
  throw new HttpError(429, 'rate_limited', 'Too many failed log-ins for this email. Try again later.', {
    retryAfter,
  });
}

export function registerAuth(r: Router, ctx: Context): void {
  r.post('/api/auth/signup', (req) => {
    const email = v.email(v.str(req.body, 'email', { max: 254 }));
    const password = v.str(req.body, 'password', { min: 8, max: 200 });
    const handle = v.handle(v.str(req.body, 'handle', { max: 30 }));
    const name = v.str(req.body, 'name', { max: 80 });
    const kind = v.oneOf(req.body, 'kind', KINDS);
    const headline = v.str(req.body, 'headline', { max: 120, optional: true });
    const taken = ctx.db.prepare('SELECT email, handle FROM users WHERE email = ? OR handle = ?').get(email, handle) as
      { email: string; handle: string } | undefined;
    if (taken) throw conflict(taken.email === email ? 'That email already has an account' : 'That handle is taken');
    const { lastInsertRowid } = ctx.db
      .prepare(
        'INSERT INTO users (email, password_hash, handle, name, kind, headline, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(email, hashPassword(password), handle, name, kind, headline, nowIso(ctx));
    return { status: 201, body: session(ctx, userById(ctx, Number(lastInsertRowid))) };
  });

  r.post('/api/auth/login', (req) => {
    const email = v.str(req.body, 'email', { max: 254 }).toLowerCase();
    const password = v.str(req.body, 'password', { max: 200 });
    const nowMs = ctx.now().getTime();
    checkLoginLimit(ctx, email, nowMs);
    const user = ctx.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    // Same answer for unknown email and wrong password, so accounts can't be probed.
    if (!user || !verifyPassword(password, user.password_hash)) {
      ctx.db.prepare('INSERT INTO login_failures (email, at_ms) VALUES (?, ?)').run(email, nowMs);
      throw badCredentials();
    }
    ctx.db.prepare('DELETE FROM login_failures WHERE email = ?').run(email);
    return session(ctx, user, nowMs);
  });

  // Revoke every token this person holds, on every device.
  r.post('/api/auth/logout-all', (req) => {
    const id = requireUserId(ctx, req);
    ctx.db.prepare('UPDATE users SET token_version = token_version + 1 WHERE id = ?').run(id);
    return { status: 204, body: null };
  });

  // Change the password; this also logs out every device and returns a fresh token.
  r.post('/api/auth/password', (req) => {
    const id = requireUserId(ctx, req);
    const currentPassword = v.str(req.body, 'currentPassword', { max: 200 });
    const newPassword = v.str(req.body, 'newPassword', { min: 8, max: 200 });
    if (!verifyPassword(currentPassword, userById(ctx, id).password_hash)) throw badCredentials();
    return tx(ctx.db, () => {
      ctx.db
        .prepare('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?')
        .run(hashPassword(newPassword), id);
      return session(ctx, userById(ctx, id));
    });
  });

  r.get('/api/me', (req) => {
    const id = requireUserId(ctx, req);
    const u = userById(ctx, id);
    return { ...profileOf(ctx, u, id), email: u.email };
  });
}
