# 02. Notifications

## Context

Read these first, in order:

- `README.md`, `docs/prompts/README.md`
- `backend/src/db.ts`, `backend/src/routes/profiles.ts` (follow), `backend/src/routes/casting.ts`
  (application status), `backend/src/routes/social.ts` (messages)
- `backend/test/social.test.ts`, `backend/test/casting.test.ts`
- `web/src/components/Nav.tsx`

Today nobody learns that they were followed or shortlisted unless they go and look. Messages
have unread counts, but only on the messages page.

## Goal

A notifications list (newest first) for: someone followed you; your application was
shortlisted or declined; someone applied to your casting call. The nav shows a count of
unread notifications plus unread messages.

## Constraints

- No new runtime dependencies. One `notifications` table:
  `(id, user_id, type, actor_id, subject_id, created_at, read_at)`; `type` is one of
  `follow`, `application_status`, `new_application`.
- Write notifications in the same transaction as the action that causes them (use `tx`).
- No notification for following yourself back-and-forth spam: unfollow + follow within an
  hour does not create a second `follow` notification.
- Endpoints: `GET /api/notifications` (with `unread` count), `POST /api/notifications/read`
  (marks all read), `GET /api/me/counts` → `{ notifications, messages }`.
- The nav polls `/api/me/counts` every 30 s while the tab is visible; no websockets.

## Acceptance criteria

- [ ] `ci/run.sh` passes.
- [ ] `backend/test/notifications.test.ts`: each of the three triggers creates exactly one
      notification for the right person; reading clears the count; the follow de-dup rule;
      counts include unread messages.
- [ ] `/notifications` page and a nav badge, with vitest tests for the list and badge.
- [ ] A new walkthrough `examples/07-notifications.md` (add it to `WALKTHROUGHS` in
      `backend/scripts/walkthrough.ts`, then `make examples`).
- [ ] The Playwright smoke test checks that the applicant sees "shortlisted" in notifications.

## Out of scope

- Email or push delivery, per-type settings, real-time updates.

## Done means

One PR `feat(filmhub-network): notifications` with tests, examples and the ROADMAP updated.
