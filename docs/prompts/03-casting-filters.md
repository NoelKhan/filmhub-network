# 03. Casting call filters and saved calls

## Context

Read these first, in order:

- `README.md`, `docs/prompts/README.md`
- `backend/src/routes/casting.ts`, `backend/test/casting.test.ts`
- `web/src/app/casting/page.tsx`, `web/src/app/casting/[id]/page.tsx`

`GET /api/casting` returns every open call, soonest closing first, with no filtering. Actors
want to narrow by where it shoots and what kind of work it is, and to keep a shortlist of
calls to apply to later.

## Goal

Filter casting calls by location, production format and "closes within N days", and save
calls to a personal list.

## Constraints

- Query params on `GET /api/casting`: `location` (case-insensitive match on the production's
  location), `format` (one of the production formats; 400 otherwise), `closingWithin` (1-90
  days). Filters combine with AND and keep the current ordering.
- Saved calls: `saved_calls (user_id, casting_call_id, created_at)` primary key on the pair;
  `POST/DELETE /api/casting/:id/save` (idempotent), `GET /api/casting?saved=1` (auth).
  Each call in responses gains `saved: boolean` for a signed-in viewer.
- Web filters are reflected in the URL (`useSearchParams`) so they can be shared.

## Acceptance criteria

- [ ] `ci/run.sh` passes.
- [ ] Backend tests: each filter alone, filters combined, bad `format` → 400, `closingWithin`
      uses `ctx.now()` (test with `makeApp({ start })`), save/unsave idempotent,
      `saved=1` without a token → 401.
- [ ] Web: a filter bar and a Save toggle, with vitest tests.
- [ ] `examples/04-casting-call-to-shortlist.md` shows one filtered request (`make examples`).

## Out of scope

- Full-text search, map views, alerts for new matching calls.

## Done means

One PR `feat(filmhub-network): casting filters and saved calls`, ROADMAP updated.
