import {
  currentUserId,
  nowIso,
  pageLimit,
  pageOf,
  readCursor,
  requireUserId,
  userCard,
  type Context,
  type UserRow,
} from '../context.ts';
import { conflict, forbidden, notFound, type Router } from '../http.ts';
import * as v from '../validate.ts';
import { FORMATS, getProduction } from './productions.ts';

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
const isOpen = (ctx: Context, c: CallRow) => c.status === 'open' && c.closes_on >= today(ctx);
const today = (ctx: Context) => nowIso(ctx).slice(0, 10);

/** A call joined with its production, its application count and the viewer's own state, in one query. */
interface CallListRow extends CallRow {
  p_title: string;
  p_format: string;
  p_status: string;
  p_location: string;
  p_owner: number;
  app_count: number;
  my_app_id: number | null;
  my_app_status: string | null;
  is_saved: number;
}

const CALL_SELECT = `
  SELECT c.*, p.title AS p_title, p.format AS p_format, p.status AS p_status, p.location AS p_location,
    p.owner_id AS p_owner,
    (SELECT COUNT(*) FROM applications a WHERE a.casting_call_id = c.id) AS app_count,
    mine.id AS my_app_id, mine.status AS my_app_status,
    EXISTS (SELECT 1 FROM saved_calls s WHERE s.casting_call_id = c.id AND s.user_id = :viewer) AS is_saved
  FROM casting_calls c
  JOIN productions p ON p.id = c.production_id
  LEFT JOIN applications mine ON mine.casting_call_id = c.id AND mine.user_id = :viewer`;

function callView(ctx: Context, c: CallListRow, viewerId: number | null) {
  return {
    id: c.id,
    roleName: c.role_name,
    description: c.description,
    closesOn: c.closes_on,
    open: isOpen(ctx, c),
    createdAt: c.created_at,
    production: {
      id: c.production_id,
      title: c.p_title,
      format: c.p_format,
      status: c.p_status,
      location: c.p_location,
    },
    isOwner: viewerId === c.p_owner,
    applicationCount: c.app_count,
    myApplication: c.my_app_id === null ? null : { id: c.my_app_id, status: c.my_app_status },
    saved: c.is_saved === 1,
  };
}

/** One call as the viewer sees it. */
function viewCall(ctx: Context, id: number, viewerId: number | null) {
  const row = ctx.db.prepare(`${CALL_SELECT} WHERE c.id = :id`).get({ viewer: viewerId ?? 0, id }) as
    CallListRow | undefined;
  if (!row) throw notFound('Casting call');
  return callView(ctx, row, viewerId);
}

/** Today plus n days, as YYYY-MM-DD. */
function daysFrom(ctx: Context, n: number): string {
  const d = new Date(`${today(ctx)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const likeEscape = (s: string) => s.replace(/[\\%_]/g, (ch) => `\\${ch}`);

export function registerCasting(r: Router, ctx: Context): void {
  // Open calls, soonest closing first. ?all=1 includes closed ones. Filters (AND):
  // ?location= (case-insensitive, part of the production's location), ?format=, ?closingWithin=1..90 days,
  // ?saved=1 (my saved calls; needs a token). Pages with ?limit= and ?cursor=.
  r.get('/api/casting', (req) => {
    const viewer = currentUserId(ctx, req);
    const q = req.query;
    const where: string[] = [];
    const args: Record<string, string | number> = { viewer: viewer ?? 0 };
    if (q.get('all') !== '1') {
      where.push("c.status = 'open' AND c.closes_on >= :today");
      args.today = today(ctx);
    }
    const location = (q.get('location') ?? '').trim();
    if (location) {
      where.push("p.location LIKE :location ESCAPE '\\'");
      args.location = `%${likeEscape(location)}%`;
    }
    const format = q.get('format');
    if (format !== null && format !== '') {
      where.push('p.format = :format');
      args.format = v.oneOf({ format }, 'format', FORMATS);
    }
    const within = q.get('closingWithin');
    if (within !== null && within !== '') {
      where.push('c.closes_on <= :until');
      args.until = daysFrom(ctx, v.int({ closingWithin: Number(within) }, 'closingWithin', 1, 90));
    }
    if (q.get('saved') === '1') {
      requireUserId(ctx, req);
      where.push('is_saved = 1');
    }
    const cursor = readCursor(req, ['s', 'n']);
    if (cursor) {
      where.push('(c.closes_on > :afterDate OR (c.closes_on = :afterDate AND c.id > :afterId))');
      args.afterDate = cursor[0];
      args.afterId = cursor[1];
    }
    const limit = pageLimit(req);
    args.take = limit + 1;
    const rows = ctx.db
      .prepare(
        `${CALL_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY c.closes_on, c.id LIMIT :take`,
      )
      .all(args) as unknown as CallListRow[];
    const { page, next } = pageOf(rows, limit, (c) => [c.closes_on, c.id]);
    return { castingCalls: page.map((c) => callView(ctx, c, viewer)), next };
  });

  // Saved calls: idempotent both ways; reply with the call as I now see it.
  r.post('/api/casting/:id/save', (req) => {
    const me = requireUserId(ctx, req);
    const c = getCall(ctx, v.idParam(req.params.id, 'Casting call'));
    ctx.db
      .prepare('INSERT OR IGNORE INTO saved_calls (user_id, casting_call_id, created_at) VALUES (?, ?, ?)')
      .run(me, c.id, nowIso(ctx));
    return viewCall(ctx, c.id, me);
  });

  r.delete('/api/casting/:id/save', (req) => {
    const me = requireUserId(ctx, req);
    const c = getCall(ctx, v.idParam(req.params.id, 'Casting call'));
    ctx.db.prepare('DELETE FROM saved_calls WHERE user_id = ? AND casting_call_id = ?').run(me, c.id);
    return viewCall(ctx, c.id, me);
  });

  r.get('/api/casting/:id', (req) => viewCall(ctx, v.idParam(req.params.id, 'Casting call'), currentUserId(ctx, req)));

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
    return { status: 201, body: viewCall(ctx, Number(lastInsertRowid), me) };
  });

  r.post('/api/casting/:id/close', (req) => {
    const me = requireUserId(ctx, req);
    const c = getCall(ctx, v.idParam(req.params.id, 'Casting call'));
    if (getProduction(ctx, c.production_id).owner_id !== me) throw forbidden('Only the production owner can close it');
    ctx.db.prepare("UPDATE casting_calls SET status = 'closed' WHERE id = ?").run(c.id);
    return viewCall(ctx, c.id, me);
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
