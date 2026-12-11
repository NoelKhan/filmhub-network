# 04. Cursor paging for people, productions and casting lists

## Context

Read these first, in order:

- `README.md`, `docs/prompts/README.md`
- `backend/src/context.ts` (`paging()`), `backend/src/routes/social.ts` (feed paging, the
  pattern to copy), `backend/src/routes/profiles.ts`, `backend/src/routes/productions.ts`,
  `backend/src/routes/casting.ts`
- `web/src/app/feed/page.tsx` ("Older posts" button), `web/src/app/people/page.tsx`

The feed pages with `?before=<id>&limit=`; the other lists return up to 100 rows (people) or
everything (productions, casting). That breaks down past a few hundred rows.

## Goal

Every list endpoint pages the same way, and the web lists have a "Load more" button.

## Constraints

- Response shape: the list plus `next` (an opaque cursor string or `null`). Keep the old
  field names for the list (`profiles`, `productions`, `castingCalls`).
- People are ordered by name, so the cursor must encode `(name, id)`; productions by id
  desc; casting by `(closes_on, id)`. Encode cursors as base64url JSON; a malformed cursor
  is a 400.
- `limit` 1-50, default 20, as in `paging()`.
- Seed enough extra fictional rows in tests (not in `demo.json`) to cross page boundaries.

## Acceptance criteria

- [ ] `ci/run.sh` passes.
- [ ] Backend tests per endpoint: walking all pages returns every row exactly once in order,
      including ties on name and closing date; bad cursor → 400; filters still apply.
- [ ] A shared `LoadMore` web component with a vitest test; used on people, productions and
      casting pages.
- [ ] `make examples` re-run; walkthroughs still pass `--check`.

## Out of scope

- Total counts, numbered pages, infinite scroll.

## Done means

One PR `feat(filmhub-network): cursor paging for list endpoints`, ROADMAP updated.
