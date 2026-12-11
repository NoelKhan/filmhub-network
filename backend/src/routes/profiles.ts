import {
  currentUserId,
  nowIso,
  pageLimit,
  pageOf,
  readCursor,
  requireUserId,
  userByHandle,
  userById,
  userCard,
  type Context,
  type UserRow,
} from '../context.ts';
import { tx } from '../db.ts';
import { badRequest, conflict, notFound, type Router } from '../http.ts';
import * as v from '../validate.ts';

export function profileOf(ctx: Context, u: UserRow, viewerId: number | null) {
  const q = (sql: string, ...args: (number | string)[]) => ctx.db.prepare(sql).all(...args);
  const count = (sql: string, id: number) => (ctx.db.prepare(sql).get(id) as { n: number }).n;
  return {
    ...userCard(u),
    bio: u.bio,
    joinedAt: u.created_at,
    roles: (q('SELECT role FROM user_roles WHERE user_id = ? ORDER BY role', u.id) as { role: string }[]).map(
      (r) => r.role,
    ),
    reels: q('SELECT id, title, url FROM reels WHERE user_id = ? ORDER BY id', u.id),
    credits: q(
      `SELECT id, title, role, year, production_id AS productionId FROM credits
       WHERE user_id = ? ORDER BY year DESC, id DESC`,
      u.id,
    ),
    followers: count('SELECT COUNT(*) AS n FROM follows WHERE followee_id = ?', u.id),
    following: count('SELECT COUNT(*) AS n FROM follows WHERE follower_id = ?', u.id),
    isFollowing:
      viewerId !== null && viewerId !== u.id
        ? !!ctx.db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND followee_id = ?').get(viewerId, u.id)
        : false,
  };
}

function mustFind(ctx: Context, handle: string): UserRow {
  const u = userByHandle(ctx, handle);
  if (!u) throw notFound('Profile');
  return u;
}

