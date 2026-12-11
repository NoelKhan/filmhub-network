import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import { createApp } from '../src/app.ts';
import { hashPassword, issueToken, verifyPassword, verifyToken } from '../src/auth.ts';
import { openDb } from '../src/db.ts';
import { makeApp, signup, type Any } from './helpers.ts';

describe('password hashing', () => {
  it('verifies the right password and rejects others', () => {
    const h = hashPassword('s3cret-pass');
    assert.match(h, /^scrypt\$/);
    assert.equal(verifyPassword('s3cret-pass', h), true);
    assert.equal(verifyPassword('s3cret-pasS', h), false);
    assert.equal(verifyPassword('x', 'not-a-hash'), false);
  });
  it('salts each hash', () => {
    assert.notEqual(hashPassword('same'), hashPassword('same'));
  });
});

describe('tokens', () => {
  const now = Date.parse('2026-12-01T00:00:00Z');
  it('round-trips the user id', () => {
    assert.deepEqual(verifyToken(issueToken(42, 'k', now, 3), 'k', now + 1000), { sub: 42, ver: 3 });
  });
  it('rejects a token signed with another secret', () => {
    assert.equal(verifyToken(issueToken(42, 'k', now), 'other', now), null);
  });
  it('rejects a tampered payload', () => {
    const [, sig] = issueToken(42, 'k', now).split('.');
    const forged = Buffer.from(JSON.stringify({ sub: 1, iat: 0, exp: 9e9 })).toString('base64url');
    assert.equal(verifyToken(`${forged}.${sig}`, 'k', now), null);
  });
  it('expires after seven days', () => {
    const t = issueToken(42, 'k', now);
    assert.equal(verifyToken(t, 'k', now + 7 * 24 * 3600 * 1000 - 1000)?.sub, 42);
    assert.equal(verifyToken(t, 'k', now + 7 * 24 * 3600 * 1000), null);
  });
  it('reads a token without ver as version 0', () => {
    const payload = Buffer.from(JSON.stringify({ sub: 7, iat: 0, exp: 9e9 })).toString('base64url');
    const sig = createHmac('sha256', 'k').update(payload).digest('base64url');
    assert.deepEqual(verifyToken(`${payload}.${sig}`, 'k', now), { sub: 7, ver: 0 });
  });
  it('rejects garbage', () => {
    for (const t of ['', 'abc', 'a.b', '..']) assert.equal(verifyToken(t, 'k', now), null);
  });
});

describe('POST /api/auth/signup', () => {
  it('creates an account and returns a working token', () => {
    const app = makeApp();
    const res = app.dispatch('POST', '/api/auth/signup', {
      body: { email: 'Wren@Filmhub.test', password: 'long-enough', handle: 'Wren-K', name: 'Wren K', kind: 'cast' },
    });
    assert.equal(res.status, 201);
    const body = res.body as Any;
    assert.equal(body.user.handle, 'wren-k');
    assert.equal(body.user.email, undefined, 'email is not part of the public profile');
    const me = app.dispatch('GET', '/api/me', { token: body.token });
    assert.equal(me.status, 200);
    assert.equal((me.body as Any).email, 'wren@filmhub.test');
  });

  it('rejects duplicates by email and by handle, case-insensitively', () => {
    const app = makeApp();
    signup(app, { email: 'a@filmhub.test', handle: 'aaa' });
    const dupEmail = app.dispatch('POST', '/api/auth/signup', {
      body: { email: 'A@filmhub.test', password: 'long-enough', handle: 'bbb', name: 'B', kind: 'crew' },
    });
    assert.equal(dupEmail.status, 409);
    assert.match((dupEmail.body as Any).message, /email/);
    const dupHandle = app.dispatch('POST', '/api/auth/signup', {
      body: { email: 'c@filmhub.test', password: 'long-enough', handle: 'AAA', name: 'C', kind: 'crew' },
    });
    assert.equal(dupHandle.status, 409);
    assert.match((dupHandle.body as Any).message, /handle/);
  });

  it('validates every field', () => {
    const app = makeApp();
    const base = { email: 'v@filmhub.test', password: 'long-enough', handle: 'valid', name: 'V', kind: 'cast' };
    const cases: [Record<string, unknown>, RegExp][] = [
      [{ email: 'nope' }, /email/],
      [{ password: 'short' }, /password/],
      [{ handle: 'has space' }, /handle/],
      [{ handle: 'x' }, /handle/],
      [{ kind: 'producer' }, /kind/],
      [{ name: '' }, /name/],
      [{ name: 7 }, /name/],
    ];
    for (const [over, msg] of cases) {
      const res = app.dispatch('POST', '/api/auth/signup', { body: { ...base, ...over } });
      assert.equal(res.status, 400, JSON.stringify(over));
      assert.match((res.body as Any).message, msg);
    }
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with the right password only, with one message for both failures', () => {
    const app = makeApp();
    signup(app, { email: 'l@filmhub.test', password: 'right-password' });
    const ok = app.dispatch('POST', '/api/auth/login', {
      body: { email: 'L@filmhub.test', password: 'right-password' },
    });
    assert.equal(ok.status, 200);
    assert.ok((ok.body as Any).token);
    const wrong = app.dispatch('POST', '/api/auth/login', { body: { email: 'l@filmhub.test', password: 'nope-nope' } });
    const unknown = app.dispatch('POST', '/api/auth/login', {
      body: { email: 'x@filmhub.test', password: 'nope-nope' },
    });
    assert.equal(wrong.status, 401);
    assert.deepEqual(wrong.body, unknown.body);
  });
});

