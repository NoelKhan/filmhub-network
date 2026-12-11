import { nowIso, requireUserId, userCard, currentUserId, type Context, type UserRow } from '../context.ts';
import { conflict, forbidden, notFound, type Router } from '../http.ts';
import * as v from '../validate.ts';
import { getProduction } from './productions.ts';

interface CallRow {
  id: number;
  production_id: number;
  role_name: string;
  description: string;
  closes_on: string;
  status: 'open' | 'closed';
  created_at: string;
}

const APP_STATUSES = ['submitted', 'shortlisted', 'declined'] as const;

function getCall(ctx: Context, id: number): CallRow {
  const c = ctx.db.prepare('SELECT * FROM casting_calls WHERE id = ?').get(id) as CallRow | undefined;
  if (!c) throw notFound('Casting call');
  return c;
}

/** A call is open when its status is open and its closing date has not passed. */
const isOpen = (ctx: Context, c: CallRow) => c.status === 'open' && c.closes_on >= nowIso(ctx).slice(0, 10);

function callView(ctx: Context, c: CallRow, viewerId: number | null) {
  const p = getProduction(ctx, c.production_id);
  const applied = viewerId
    ? (ctx.db
        .prepare('SELECT id, status FROM applications WHERE casting_call_id = ? AND user_id = ?')
        .get(c.id, viewerId) as { id: number; status: string } | undefined)
    : undefined;
  const count = ctx.db.prepare('SELECT COUNT(*) AS n FROM applications WHERE casting_call_id = ?').get(c.id) as {
    n: number;
  };
  return {
    id: c.id,
    roleName: c.role_name,
    description: c.description,
    closesOn: c.closes_on,
    open: isOpen(ctx, c),
    createdAt: c.created_at,
    production: { id: p.id, title: p.title, format: p.format, status: p.status, location: p.location },
    isOwner: viewerId === p.owner_id,
    applicationCount: count.n,
    myApplication: applied ?? null,
  };
}

export function registerCasting(r: Router, ctx: Context): void {
  // Open calls by default; ?all=1 includes closed ones.
  r.get('/api/casting', (req) => {
    const viewer = currentUserId(ctx, req);
    const rows = ctx.db.prepare('SELECT * FROM casting_calls ORDER BY closes_on, id').all() as unknown as CallRow[];
    const all = req.query.get('all') === '1';
    return { castingCalls: rows.filter((c) => all || isOpen(ctx, c)).map((c) => callView(ctx, c, viewer)) };
  });

  r.get('/api/casting/:id', (req) =>
    callView(ctx, getCall(ctx, v.idParam(req.params.id, 'Casting call')), currentUserId(ctx, req)),
  );

  r.post('/api/casting', (req) => {
    const me = requireUserId(ctx, req);
    const p = getProduction(ctx, v.int(req.body, 'productionId', 1, Number.MAX_SAFE_INTEGER));
    if (p.owner_id !== me) throw forbidden('Only the production owner can post casting calls');
    const roleName = v.str(req.body, 'roleName', { max: 80 });
    const description = v.str(req.body, 'description', { max: 2000 });
    const closesOn = v.isoDate(v.str(req.body, 'closesOn', { max: 10 }), 'closesOn');
    const { lastInsertRowid } = ctx.db
      .prepare(
        'INSERT INTO casting_calls (production_id, role_name, description, closes_on, created_at) VALUES (?, ?, ?, ?, ?)',
      )
      .run(p.id, roleName, description, closesOn, nowIso(ctx));
    return { status: 201, body: callView(ctx, getCall(ctx, Number(lastInsertRowid)), me) };
  });

  r.post('/api/casting/:id/close', (req) => {
    const me = requireUserId(ctx, req);
    const c = getCall(ctx, v.idParam(req.params.id, 'Casting call'));
    if (getProduction(ctx, c.production_id).owner_id !== me) throw forbidden('Only the production owner can close it');
    ctx.db.prepare("UPDATE casting_calls SET status = 'closed' WHERE id = ?").run(c.id);
    return callView(ctx, getCall(ctx, c.id), me);
  });

  r.post('/api/casting/:id/applications', (req) => {
    const me = requireUserId(ctx, req);
    const c = getCall(ctx, v.idParam(req.params.id, 'Casting call'));
    if (!isOpen(ctx, c)) throw conflict('This casting call is closed');
    if (getProduction(ctx, c.production_id).owner_id === me) throw conflict('You cannot apply to your own call');
    const note = v.str(req.body, 'note', { max: 1000 });
    const rawReel = v.str(req.body, 'reelUrl', { max: 500, optional: true });
    const reelUrl = rawReel ? v.httpUrl(rawReel, 'reelUrl') : '';
    const exists = ctx.db.prepare('SELECT 1 FROM applications WHERE casting_call_id = ? AND user_id = ?').get(c.id, me);
    if (exists) throw conflict('You already applied to this call');
    const { lastInsertRowid } = ctx.db
      .prepare('INSERT INTO applications (casting_call_id, user_id, note, reel_url, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(c.id, me, note, reelUrl, nowIso(ctx));
    return {
      status: 201,
      body: { id: Number(lastInsertRowid), castingCallId: c.id, note, reelUrl, status: 'submitted' },
    };
  });

  // Owner-only: who applied.
  r.get('/api/casting/:id/applications', (req) => {
    const me = requireUserId(ctx, req);
    const c = getCall(ctx, v.idParam(req.params.id, 'Casting call'));
    if (getProduction(ctx, c.production_id).owner_id !== me) {
      throw forbidden('Only the production owner can see applications');
    }
    const rows = ctx.db
      .prepare(
        `SELECT a.id AS appId, a.note, a.reel_url, a.status AS appStatus, a.created_at AS appCreated, u.*
         FROM applications a JOIN users u ON u.id = a.user_id WHERE a.casting_call_id = ? ORDER BY a.id`,
      )
      .all(c.id) as unknown as (UserRow & {
      appId: number;
      note: string;
      reel_url: string;
      appStatus: string;
      appCreated: string;
    })[];
    return {
      applications: rows.map((a) => ({
        id: a.appId,
        note: a.note,
        reelUrl: a.reel_url,
        status: a.appStatus,
        createdAt: a.appCreated,
        applicant: userCard(a),
      })),
    };
  });

  // My applications across calls.
  r.get('/api/applications', (req) => {
    const me = requireUserId(ctx, req);
    const rows = ctx.db
      .prepare(
        `SELECT a.id, a.status, a.created_at AS createdAt, c.id AS callId, c.role_name AS roleName, p.title AS productionTitle
         FROM applications a JOIN casting_calls c ON c.id = a.casting_call_id JOIN productions p ON p.id = c.production_id
         WHERE a.user_id = ? ORDER BY a.id DESC`,
      )
      .all(me);
    return { applications: rows };
  });

  r.patch('/api/applications/:id', (req) => {
    const me = requireUserId(ctx, req);
    const app = ctx.db
      .prepare(
        `SELECT a.id, p.owner_id AS ownerId FROM applications a JOIN casting_calls c ON c.id = a.casting_call_id
         JOIN productions p ON p.id = c.production_id WHERE a.id = ?`,
      )
      .get(v.idParam(req.params.id, 'Application')) as { id: number; ownerId: number } | undefined;
    if (!app) throw notFound('Application');
    if (app.ownerId !== me) throw forbidden('Only the production owner can change an application');
    const status = v.oneOf(req.body, 'status', APP_STATUSES);
    ctx.db.prepare('UPDATE applications SET status = ? WHERE id = ?').run(status, app.id);
    return { id: app.id, status };
  });
}
