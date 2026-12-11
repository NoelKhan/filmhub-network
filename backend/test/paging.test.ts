import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { makeApp, type Any } from './helpers.ts';

type App = ReturnType<typeof makeApp>;

/** Follow `next` from the first page to the last, collecting every row. */
function walk(app: App, path: string, list: string, limit: number): Any[] {
  const rows: Any[] = [];
  let cursor: string | null = null;
  let pages = 0;
  do {
    const sep = path.includes('?') ? '&' : '?';
    const url = `${path}${sep}limit=${limit}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const res = app.dispatch('GET', url);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const body = res.body as Any;
    assert.ok(body[list].length <= limit);
    rows.push(...body[list]);
    cursor = body.next;
    pages += 1;
    assert.ok(pages < 100, 'paging never ended');
  } while (cursor);
  return rows;
}

/** Extra fictional rows, only in tests: people with tied names, productions, calls with tied dates. */
function bulk(app: App) {
  const db = app.ctx.db;
  const at = '2026-12-01T00:00:00.000Z';
  for (let i = 1; i <= 23; i++) {
    // Three names shared by many people, so pages split inside a tie.
    const name = ['Ash Example', 'Blair Example', 'Casey Example'][i % 3];
    db.prepare(
      "INSERT INTO users (email, password_hash, handle, name, kind, location, created_at) VALUES (?, 'x', ?, ?, ?, ?, ?)",
    ).run(`bulk${i}@filmhub.test`, `bulk-${i}`, name, i % 2 ? 'cast' : 'crew', i % 4 ? 'Hobart' : 'Darwin', at);
  }
  const owner = Number((db.prepare("SELECT id FROM users WHERE handle = 'bulk-1'").get() as Any).id);
  for (let i = 1; i <= 21; i++) {
    const { lastInsertRowid } = db
      .prepare(
        'INSERT INTO productions (owner_id, title, format, status, location, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(
        owner,
        `Bulk Production ${i}`,
        i % 2 ? 'short' : 'feature',
        i % 3 ? 'development' : 'shooting',
        'Hobart',
        at,
      );
    // Two calls per production, on three shared closing dates.
    for (let j = 0; j < 2; j++) {
      db.prepare(
        'INSERT INTO casting_calls (production_id, role_name, description, closes_on, created_at) VALUES (?, ?, ?, ?, ?)',
      ).run(
        lastInsertRowid,
        `Bulk role ${i}-${j}`,
        'A test role.',
        ['2027-01-05', '2027-01-06', '2027-02-15'][(i + j) % 3],
        at,
      );
    }
  }
}

const everyOnce = (rows: Any[], key: (r: Any) => unknown) =>
  assert.equal(new Set(rows.map(key)).size, rows.length, 'a row came back twice');

describe('cursor paging', () => {
  it('walks every person exactly once in (name, id) order, ties included', () => {
    const app = makeApp({ seeded: true });
    bulk(app);
    const expected = (app.ctx.db.prepare('SELECT id FROM users ORDER BY name, id').all() as Any[]).map((r) => r.id);
    for (const limit of [1, 4, 7, 50]) {
      const rows = walk(app, '/api/profiles', 'profiles', limit);
      everyOnce(rows, (r) => r.id);
      assert.deepEqual(
        rows.map((r) => r.id),
        expected,
        `limit ${limit}`,
      );
    }
    // Filters still apply across pages.
    const crew = walk(app, '/api/profiles?kind=crew&q=example', 'profiles', 3);
    assert.equal(crew.length, 11);
    assert.ok(crew.every((r) => r.kind === 'crew'));
  });

  it('walks every production exactly once, newest first, with filters', () => {
    const app = makeApp({ seeded: true });
    bulk(app);
    const rows = walk(app, '/api/productions', 'productions', 5);
    assert.equal(rows.length, 24);
    everyOnce(rows, (r) => r.id);
    assert.deepEqual(
      rows.map((r) => r.id),
      [...rows.map((r) => r.id)].sort((a, b) => b - a),
    );
    assert.equal(rows[rows.length - 1].owner.handle, 'mara-quill');
    const shooting = walk(app, '/api/productions?status=shooting', 'productions', 2);
    assert.ok(shooting.length > 2);
    assert.ok(shooting.every((r) => r.status === 'shooting'));
  });

  it('walks every casting call exactly once in (closes_on, id) order, ties included', () => {
    const app = makeApp({ seeded: true });
    bulk(app);
    const expected = (app.ctx.db.prepare('SELECT id FROM casting_calls ORDER BY closes_on, id').all() as Any[]).map(
      (r) => r.id,
    );
    for (const limit of [1, 6, 20]) {
      const rows = walk(app, '/api/casting', 'castingCalls', limit);
      everyOnce(rows, (r) => r.id);
      assert.deepEqual(
        rows.map((r) => r.id),
        expected,
        `limit ${limit}`,
      );
    }
    const feb = walk(app, '/api/casting?location=hobart&format=feature&closingWithin=50', 'castingCalls', 2);
    assert.ok(feb.length > 2);
    assert.ok(feb.every((c) => c.production.format === 'feature' && c.closesOn <= '2027-01-20'));
  });

  it('defaults to 20 rows and caps the limit at 50', () => {
    const app = makeApp({ seeded: true });
    bulk(app);
    assert.equal((app.dispatch('GET', '/api/profiles').body as Any).profiles.length, 20);
    const big = app.dispatch('GET', '/api/casting?limit=500').body as Any;
    assert.equal(big.castingCalls.length, 45);
    assert.equal(big.next, null);
  });

  it('rejects a malformed cursor with 400', () => {
    const app = makeApp({ seeded: true });
    const wrongShape = Buffer.from(JSON.stringify([5])).toString('base64url');
    const wrongType = Buffer.from(JSON.stringify(['5'])).toString('base64url');
    for (const [path, cursor] of [
      ['/api/profiles', 'not-a-cursor'],
      ['/api/profiles', wrongShape],
      ['/api/productions', wrongType],
      ['/api/productions', '!!!'],
      ['/api/casting', wrongShape],
    ]) {
      const res = app.dispatch('GET', `${path}?cursor=${encodeURIComponent(cursor)}`);
      assert.equal(res.status, 400, `${path} ${cursor}`);
      assert.match((res.body as Any).message, /cursor/);
    }
  });
});