describe('auth on protected routes', () => {
  it('answers 401 without a token or with a bad one', () => {
    const app = makeApp();
    assert.equal(app.dispatch('GET', '/api/me').status, 401);
    assert.equal(app.dispatch('GET', '/api/me', { token: 'abc.def' }).status, 401);
    assert.equal(app.dispatch('GET', '/api/feed').status, 401);
  });
});

const login = (app: ReturnType<typeof makeApp>, email: string, password: string) =>
  app.dispatch('POST', '/api/auth/login', { body: { email, password } });

describe('POST /api/auth/logout-all', () => {
  it('needs a token', () => {
    assert.equal(makeApp().dispatch('POST', '/api/auth/logout-all').status, 401);
  });

  it('rejects every token issued before it, including the one that called it', () => {
    const app = makeApp();
    const { token } = signup(app, { email: 'out@filmhub.test', password: 'right-password' });
    const other = (login(app, 'out@filmhub.test', 'right-password').body as Any).token;
    const res = app.dispatch('POST', '/api/auth/logout-all', { token });
    assert.equal(res.status, 204);
    assert.equal(app.dispatch('GET', '/api/me', { token }).status, 401);
    assert.equal(app.dispatch('GET', '/api/me', { token: other }).status, 401);
    const fresh = (login(app, 'out@filmhub.test', 'right-password').body as Any).token;
    assert.equal(app.dispatch('GET', '/api/me', { token: fresh }).status, 200);
  });
});

describe('POST /api/auth/password', () => {
  it('changes the password, rejects old tokens and returns a working one', () => {
    const app = makeApp();
    const { token } = signup(app, { email: 'pw@filmhub.test', password: 'old-password' });
    const res = app.dispatch('POST', '/api/auth/password', {
      token,
      body: { currentPassword: 'old-password', newPassword: 'new-password' },
    });
    assert.equal(res.status, 200);
    const fresh = (res.body as Any).token;
    assert.equal(app.dispatch('GET', '/api/me', { token }).status, 401, 'old token is revoked');
    assert.equal(app.dispatch('GET', '/api/me', { token: fresh }).status, 200, 'new token works');
    assert.equal(login(app, 'pw@filmhub.test', 'old-password').status, 401);
    assert.equal(login(app, 'pw@filmhub.test', 'new-password').status, 200);
  });

  it('answers 401 for a wrong current password and changes nothing', () => {
    const app = makeApp();
    const { token } = signup(app, { email: 'pw2@filmhub.test', password: 'old-password' });
    const res = app.dispatch('POST', '/api/auth/password', {
      token,
      body: { currentPassword: 'not-the-one', newPassword: 'new-password' },
    });
    assert.equal(res.status, 401);
    assert.equal((res.body as Any).error, 'bad_credentials');
    assert.equal(app.dispatch('GET', '/api/me', { token }).status, 200);
    assert.equal(login(app, 'pw2@filmhub.test', 'old-password').status, 200);
  });

  it('validates the new password and needs a token', () => {
    const app = makeApp();
    const { token } = signup(app, { password: 'old-password' });
    const short = app.dispatch('POST', '/api/auth/password', {
      token,
      body: { currentPassword: 'old-password', newPassword: 'short' },
    });
    assert.equal(short.status, 400);
    assert.match((short.body as Any).message, /newPassword/);
    const anon = app.dispatch('POST', '/api/auth/password', {
      body: { currentPassword: 'old-password', newPassword: 'new-password' },
    });
    assert.equal(anon.status, 401);
  });
});

