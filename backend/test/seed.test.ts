import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { openDb } from '../src/db.ts';
import { loadDemo, seed } from '../src/seed.ts';

describe('demo seed', () => {
  it('loads every row of seed/demo.json', () => {
    const db = openDb(':memory:');
    const demo = loadDemo();
    const n = seed(db, demo);
    assert.equal(n.users, demo.people.length);
    const count = (t: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as { n: number }).n;
    assert.equal(count('posts'), demo.posts.length);
    assert.equal(count('messages'), demo.messages.length);
    assert.equal(count('applications'), demo.applications.length);
  });

  it('only uses reserved demo domains, so nothing points at a real person', () => {
    const demo = loadDemo();
    for (const p of demo.people) for (const r of p.reels) assert.match(r.url, /^https:\/\/example\.com\//);
    for (const [, , , reel] of demo.applications) if (reel) assert.match(reel, /^https:\/\/example\.com\//);
  });
});
