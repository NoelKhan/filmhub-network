// Feed, posts and direct messages.
import { nowIso, paging, requireUserId, userByHandle, userCard, type Context, type UserRow } from '../context.ts';
import { badRequest, forbidden, notFound, type Router } from '../http.ts';
import * as v from '../validate.ts';

type PostRow = UserRow & { postId: number; body_text: string; postCreated: string };

const postView = (p: PostRow) => ({ id: p.postId, body: p.body_text, createdAt: p.postCreated, author: userCard(p) });

export function registerSocial(r: Router, ctx: Context): void {
  // Posts by me and the people I follow, newest first. Page with ?before=<last id>.
  r.get('/api/feed', (req) => {
    const me = requireUserId(ctx, req);
    const { limit, before } = paging(req);
    const rows = ctx.db
      .prepare(
        `SELECT p.id AS postId, p.body AS body_text, p.created_at AS postCreated, u.*
         FROM posts p JOIN users u ON u.id = p.author_id
         WHERE (p.author_id = ? OR p.author_id IN (SELECT followee_id FROM follows WHERE follower_id = ?)) AND p.id < ?
         ORDER BY p.id DESC LIMIT ?`,
      )
      .all(me, me, before, limit + 1) as unknown as PostRow[];
    const page = rows.slice(0, limit);
    return {
      posts: page.map(postView),
      nextBefore: rows.length > limit ? page[page.length - 1].postId : null,
    };
  });

  r.post('/api/posts', (req) => {
    const me = requireUserId(ctx, req);
    const body = v.str(req.body, 'body', { max: 1000 });
    const { lastInsertRowid } = ctx.db
      .prepare('INSERT INTO posts (author_id, body, created_at) VALUES (?, ?, ?)')
      .run(me, body, nowIso(ctx));
    const row = ctx.db
      .prepare(
        `SELECT p.id AS postId, p.body AS body_text, p.created_at AS postCreated, u.*
         FROM posts p JOIN users u ON u.id = p.author_id WHERE p.id = ?`,
      )
      .get(lastInsertRowid) as unknown as PostRow;
    return { status: 201, body: postView(row) };
  });

  r.delete('/api/posts/:id', (req) => {
    const me = requireUserId(ctx, req);
    const post = ctx.db.prepare('SELECT author_id FROM posts WHERE id = ?').get(v.idParam(req.params.id, 'Post')) as
      { author_id: number } | undefined;
    if (!post) throw notFound('Post');
    if (post.author_id !== me) throw forbidden('You can only delete your own posts');
    ctx.db.prepare('DELETE FROM posts WHERE id = ?').run(Number(req.params.id));
    return { status: 204, body: null };
  });

  // One row per person I have a thread with: the last message and how many I haven't read.
  r.get('/api/messages', (req) => {
    const me = requireUserId(ctx, req);
    const rows = ctx.db
      .prepare(
        `WITH mine AS (
           SELECT m.*, CASE WHEN m.sender_id = ? THEN m.recipient_id ELSE m.sender_id END AS other_id
           FROM messages m WHERE m.sender_id = ? OR m.recipient_id = ?
         )
         SELECT other_id, MAX(id) AS last_id,
                SUM(CASE WHEN recipient_id = ? AND read_at IS NULL THEN 1 ELSE 0 END) AS unread
         FROM mine GROUP BY other_id ORDER BY last_id DESC`,
      )
      .all(me, me, me, me) as { other_id: number; last_id: number; unread: number }[];
    return {
      conversations: rows.map((c) => {
        const other = ctx.db.prepare('SELECT * FROM users WHERE id = ?').get(c.other_id) as unknown as UserRow;
        const last = ctx.db.prepare('SELECT sender_id, body, created_at FROM messages WHERE id = ?').get(c.last_id) as {
          sender_id: number;
          body: string;
          created_at: string;
        };
        return {
          with: userCard(other),
          lastMessage: { body: last.body, createdAt: last.created_at, fromMe: last.sender_id === me },
          unread: c.unread,
        };
      }),
    };
  });

  // The thread with one person, oldest first. Reading it marks their messages to me as read.
  r.get('/api/messages/:handle', (req) => {
    const me = requireUserId(ctx, req);
    const other = userByHandle(ctx, req.params.handle);
    if (!other) throw notFound('Profile');
    ctx.db
      .prepare('UPDATE messages SET read_at = ? WHERE sender_id = ? AND recipient_id = ? AND read_at IS NULL')
      .run(nowIso(ctx), other.id, me);
    const rows = ctx.db
      .prepare(
        `SELECT id, sender_id, body, created_at, read_at FROM messages
         WHERE (sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?)
         ORDER BY id DESC LIMIT 200`,
      )
      .all(me, other.id, other.id, me) as {
      id: number;
      sender_id: number;
      body: string;
      created_at: string;
      read_at: string | null;
    }[];
    return {
      with: userCard(other),
      messages: rows.reverse().map((m) => ({
        id: m.id,
        body: m.body,
        createdAt: m.created_at,
        fromMe: m.sender_id === me,
        readAt: m.read_at,
      })),
    };
  });

  r.post('/api/messages/:handle', (req) => {
    const me = requireUserId(ctx, req);
    const other = userByHandle(ctx, req.params.handle);
    if (!other) throw notFound('Profile');
    if (other.id === me) throw badRequest('You cannot message yourself');
    const body = v.str(req.body, 'body', { max: 2000 });
    const at = nowIso(ctx);
    const { lastInsertRowid } = ctx.db
      .prepare('INSERT INTO messages (sender_id, recipient_id, body, created_at) VALUES (?, ?, ?, ?)')
      .run(me, other.id, body, at);
    return { status: 201, body: { id: Number(lastInsertRowid), body, createdAt: at, fromMe: true, readAt: null } };
  });
}