describe('login rate limiting', () => {
  it('answers 429 on the 6th failed login in 15 minutes, even with the right password', () => {
    const app = makeApp();
    signup(app, { email: 'rl@filmhub.test', password: 'right-password' });
    for (let i = 0; i < 5; i++) assert.equal(login(app, 'rl@filmhub.test', 'wrong-guess').status, 401, `try ${i + 1}`);
    const sixth = login(app, 'RL@filmhub.test', 'wrong-guess');
    assert.equal(sixth.status, 429);
    assert.equal((sixth.body as Any).error, 'rate_limited');
    const retry = (sixth.body as Any).retryAfter;
    assert.ok(Number.isInteger(retry) && retry > 0 && retry <= 15 * 60, `retryAfter ${retry}`);
    assert.equal(login(app, 'rl@filmhub.test', 'right-password').status, 429);
  });

  it('limits unknown emails the same way, so the limit does not reveal accounts', () => {
    const app = makeApp();
    for (let i = 0; i < 5; i++) login(app, 'ghost@filmhub.test', 'wrong-guess');
    assert.equal(login(app, 'ghost@filmhub.test', 'wrong-guess').status, 429);
  });

  it('counts per email', () => {
    const app = makeApp();
    signup(app, { email: 'a1@filmhub.test', password: 'right-password' });
    signup(app, { email: 'b1@filmhub.test', password: 'right-password' });
    for (let i = 0; i < 6; i++) login(app, 'a1@filmhub.test', 'wrong-guess');
    assert.equal(login(app, 'b1@filmhub.test', 'right-password').status, 200);
  });

  it('lets the person in again once the 15-minute window has passed', () => {
    const app = makeApp();
    signup(app, { email: 'w@filmhub.test', password: 'right-password' });
    for (let i = 0; i < 5; i++) login(app, 'w@filmhub.test', 'wrong-guess');
    const locked = login(app, 'w@filmhub.test', 'right-password');
    assert.equal(locked.status, 429);
    app.advance(((locked.body as Any).retryAfter as number) * 1000);
    assert.equal(login(app, 'w@filmhub.test', 'right-password').status, 200);
  });

  it('clears the count after a successful login', () => {
    const app = makeApp();
    signup(app, { email: 'c@filmhub.test', password: 'right-password' });
    for (let i = 0; i < 4; i++) login(app, 'c@filmhub.test', 'wrong-guess');
    assert.equal(login(app, 'c@filmhub.test', 'right-password').status, 200);
    for (let i = 0; i < 5; i++) assert.equal(login(app, 'c@filmhub.test', 'wrong-guess').status, 401);
    assert.equal(login(app, 'c@filmhub.test', 'wrong-guess').status, 429);
  });

  it('keeps counting across a restart (the count lives in SQLite)', () => {
    const dir = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'filmhub-rl-'));
    const path = join(dir, 'rl.db');
    try {
      const at = () => new Date('2026-12-01T10:00:00.000Z');
      const first = createApp({ db: openDb(path), secret: 's', now: at });
      for (let i = 0; i < 5; i++) login(first as Any, 'r@filmhub.test', 'wrong-guess');
      first.ctx.db.close();
      const second = createApp({ db: openDb(path), secret: 's', now: at });
      assert.equal(login(second as Any, 'r@filmhub.test', 'wrong-guess').status, 429);
      second.ctx.db.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('openDb on an older database', () => {
  it('adds token_version to a users table created before it existed', () => {
    const dir = mkdtempSync(join(process.env.TMPDIR ?? tmpdir(), 'filmhub-old-'));
    const path = join(dir, 'old.db');
    try {
      const old = new DatabaseSync(path);
      old.exec(`CREATE TABLE users (
        id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL,
        handle TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL, kind TEXT NOT NULL,
        headline TEXT NOT NULL DEFAULT '', bio TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL)`);
      old
        .prepare('INSERT INTO users (email, password_hash, handle, name, kind, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(
          'old@filmhub.test',
          hashPassword('old-password'),
          'old-timer',
          'Old Timer',
          'crew',
          '2026-01-01T00:00:00Z',
        );
      old.close();
      const db = openDb(path);
      const cols = (db.prepare('PRAGMA table_info(users)').all() as { name: string }[]).map((c) => c.name);
      assert.ok(cols.includes('token_version'));
      const app = createApp({ db, secret: 's', now: () => new Date('2026-12-01T10:00:00.000Z') });
      const res = login(app as Any, 'old@filmhub.test', 'old-password');
      assert.equal(res.status, 200);
      assert.equal(app.dispatch('GET', '/api/me', { token: (res.body as Any).token }).status, 200);
      db.close();
      openDb(path).close(); // opening twice is a no-op
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
