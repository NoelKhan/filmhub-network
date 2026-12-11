import { describe, expect, it } from 'vitest';
import { mockFetch, sentInit } from '@/test/fixtures';
import { api, ApiError, timeAgo, tokenStore } from './api';

describe('api()', () => {
  it('sends the saved token and a JSON body', async () => {
    tokenStore.set('tok123');
    const fetch = mockFetch([200, { ok: true }]);
    await expect(api('/api/posts', { method: 'POST', body: { body: 'hi' } })).resolves.toEqual({ ok: true });
    const init = sentInit(fetch);
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({ authorization: 'Bearer tok123', 'content-type': 'application/json' });
  });

  it('sends no auth header when logged out', async () => {
    const fetch = mockFetch([200, {}]);
    await api('/api/profiles');
    expect(sentInit(fetch).headers).toEqual({});
  });

  it("throws ApiError with the server's message", async () => {
    mockFetch([409, { error: 'conflict', message: 'That handle is taken' }]);
    const err = (await api('/api/auth/signup', { method: 'POST', body: {} }).catch((e: unknown) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(409);
    expect(err.message).toBe('That handle is taken');
  });

  it('returns undefined for 204', async () => {
    mockFetch([204, null]);
    await expect(api('/api/posts/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });
});

describe('timeAgo', () => {
  const now = Date.parse('2026-12-07T12:00:00Z');
  it.each([
    ['2026-12-07T11:59:30Z', 'just now'],
    ['2026-12-07T11:15:00Z', '45m ago'],
    ['2026-12-07T07:00:00Z', '5h ago'],
    ['2026-12-01T12:00:00Z', '6d ago'],
    ['2026-09-01T12:00:00Z', '2026-09-01'],
  ])('%s -> %s', (iso, out) => expect(timeAgo(iso, now)).toBe(out));
});
