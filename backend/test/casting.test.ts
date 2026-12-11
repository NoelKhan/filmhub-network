import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loginDemo, makeApp, signup, type Any } from './helpers.ts';

describe('casting calls', () => {
  it('lists open calls soonest-closing first, with my application', () => {
    const app = makeApp({ seeded: true });
    const token = loginDemo(app, 'juniper-ashby');
    const calls = (app.dispatch('GET', '/api/casting', { token }).body as Any).castingCalls;
    assert.deepEqual(
      calls.map((c: Any) => c.closesOn),
      ['2027-01-31', '2027-02-15', '2027-02-28'],
    );
    const nell = calls.find((c: Any) => c.roleName.startsWith('Nell'));
    assert.equal(nell.applicationCount, 2);
    assert.equal(nell.myApplication.status, 'submitted');
    assert.equal(nell.isOwner, false);
  });

  it('hides calls past their closing date unless ?all=1', () => {
    const app = makeApp({ seeded: true, start: '2027-02-20T00:00:00Z' });
    assert.equal((app.dispatch('GET', '/api/casting').body as Any).castingCalls.length, 1);
    assert.equal((app.dispatch('GET', '/api/casting?all=1').body as Any).castingCalls.length, 3);
  });

  it('runs the whole flow: post a call, apply, review, shortlist', () => {
    const app = makeApp({ seeded: true });
    const owner = loginDemo(app, 'rafi-castellano');
    const call = app.dispatch('POST', '/api/casting', {
      token: owner,
      body: {
        productionId: 2,
        roleName: 'Pickup: neighbour',
        description: 'One line, one day.',
        closesOn: '2027-01-10',
      },
    });
    assert.equal(call.status, 201, JSON.stringify(call.body));
    const id = (call.body as Any).id;
    assert.equal((call.body as Any).isOwner, true);

    const actor = signup(app, { kind: 'cast' });
    const apply = app.dispatch('POST', `/api/casting/${id}/applications`, {
      token: actor.token,
      body: { note: 'Free that week.', reelUrl: 'https://example.com/me' },
    });
    assert.equal(apply.status, 201);
    const again = app.dispatch('POST', `/api/casting/${id}/applications`, {
      token: actor.token,
      body: { note: 'Me!' },
    });
    assert.equal(again.status, 409);

    assert.equal(app.dispatch('GET', `/api/casting/${id}/applications`, { token: actor.token }).status, 403);
    const apps = (app.dispatch('GET', `/api/casting/${id}/applications`, { token: owner }).body as Any).applications;
    assert.equal(apps.length, 1);
    assert.equal(apps[0].applicant.handle, actor.handle);

    assert.equal(
      app.dispatch('PATCH', `/api/applications/${apps[0].id}`, { token: actor.token, body: { status: 'shortlisted' } })
        .status,
      403,
    );
    const sl = app.dispatch('PATCH', `/api/applications/${apps[0].id}`, {
      token: owner,
      body: { status: 'shortlisted' },
    });
    assert.deepEqual(sl.body, { id: apps[0].id, status: 'shortlisted' });
    const mine = (app.dispatch('GET', '/api/applications', { token: actor.token }).body as Any).applications;
    assert.equal(mine[0].status, 'shortlisted');
    assert.equal(mine[0].productionTitle, 'The Quiet Tenant of Unit 9');
  });

  it("only lets a production's owner post or close calls, and not apply to their own", () => {
    const app = makeApp({ seeded: true });
    const notOwner = loginDemo(app, 'teo-varga');
    const res = app.dispatch('POST', '/api/casting', {
      token: notOwner,
      body: { productionId: 1, roleName: 'R', description: 'D', closesOn: '2027-03-01' },
    });
    assert.equal(res.status, 403);
    assert.equal(app.dispatch('POST', '/api/casting/1/close', { token: notOwner }).status, 403);
    const owner = loginDemo(app, 'mara-quill');
    assert.equal(
      app.dispatch('POST', '/api/casting/1/applications', { token: owner, body: { note: 'me' } }).status,
      409,
    );
    const closed = app.dispatch('POST', '/api/casting/1/close', { token: owner }).body as Any;
    assert.equal(closed.open, false);
    const late = app.dispatch('POST', '/api/casting/1/applications', { token: notOwner, body: { note: 'late' } });
    assert.equal(late.status, 409);
    assert.match((late.body as Any).message, /closed/);
  });

  it('validates the closing date and reel link', () => {
    const app = makeApp({ seeded: true });
    const owner = loginDemo(app, 'mara-quill');
    const bad = app.dispatch('POST', '/api/casting', {
      token: owner,
      body: { productionId: 1, roleName: 'R', description: 'D', closesOn: 'next week' },
    });
    assert.equal(bad.status, 400);
    const actor = loginDemo(app, 'noor-haddad');
    const badReel = app.dispatch('POST', '/api/casting/3/applications', {
      token: actor,
      body: { note: 'hi', reelUrl: 'ftp://example.com/x' },
    });
    assert.equal(badReel.status, 400);
  });
});
