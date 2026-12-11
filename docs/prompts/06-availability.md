# 06. Availability

## Context

Read these first, in order:

- `README.md`, `docs/prompts/README.md`
- `backend/src/db.ts`, `backend/src/routes/profiles.ts`, `backend/src/validate.ts` (`isoDate`)
- `backend/test/profiles.test.ts`
- `web/src/components/ProfileView.tsx`, `web/src/app/settings/page.tsx`

Producers crewing up need to know who is free for a shoot. Today there's nothing beyond
free text in a bio.

## Goal

People add date ranges marked `available` or `booked` (with an optional note); profiles
show the next 90 days; the people directory can filter by "available between A and B".

## Constraints

- Table `availability (id, user_id, starts_on, ends_on, status, note)`; dates are ISO days,
  `ends_on >= starts_on`, ranges up to 1 year, at most 50 future ranges per person.
- Overlapping ranges with different statuses are refused (409); same-status overlaps are
  merged.
- `GET /api/profiles?availableFrom=&availableTo=` returns people with an `available` range
  covering the whole window and no `booked` range touching it.
- Past ranges are hidden from profiles but kept.

## Acceptance criteria

- [ ] `ci/run.sh` passes.
- [ ] Backend tests: create, list, delete; overlap rules (both cases); range validation;
      the directory filter including edge days; past ranges hidden (use `makeApp({ start })`).
- [ ] Web: an availability editor on `/settings` and a compact list on profiles, with
      vitest tests.
- [ ] Add a few made-up availability rows to `backend/seed/demo.json`; `make examples`.

## Out of scope

- Calendar UI, recurring availability, booking requests between people.

## Done means

One PR `feat(filmhub-network): availability`, ROADMAP updated.
