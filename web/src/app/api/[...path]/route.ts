// Same-origin proxy to the backend. A route handler (not a next.config rewrite) so API_URL is
// read at runtime: one build works against any backend (dev on :4000, e2e on :4100).
import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

const backend = () => process.env.API_URL ?? 'http://127.0.0.1:4000';

async function proxy(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const url = `${backend()}/api/${path.map(encodeURIComponent).join('/')}${req.nextUrl.search}`;
  const headers: Record<string, string> = {};
  for (const h of ['authorization', 'content-type']) {
    const v = req.headers.get(h);
    if (v) headers[h] = v;
  }
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  try {
    const res = await fetch(url, {
      method: req.method,
      headers,
      body: hasBody ? await req.text() : undefined,
      cache: 'no-store',
    });
    return new Response(res.status === 204 ? null : await res.text(), {
      status: res.status,
      headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
    });
  } catch {
    return Response.json(
      { error: 'backend_unreachable', message: `The API at ${backend()} is not answering. Is it running?` },
      { status: 502 },
    );
  }
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as DELETE };
