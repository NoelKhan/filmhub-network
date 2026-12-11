import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loginDemo, makeApp, type Any } from './helpers.ts';

// Seeded open calls: Nell (kettle-bay, feature, Sydney, closes 2027-02-15), Old Pip (kettle-bay, feature,
// Sydney, 2027-02-28) and Night caller voices (static-bloom, series, Melbourne, 2027-01-31).
type App = ReturnType<typeof makeApp>;
const roles = (app: App, path: string, token?: string) => {
  const res = app.dispatch('GET', path, { token });
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return (res.body as Any).castingCalls.map((c: Any) => c.roleName.split(' ')[0]);
};

describe('casting call filters', () => {
  it('filters by location, case-insensitively and by part of the name', () => {
    const app = makeApp({ seeded: true });
    assert.deepEqual(roles(app, '/api/casting?location=sydney'), ['Nell', 'Old']);
    assert.deepEqual(roles(app, '/api/casting?location=MELB'), ['Night']);
    assert.deepEqual(roles(app, '/api/casting?location=Perth'), []);
    // LIKE wildcards in the query are matched literally.
    assert.deepEqual(roles(app, '/api/casting?location=%25'), []);
  });

  it('filters by production format and rejects an unknown one', () => {
    const app = makeApp({ seeded: true });
    assert.deepEqual(roles(app, '/api/casting?format=series'), ['Night']);
    assert.deepEqual(roles(app, '/api/casting?format=feature'), ['Nell', 'Old']);
    const bad = app.dispatch('GET', '/api/casting?format=podcast');
    assert.equal(bad.status, 400);
    assert.match((bad.body as Any).message, /format must be one of/);
  });

  it('filters by closing within N days of the clock', () => {
    const app = makeApp({ seeded: true, start: '2027-01-20T09:00:00Z' });
    assert.deepEqual(roles(app, '/api/casting?closingWithin=11'), ['Night']);
    assert.deepEqual(roles(app, '/api/casting?closingWithin=26'), ['Night', 'Nell']);
    assert.deepEqual(roles(app, '/api/casting?closingWithin=90'), ['Night', 'Nell', 'Old']);
    for (const bad of ['0', '91', 'soon', '2.5']) {
      assert.equal(app.dispatch('GET', `/api/casting?closingWithin=${bad}`).status, 400, bad);
    }
  });

  it('combines filters with AND and keeps the soonest-closing order', () => {
    const app = makeApp({ seeded: true, start: '2027-01-20T09:00:00Z' });
    assert.deepEqual(roles(app, '/api/casting?location=sydney&closingWithin=26'), ['Nell']);
    assert.deepEqual(roles(app, '/api/casting?location=sydney&format=feature&closingWithin=90'), ['Nell', 'Old']);
    assert.deepEqual(roles(app, '/api/casting?location=melbourne&format=feature'), []);
  });

  it('saves and unsaves a call idempotently, and lists my saved calls', () => {
    const app = makeApp({ seeded: true });
    const token = loginDemo(app, 'juniper-ashby');
    for (let i = 0; i < 2; i++) {
      const res = app.dispatch('POST', '/api/casting/2/save', { token });
      assert.equal(res.status, 200);
      assert.equal((res.body as Any).saved, true);
    }
    assert.deepEqual(roles(app, '/api/casting?saved=1', token), ['Old']);
    const all = (app.dispatch('GET', '/api/casting', { token }).body as Any).castingCalls;
    assert.deepEqual(
      all.map((c: Any) => c.saved),
      [false, false, true],
    );
    assert.equal((app.dispatch('GET', '/api/casting/2', { token }).body as Any).saved, true);
    // Someone else doesn't see my saves.
    const other = loginDemo(app, 'dev-okonkwo');
    assert.deepEqual(roles(app, '/api/casting?saved=1', other), []);

    for (let i = 0; i < 2; i++) {
      const res = app.dispatch('DELETE', '/api/casting/2/save', { token });
      assert.equal(res.status, 200);
      assert.equal((res.body as Any).saved, false);
    }
    assert.deepEqual(roles(app, '/api/casting?saved=1', token), []);
  });

  it('needs a token to save or list saved calls; anonymous viewers see saved: false', () => {
    const app = makeApp({ seeded: true });
    assert.equal(app.dispatch('GET', '/api/casting?saved=1').status, 401);
    assert.equal(app.dispatch('POST', '/api/casting/1/save').status, 401);
    assert.equal(app.dispatch('DELETE', '/api/casting/1/save').status, 401);
    const token = loginDemo(app, 'juniper-ashby');
    assert.equal(app.dispatch('POST', '/api/casting/99/save', { token }).status, 404);
    const calls = (app.dispatch('GET', '/api/casting').body as Any).castingCalls;
    assert.ok(calls.every((c: Any) => c.saved === false));
  });
});
