// Loads seed/demo.json (made-up people and productions) into an empty database.
// CLI: `npm run seed` resets ../.data/filmhub.db and fills it.
import { readFileSync, rmSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './auth.ts';
import { openDb, tx, type Db } from './db.ts';

const here = dirname(fileURLToPath(import.meta.url));
export const DEMO_PATH = resolve(here, '../seed/demo.json');

interface Demo {
  password: string;
  people: {
    handle: string;
    name: string;
    kind: string;
    headline: string;
    location: string;
    bio: string;
    roles: string[];
    reels: { title: string; url: string }[];
  }[];
  productions: {
    key: string;
    owner: string;
    title: string;
    logline: string;
    format: string;
    status: string;
    location: string;
    crew: [string, string][];
  }[];
  credits: [string, string, string, number, string | null][];
  castingCalls: { production: string; roleName: string; description: string; closesOn: string }[];
  applications: [string, number, string, string][];
  follows: [string, string][];
  posts: [string, string][];
  messages: [string, string, string][];
}

export const loadDemo = (): Demo => JSON.parse(readFileSync(DEMO_PATH, 'utf8')) as Demo;

/** Seed timestamps start here and tick 17 minutes per row, so the data reads like a real week. */
export const SEED_START = Date.parse('2026-11-23T09:00:00.000Z');

export function seed(db: Db, demo: Demo = loadDemo()) {
  let tick = 0;
  const at = () => new Date(SEED_START + tick++ * 17 * 60_000).toISOString();
  const hash = hashPassword(demo.password);
  const userId = new Map<string, number>();
  const prodId = new Map<string, number>();
  const callIds: number[] = [];
  const run = (sql: string, ...args: (string | number | null)[]) =>
    Number(db.prepare(sql).run(...args).lastInsertRowid);
  const id = (map: Map<string, number>, key: string) => {
    const v = map.get(key);
    if (v === undefined) throw new Error(`seed: unknown reference ${key}`);
    return v;
  };

  tx(db, () => {
    for (const p of demo.people) {
      const uid = run(
        `INSERT INTO users (email, password_hash, handle, name, kind, headline, bio, location, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        `${p.handle}@filmhub.test`,
        hash,
        p.handle,
        p.name,
        p.kind,
        p.headline,
        p.bio,
        p.location,
        at(),
      );
      userId.set(p.handle, uid);
      for (const role of p.roles) run('INSERT INTO user_roles (user_id, role) VALUES (?, ?)', uid, role);
      for (const reel of p.reels)
        run('INSERT INTO reels (user_id, title, url) VALUES (?, ?, ?)', uid, reel.title, reel.url);
    }
    for (const pr of demo.productions) {
      const pid = run(
        `INSERT INTO productions (owner_id, title, logline, format, status, location, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        id(userId, pr.owner),
        pr.title,
        pr.logline,
        pr.format,
        pr.status,
        pr.location,
        at(),
      );
      prodId.set(pr.key, pid);
      for (const [h, role] of pr.crew) {
        run('INSERT INTO crew_members (production_id, user_id, role) VALUES (?, ?, ?)', pid, id(userId, h), role);
      }
    }
    for (const [h, title, role, year, prod] of demo.credits) {
      run(
        'INSERT INTO credits (user_id, title, role, year, production_id) VALUES (?, ?, ?, ?, ?)',
        id(userId, h),
        title,
        role,
        year,
        prod ? id(prodId, prod) : null,
      );
    }
    for (const c of demo.castingCalls) {
      callIds.push(
        run(
          'INSERT INTO casting_calls (production_id, role_name, description, closes_on, created_at) VALUES (?, ?, ?, ?, ?)',
          id(prodId, c.production),
          c.roleName,
          c.description,
          c.closesOn,
          at(),
        ),
      );
    }
    for (const [h, callIdx, note, reel] of demo.applications) {
      run(
        'INSERT INTO applications (casting_call_id, user_id, note, reel_url, created_at) VALUES (?, ?, ?, ?, ?)',
        callIds[callIdx],
        id(userId, h),
        note,
        reel,
        at(),
      );
    }
    for (const [a, b] of demo.follows) {
      run(
        'INSERT INTO follows (follower_id, followee_id, created_at) VALUES (?, ?, ?)',
        id(userId, a),
        id(userId, b),
        at(),
      );
    }
    for (const [h, body] of demo.posts) {
      run('INSERT INTO posts (author_id, body, created_at) VALUES (?, ?, ?)', id(userId, h), body, at());
    }
    for (const [from, to, body] of demo.messages) {
      run(
        'INSERT INTO messages (sender_id, recipient_id, body, created_at) VALUES (?, ?, ?, ?)',
        id(userId, from),
        id(userId, to),
        body,
        at(),
      );
    }
  });
  return { users: userId.size, productions: prodId.size, castingCalls: callIds.length, lastSeedTime: at() };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const path = resolve(process.env.FILMHUB_DB ?? resolve(here, '../../.data/filmhub.db'));
  mkdirSync(dirname(path), { recursive: true });
  for (const suffix of ['', '-wal', '-shm']) rmSync(path + suffix, { force: true });
  const db = openDb(path);
  const n = seed(db);
  db.close();
  console.log(`seeded ${path}: ${n.users} people, ${n.productions} productions, ${n.castingCalls} casting calls`);
  console.log('log in as any demo person, e.g. juniper-ashby@filmhub.test / filmhub-demo');
}