export function registerProfiles(r: Router, ctx: Context): void {
  // Directory with optional search (?q= name/headline/role) and filters (?kind=cast|crew, ?role=Gaffer),
  // by name. Pages with ?limit= and ?cursor=.
  r.get('/api/profiles', (req) => {
    const q = (req.query.get('q') ?? '').trim();
    const kind = req.query.get('kind');
    const role = (req.query.get('role') ?? '').trim();
    const where: string[] = [];
    const args: (string | number)[] = [];
    if (q) {
      where.push(
        '(u.name LIKE ? OR u.headline LIKE ? OR u.handle LIKE ? OR EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role LIKE ?))',
      );
      args.push(...Array(4).fill(`%${q}%`));
    }
    if (kind === 'cast' || kind === 'crew') {
      where.push('u.kind = ?');
      args.push(kind);
    }
    if (role) {
      where.push('EXISTS (SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role = ? COLLATE NOCASE)');
      args.push(role);
    }
    const cursor = readCursor(req, ['s', 'n']);
    if (cursor) {
      where.push('(u.name > ? OR (u.name = ? AND u.id > ?))');
      args.push(cursor[0], cursor[0], cursor[1]);
    }
    const limit = pageLimit(req);
    const rows = ctx.db
      .prepare(
        `SELECT u.*, (SELECT json_group_array(role) FROM (SELECT role FROM user_roles WHERE user_id = u.id ORDER BY role)) AS roles_json
         FROM users u ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY u.name, u.id LIMIT ?`,
      )
      .all(...args, limit + 1) as unknown as (UserRow & { roles_json: string })[];
    const { page, next } = pageOf(rows, limit, (u) => [u.name, u.id]);
    return {
      profiles: page.map((u) => ({ ...userCard(u), roles: JSON.parse(u.roles_json) as string[] })),
      next,
    };
  });

  r.get('/api/profiles/:handle', (req) => profileOf(ctx, mustFind(ctx, req.params.handle), currentUserId(ctx, req)));

  r.patch('/api/profiles/me', (req) => {
    const id = requireUserId(ctx, req);
    const b = req.body;
    const fields: [string, string][] = [];
    if (b.name !== undefined) fields.push(['name', v.str(b, 'name', { max: 80 })]);
    for (const [f, max] of [
      ['headline', 120],
      ['bio', 2000],
      ['location', 80],
    ] as const) {
      if (b[f] !== undefined) fields.push([f, v.str(b, f, { max, optional: true })]);
    }
    const roles = v.stringList(b, 'roles', 12, 40);
    const reels = b.reels;
    if (reels !== undefined && !Array.isArray(reels)) throw badRequest('reels must be a list of {title, url}');
    const cleanReels = (reels as unknown[] | undefined)?.map((x, i) => {
      if (!x || typeof x !== 'object') throw badRequest(`reels[${i}] must be {title, url}`);
      const o = x as Record<string, unknown>;
      return {
        title: v.str(o, 'title', { max: 80 }),
        url: v.httpUrl(v.str(o, 'url', { max: 500 }), `reels[${i}].url`),
      };
    });
    if (cleanReels && cleanReels.length > 6) throw badRequest('reels can hold at most 6 links');
    tx(ctx.db, () => {
      for (const [f, val] of fields) ctx.db.prepare(`UPDATE users SET ${f} = ? WHERE id = ?`).run(val, id);
      if (roles) {
        ctx.db.prepare('DELETE FROM user_roles WHERE user_id = ?').run(id);
        for (const role of roles) ctx.db.prepare('INSERT INTO user_roles (user_id, role) VALUES (?, ?)').run(id, role);
      }
      if (cleanReels) {
        ctx.db.prepare('DELETE FROM reels WHERE user_id = ?').run(id);
        for (const reel of cleanReels) {
          ctx.db.prepare('INSERT INTO reels (user_id, title, url) VALUES (?, ?, ?)').run(id, reel.title, reel.url);
        }
      }
    });
    return profileOf(ctx, userById(ctx, id), id);
  });

  r.post('/api/profiles/me/credits', (req) => {
    const id = requireUserId(ctx, req);
    const title = v.str(req.body, 'title', { max: 120 });
    const role = v.str(req.body, 'role', { max: 60 });
    const year = v.int(req.body, 'year', 1900, ctx.now().getUTCFullYear() + 3);
    let productionId: number | null = null;
    if (req.body.productionId !== undefined && req.body.productionId !== null) {
      productionId = v.int(req.body, 'productionId', 1, Number.MAX_SAFE_INTEGER);
      if (!ctx.db.prepare('SELECT 1 FROM productions WHERE id = ?').get(productionId)) throw notFound('Production');
    }
    const { lastInsertRowid } = ctx.db
      .prepare('INSERT INTO credits (user_id, title, role, year, production_id) VALUES (?, ?, ?, ?, ?)')
      .run(id, title, role, year, productionId);
    return { status: 201, body: { id: Number(lastInsertRowid), title, role, year, productionId } };
  });

  r.delete('/api/profiles/me/credits/:id', (req) => {
    const id = requireUserId(ctx, req);
    const res = ctx.db
      .prepare('DELETE FROM credits WHERE id = ? AND user_id = ?')
      .run(v.idParam(req.params.id, 'Credit'), id);
    if (res.changes === 0) throw notFound('Credit');
    return { status: 204, body: null };
  });

  r.post('/api/profiles/:handle/follow', (req) => {
    const me = requireUserId(ctx, req);
    const target = mustFind(ctx, req.params.handle);
    if (target.id === me) throw conflict('You cannot follow yourself');
    ctx.db
      .prepare('INSERT OR IGNORE INTO follows (follower_id, followee_id, created_at) VALUES (?, ?, ?)')
      .run(me, target.id, nowIso(ctx));
    return profileOf(ctx, target, me);
  });

  r.delete('/api/profiles/:handle/follow', (req) => {
    const me = requireUserId(ctx, req);
    const target = mustFind(ctx, req.params.handle);
    ctx.db.prepare('DELETE FROM follows WHERE follower_id = ? AND followee_id = ?').run(me, target.id);
    return profileOf(ctx, target, me);
  });

  r.get('/api/profiles/:handle/posts', (req) => {
    const u = mustFind(ctx, req.params.handle);
    const posts = ctx.db
      .prepare('SELECT id, body, created_at AS createdAt FROM posts WHERE author_id = ? ORDER BY id DESC LIMIT 50')
      .all(u.id);
    return { posts: posts.map((p) => ({ ...p, author: userCard(u) })) };
  });
}
