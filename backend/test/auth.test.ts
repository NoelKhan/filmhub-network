import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hashPassword, issueToken, verifyPassword, verifyToken } from '../src/auth.ts';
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
    assert.equal(verifyToken(issueToken(42, 'k', now), 'k', now + 1000), 42);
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
    assert.equal(verifyToken(t, 'k', now + 7 * 24 * 3600 * 1000 - 1000), 42);
    assert.equal(verifyToken(t, 'k', now + 7 * 24 * 3600 * 1000), null);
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
