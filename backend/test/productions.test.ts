import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loginDemo, makeApp, signup, type Any } from './helpers.ts';

describe('productions', () => {
  it('lists seeded productions with their owners', () => {
    const app = makeApp({ seeded: true });
    const list = (app.dispatch('GET', '/api/productions').body as Any).productions;
    assert.equal(list.length, 3);
    assert.equal(list.find((p: Any) => p.id === 1).owner.handle, 'mara-quill');
    const pre = (app.dispatch('GET', '/api/productions?status=post').body as Any).productions;
    assert.deepEqual(
      pre.map((p: Any) => p.title),
      ['The Quiet Tenant of Unit 9'],
    );
  });

  it('shows the crew list and casting calls', () => {
    const app = makeApp({ seeded: true });
    const p = app.dispatch('GET', '/api/productions/1').body as Any;
    assert.equal(p.crew.length, 5);
    assert.deepEqual(p.crew[2], {
      memberId: 3,
      role: 'Cinematographer',
      person: p.crew[2].person,
    });
    assert.equal(p.crew[2].person.handle, 'teo-varga');
    assert.equal(p.castingCalls.length, 2);
  });

  it('creates a production with the owner on the crew', () => {
    const app = makeApp();
    const me = signup(app, { kind: 'crew' });
    const res = app.dispatch('POST', '/api/productions', {
      token: me.token,
      body: { title: 'Tin Roof', format: 'short', ownerRole: 'Director' },
    });
    assert.equal(res.status, 201);
    const p = res.body as Any;
    assert.equal(p.status, 'development', 'status defaults to development');
    assert.deepEqual(
      p.crew.map((c: Any) => [c.person.handle, c.role]),
      [[me.handle, 'Director']],
    );
  });

  it('rejects unknown formats', () => {
    const app = makeApp();
    const me = signup(app);
    const res = app.dispatch('POST', '/api/productions', { token: me.token, body: { title: 'X', format: 'tiktok' } });
    assert.equal(res.status, 400);
  });

  it('lets only the owner add and remove crew, or change status', () => {
    const app = makeApp({ seeded: true });
    const owner = loginDemo(app, 'rafi-castellano');
    const other = loginDemo(app, 'teo-varga');
    const add = app.dispatch('POST', '/api/productions/2/crew', {
      token: owner,
      body: { handle: 'sasha-lindqvist', role: 'Gaffer' },
    });
    assert.equal(add.status, 201);
    const member = (add.body as Any).crew.find((c: Any) => c.person.handle === 'sasha-lindqvist');
    assert.equal(member.role, 'Gaffer');
    assert.equal(
      app.dispatch('POST', '/api/productions/2/crew', { token: other, body: { handle: 'teo-varga', role: 'DP' } })
        .status,
      403,
    );
    assert.equal(
      app.dispatch('POST', '/api/productions/2/crew', { token: owner, body: { handle: 'ghost', role: 'DP' } }).status,
      404,
    );
    assert.equal(app.dispatch('DELETE', `/api/productions/2/crew/${member.memberId}`, { token: other }).status, 403);
    const del = app.dispatch('DELETE', `/api/productions/2/crew/${member.memberId}`, { token: owner });
    assert.equal(del.status, 200);
    assert.equal(
      (del.body as Any).crew.some((c: Any) => c.memberId === member.memberId),
      false,
    );
    const st = app.dispatch('PATCH', '/api/productions/2', { token: owner, body: { status: 'released' } });
    assert.equal((st.body as Any).status, 'released');
    assert.equal(app.dispatch('PATCH', '/api/productions/2', { token: other, body: { status: 'post' } }).status, 403);
  });
});
