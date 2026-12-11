# 08. Mobile client (Expo)

## Context

Read these first, in order:

- `README.md`, `docs/prompts/README.md`, `ROADMAP.md`
- `examples/` (all six walkthroughs: they are the API contract)
- `web/src/lib/api.ts`, `web/src/lib/types.ts`, `web/src/lib/session.tsx`

The original template had an Expo stub that never worked; it was removed. The API is plain
JSON with bearer tokens, so a mobile client needs no backend changes.

## Goal

A `mobile/` Expo app (latest SDK) where a person can log in, read their feed, browse and
apply to casting calls, and read and send messages.

## Constraints

- Its own `package.json` and lockfile; nothing hoisted from the web app. Share types by
  copying `web/src/lib/types.ts` into `mobile/src/types.ts` with a CI check that they match.
- Token in `expo-secure-store`. API base URL from `app.config.ts` `extra.apiUrl`
  (default `http://localhost:4000`; document the LAN IP needed on a physical device).
- Screens: Login, Feed (with composer), Casting list, Casting detail (apply), Inbox, Thread.
- Tests with `jest-expo` and `@testing-library/react-native` for each screen's main action.
- `ci/run.sh` gains a `mobile` stage (typecheck + tests) that prints `SKIP:` if
  `mobile/node_modules` is missing, so the main CI stays light.

## Acceptance criteria

- [ ] `ci/run.sh` passes; the `mobile` stage passes after `cd mobile && npm ci`.
- [ ] Logging in as `juniper-ashby@filmhub.test` in the iOS simulator against `make api`
      shows her feed, and applying to "Old Pip" works.
- [ ] README gains a "Mobile" section.

## Out of scope

- Push notifications, offline mode, app-store builds, profile editing on mobile.

## Done means

One PR `feat(filmhub-network): expo mobile client`, ROADMAP updated.
