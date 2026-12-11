import {
  nowIso,
  pageLimit,
  pageOf,
  readCursor,
  requireUserId,
  userByHandle,
  userCard,
  type Context,
  type UserRow,
} from '../context.ts';
import { tx } from '../db.ts';
import { forbidden, notFound, type Router } from '../http.ts';
import * as v from '../validate.ts';

export const FORMATS = ['feature', 'short', 'series', 'commercial', 'music-video', 'theatre'] as const;
export const STATUSES = ['development', 'pre-production', 'shooting', 'post', 'released'] as const;

interface ProductionRow {
  id: number;
  owner_id: number;
  title: string;
  logline: string;
  format: string;
  status: string;
  location: string;
  created_at: string;
}

const productionCard = (p: ProductionRow, owner: Parameters<typeof userCard>[0]) => {
  return {
    id: p.id,
    title: p.title,
    logline: p.logline,
    format: p.format,
    status: p.status,
    location: p.location,
    createdAt: p.created_at,
    owner: userCard(owner),
  };
};

interface OwnerCols {
  o_handle: string;
  o_name: string;
  o_kind: 'cast' | 'crew';
  o_headline: string;
  o_location: string;
}

export function getProduction(ctx: Context, id: number): ProductionRow {
  const p = ctx.db.prepare('SELECT * FROM productions WHERE id = ?').get(id) as ProductionRow | undefined;
  if (!p) throw notFound('Production');
  return p;
}

function productionDetail(ctx: Context, p: ProductionRow) {
  const crew = ctx.db
    .prepare(
      `SELECT c.id AS memberId, c.role, u.* FROM crew_members c JOIN users u ON u.id = c.user_id
       WHERE c.production_id = ? ORDER BY c.id`,
    )
    .all(p.id) as unknown as (UserRow & { memberId: number; role: string })[];
  const calls = ctx.db
    .prepare(
      `SELECT id, role_name AS roleName, closes_on AS closesOn, status FROM casting_calls
       WHERE production_id = ? ORDER BY id`,
    )
    .all(p.id);
  return {
    ...productionCard(p, ctx.db.prepare('SELECT * FROM users WHERE id = ?').get(p.owner_id) as unknown as UserRow),
    crew: crew.map((c) => ({ memberId: c.memberId, role: c.role, person: userCard(c) })),
    castingCalls: calls,
  };
}

function requireOwner(ctx: Context, p: ProductionRow, userId: number) {
  if (p.owner_id !== userId) throw forbidden('Only the production owner can do that');
}

export function registerProductions(r: Router, ctx: Context): void {
  // Newest first, optionally ?status=. Pages with ?limit= and ?cursor=.
  r.get('/api/productions', (req) => {
    const where: string[] = [];
    const args: (string | number)[] = [];
    const status = req.query.get('status');
    if (status) {
      where.push('p.status = ?');
      args.push(status);
    }
    const cursor = readCursor(req, ['n']);
    if (cursor) {
      where.push('p.id < ?');
      args.push(cursor[0]);
    }
    const limit = pageLimit(req);
    // The owner's card columns come back prefixed so they don't clash with the production's.
    const rows = ctx.db
      .prepare(
        `SELECT p.*, u.handle AS o_handle, u.name AS o_name, u.kind AS o_kind, u.headline AS o_headline,
           u.location AS o_location
         FROM productions p JOIN users u ON u.id = p.owner_id
         ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.id DESC LIMIT ?`,
      )
      .all(...args, limit + 1) as unknown as (ProductionRow & OwnerCols)[];
    const { page, next } = pageOf(rows, limit, (p) => [p.id]);
    const owner = (p: OwnerCols & ProductionRow) => ({
      id: p.owner_id,
      handle: p.o_handle,
      name: p.o_name,
      kind: p.o_kind,
      headline: p.o_headline,
      location: p.o_location,
    });
    return { productions: page.map((p) => productionCard(p, owner(p))), next };
  });

  r.get('/api/productions/:id', (req) =>
    productionDetail(ctx, getProduction(ctx, v.idParam(req.params.id, 'Production'))),
  );

  r.post('/api/productions', (req) => {
    const me = requireUserId(ctx, req);
    const title = v.str(req.body, 'title', { max: 120 });
    const logline = v.str(req.body, 'logline', { max: 300, optional: true });
    const format = v.oneOf(req.body, 'format', FORMATS);
    const status = v.oneOf(req.body, 'status', STATUSES, 'development');
    const location = v.str(req.body, 'location', { max: 80, optional: true });
    const ownerRole = v.str(req.body, 'ownerRole', { max: 60, optional: true }) || 'Producer';
    const id = tx(ctx.db, () => {
      const { lastInsertRowid } = ctx.db
        .prepare(
          'INSERT INTO productions (owner_id, title, logline, format, status, location, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        )
        .run(me, title, logline, format, status, location, nowIso(ctx));
      ctx.db
        .prepare('INSERT INTO crew_members (production_id, user_id, role) VALUES (?, ?, ?)')
        .run(lastInsertRowid, me, ownerRole);
      return Number(lastInsertRowid);
    });
    return { status: 201, body: productionDetail(ctx, getProduction(ctx, id)) };
  });

  r.patch('/api/productions/:id', (req) => {
    const me = requireUserId(ctx, req);
    const p = getProduction(ctx, v.idParam(req.params.id, 'Production'));
    requireOwner(ctx, p, me);
    if (req.body.status !== undefined) {
      ctx.db.prepare('UPDATE productions SET status = ? WHERE id = ?').run(v.oneOf(req.body, 'status', STATUSES), p.id);
    }
    if (req.body.logline !== undefined) {
      ctx.db
        .prepare('UPDATE productions SET logline = ? WHERE id = ?')
        .run(v.str(req.body, 'logline', { max: 300, optional: true }), p.id);
    }
    return productionDetail(ctx, getProduction(ctx, p.id));
  });

  r.post('/api/productions/:id/crew', (req) => {
    const me = requireUserId(ctx, req);
    const p = getProduction(ctx, v.idParam(req.params.id, 'Production'));
    requireOwner(ctx, p, me);
    const person = userByHandle(ctx, v.str(req.body, 'handle', { max: 30 }));
    if (!person) throw notFound('Profile');
    const role = v.str(req.body, 'role', { max: 60 });
    ctx.db
      .prepare('INSERT OR IGNORE INTO crew_members (production_id, user_id, role) VALUES (?, ?, ?)')
      .run(p.id, person.id, role);
    return { status: 201, body: productionDetail(ctx, p) };
  });

  r.delete('/api/productions/:id/crew/:memberId', (req) => {
    const me = requireUserId(ctx, req);
    const p = getProduction(ctx, v.idParam(req.params.id, 'Production'));
    requireOwner(ctx, p, me);
    const res = ctx.db
      .prepare('DELETE FROM crew_members WHERE id = ? AND production_id = ?')
      .run(v.idParam(req.params.memberId, 'Crew member'), p.id);
    if (res.changes === 0) throw notFound('Crew member');
    return productionDetail(ctx, p);
  });
}
