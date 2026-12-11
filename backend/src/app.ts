// Wires the routes together. `dispatch` runs a request in-process (tests, examples);
// `listener` adapts it to node:http for the real server.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Context } from './context.ts';
import { HttpError, isReply, readJson, Router, send, type Json } from './http.ts';
import { registerAuth } from './routes/auth.ts';
import { registerCasting } from './routes/casting.ts';
import { registerProductions } from './routes/productions.ts';
import { registerProfiles } from './routes/profiles.ts';
import { registerSocial } from './routes/social.ts';

export interface Result {
  status: number;
  body: unknown;
}

export interface App {
  ctx: Context;
  dispatch(method: string, url: string, opts?: { body?: Json; token?: string }): Result;
  listener(req: IncomingMessage, res: ServerResponse): Promise<void>;
}

export function createApp(ctx: Context): App {
  const router = new Router();
  router.get('/api/health', () => ({ ok: true }));
  registerAuth(router, ctx);
  registerProfiles(router, ctx);
  registerProductions(router, ctx);
  registerCasting(router, ctx);
  registerSocial(router, ctx);

  function run(method: string, url: string, headers: IncomingMessage['headers'], body: Json): Result {
    const u = new URL(url, 'http://local');
    try {
      const { handler, params } = router.match(method, u.pathname);
      const out = handler({ method, path: u.pathname, params, query: u.searchParams, body, headers });
      return isReply(out) ? { status: out.status ?? 200, body: out.body } : { status: 200, body: out };
    } catch (err) {
      if (err instanceof HttpError) {
        return { status: err.status, body: { error: err.code, message: err.message, ...err.extra } };
      }
      console.error(err);
      return { status: 500, body: { error: 'internal', message: 'Something went wrong' } };
    }
  }

  return {
    ctx,
    dispatch(method, url, opts = {}) {
      const headers = opts.token ? { authorization: `Bearer ${opts.token}` } : {};
      // Round-trip through JSON so tests see exactly what a client would.
      const res = run(method, url, headers, opts.body ?? {});
      return { status: res.status, body: res.status === 204 ? null : JSON.parse(JSON.stringify(res.body)) };
    },
    async listener(req, res) {
      let body: Json = {};
      try {
        if (req.method !== 'GET' && req.method !== 'HEAD') body = await readJson(req);
      } catch (err) {
        const e = err instanceof HttpError ? err : new HttpError(400, 'bad_request', 'Could not read body');
        send(res, e.status, { error: e.code, message: e.message });
        return;
      }
      const result = run(req.method ?? 'GET', req.url ?? '/', req.headers, body);
      send(res, result.status, result.body);
    },
  };
}
