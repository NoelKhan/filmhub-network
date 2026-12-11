import { vi } from 'vitest';
import type { Card, Profile } from '@/lib/types';

export const card = (over: Partial<Card> = {}): Card => ({
  id: 3,
  handle: 'juniper-ashby',
  name: 'Juniper Ashby',
  kind: 'cast',
  headline: 'Actor, screen and stage',
  location: 'Sydney',
  ...over,
});

export const profile = (over: Partial<Profile> = {}): Profile => ({
  ...card(),
  bio: 'Trained in physical theatre.',
  joinedAt: '2026-11-23T09:34:00.000Z',
  roles: ['Actor'],
  reels: [{ id: 1, title: 'Showreel (drama)', url: 'https://example.com/reels/j' }],
  credits: [{ id: 1, title: 'The Quiet Tenant of Unit 9', role: 'Lead: Wren', year: 2026, productionId: 2 }],
  followers: 2,
  following: 3,
  isFollowing: false,
  ...over,
});

/** Replace fetch with a queue of JSON responses; returns the mock so tests can inspect calls. */
export function mockFetch(...responses: [number, unknown][]) {
  const queue = [...responses];
  const fn = vi.fn(async () => {
    const [status, body] = queue.shift() ?? [500, { message: 'no more mock responses' }];
    return new Response(status === 204 ? null : JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

/** The parsed JSON body of the nth fetch call. */
export const sentBody = (fn: ReturnType<typeof mockFetch>, n = 0) => {
  const init = (fn.mock.calls[n] as unknown as [string, RequestInit])[1];
  return JSON.parse(String(init.body));
};
export const sentUrl = (fn: ReturnType<typeof mockFetch>, n = 0) =>
  (fn.mock.calls[n] as unknown as [string, RequestInit])[0];
export const sentInit = (fn: ReturnType<typeof mockFetch>, n = 0) =>
  (fn.mock.calls[n] as unknown as [string, RequestInit])[1];
