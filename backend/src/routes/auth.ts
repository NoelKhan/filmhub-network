import { hashPassword, issueToken, verifyPassword } from '../auth.ts';
import { nowIso, requireUserId, userById, type Context, type UserRow } from '../context.ts';
import { conflict, HttpError, type Router } from '../http.ts';
import * as v from '../validate.ts';
import { profileOf } from './profiles.ts';

export const KINDS = ['cast', 'crew'] as const;

function session(ctx: Context, user: UserRow) {
  return { token: issueToken(user.id, ctx.secret, ctx.now().getTime()), user: profileOf(ctx, user, user.id) };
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
    const user = ctx.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    // Same answer for unknown email and wrong password, so accounts can't be probed.
    if (!user || !verifyPassword(password, user.password_hash)) {
      throw new HttpError(401, 'bad_credentials', 'Email or password is wrong');
    }
    return session(ctx, user);
  });

  r.get('/api/me', (req) => {
    const id = requireUserId(ctx, req);
    const u = userById(ctx, id);
    return { ...profileOf(ctx, u, id), email: u.email };
  });
}
