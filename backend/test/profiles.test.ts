import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loginDemo, makeApp, signup, type Any } from './helpers.ts';

describe('profiles', () => {
  it('shows a seeded profile with roles, reels and credits', () => {
    const app = makeApp({ seeded: true });
    const res = app.dispatch('GET', '/api/profiles/juniper-ashby');
    assert.equal(res.status, 200);
    const p = res.body as Any;
    assert.equal(p.name, 'Juniper Ashby');
    assert.deepEqual(p.roles, ['Actor']);
    assert.equal(p.reels.length, 2);
    assert.equal(p.credits[0].year, 2026, 'credits are newest first');
    assert.equal(p.credits[0].productionId, 2, 'a credit can link to a production');
    assert.equal(p.following, 3);
    assert.equal(p.isFollowing, false);
  });

  it('edits my profile: fields, roles and reels', () => {
    const app = makeApp();
    const me = signup(app, { kind: 'crew' });
    const res = app.dispatch('PATCH', '/api/profiles/me', {
      token: me.token,
      body: {
        headline: 'Focus puller',
        location: 'Hobart',
        roles: ['1st AC', 'Camera Operator', '1st AC', ' '],
        reels: [{ title: 'Reel', url: 'https://example.com/r' }],
      },
    });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const p = res.body as Any;
    assert.equal(p.headline, 'Focus puller');
    assert.deepEqual(p.roles, ['1st AC', 'Camera Operator'], 'roles are de-duplicated and blanks dropped');
    assert.deepEqual(
      p.reels.map((r: Any) => r.url),
      ['https://example.com/r'],
    );
  });

  it('rejects reel links that are not http(s)', () => {
    const app = makeApp();
    const me = signup(app);
    const res = app.dispatch('PATCH', '/api/profiles/me', {
      token: me.token,
      body: { reels: [{ title: 'Bad', url: 'javascript:alert(1)' }] },
    });
    assert.equal(res.status, 400);
    assert.match((res.body as Any).message, /http/);
  });

  it('adds and removes credits', () => {
    const app = makeApp({ seeded: true });
    const token = loginDemo(app, 'noor-haddad');
    const add = app.dispatch('POST', '/api/profiles/me/credits', {
      token,
      body: { title: 'Static Bloom', role: 'Caller 3 (voice)', year: 2027, productionId: 3 },
    });
    assert.equal(add.status, 201);
    const id = (add.body as Any).id;
    assert.equal(
      (app.dispatch('GET', '/api/profiles/noor-haddad').body as Any).credits.some((c: Any) => c.id === id),
      true,
    );
    assert.equal(app.dispatch('DELETE', `/api/profiles/me/credits/${id}`, { token }).status, 204);
    assert.equal(app.dispatch('DELETE', `/api/profiles/me/credits/${id}`, { token }).status, 404);
    const otherToken = loginDemo(app, 'juniper-ashby');
    assert.equal(app.dispatch('DELETE', '/api/profiles/me/credits/1', { token: otherToken }).status, 204);
    assert.equal(
      app.dispatch('DELETE', '/api/profiles/me/credits/3', { token: otherToken }).status,
      404,
      "can't delete another person's credit",
    );
  });

  it('validates credit years', () => {
    const app = makeApp();
    const me = signup(app);
    const res = app.dispatch('POST', '/api/profiles/me/credits', {
      token: me.token,
      body: { title: 'T', role: 'R', year: 1850 },
    });
    assert.equal(res.status, 400);
  });

  it('searches the directory by text, kind and role', () => {
    const app = makeApp({ seeded: true });
    const names = (url: string) => (app.dispatch('GET', url).body as Any).profiles.map((p: Any) => p.handle);
    assert.equal(names('/api/profiles').length, 10);
    assert.deepEqual(names('/api/profiles?role=gaffer'), ['sasha-lindqvist']);
    assert.deepEqual(names('/api/profiles?q=voice'), ['dev-okonkwo']);
    assert.ok(
      names('/api/profiles?kind=cast').every((h: string) =>
        ['juniper-ashby', 'dev-okonkwo', 'noor-haddad'].includes(h),
      ),
    );
  });

  it('follows and unfollows, idempotently, and not myself', () => {
    const app = makeApp({ seeded: true });
    const token = loginDemo(app, 'noor-haddad');
    const f1 = app.dispatch('POST', '/api/profiles/teo-varga/follow', { token }).body as Any;
    const f2 = app.dispatch('POST', '/api/profiles/teo-varga/follow', { token }).body as Any;
    assert.equal(f1.isFollowing, true);
    assert.equal(f2.followers, f1.followers, 'following twice counts once');
    const un = app.dispatch('DELETE', '/api/profiles/teo-varga/follow', { token }).body as Any;
    assert.equal(un.isFollowing, false);
    assert.equal(un.followers, f1.followers - 1);
    assert.equal(app.dispatch('POST', '/api/profiles/noor-haddad/follow', { token }).status, 409);
    assert.equal(app.dispatch('POST', '/api/profiles/nobody/follow', { token }).status, 404);
  });
});
