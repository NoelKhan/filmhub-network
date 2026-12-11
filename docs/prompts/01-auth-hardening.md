# 01. Log-in rate limiting and token revocation

## Context

Read these first, in order:

- `README.md` (architecture, "Stateless tokens")
- `docs/prompts/README.md`
- `backend/src/auth.ts`, `backend/src/context.ts`, `backend/src/routes/auth.ts`, `backend/src/db.ts`
- `backend/test/auth.test.ts`, `backend/test/helpers.ts`
- `web/src/components/Nav.tsx`, `web/src/lib/session.tsx`

Tokens are `base64url(payload).hmac` with a 7-day expiry, checked on every request against a
user that still exists. There is no way to invalidate a token early and no limit on login
attempts, so a leaked token stays valid for a week and passwords can be guessed quickly.

## Goal

A person can log out of every device and change their password (which also logs out
every device), and repeated failed logins are slowed down.

## Constraints

- No new runtime dependencies in `backend/`.
- Revocation: add `token_version INTEGER NOT NULL DEFAULT 0` to `users`; put `ver` in the
  token payload; `currentUserId` rejects a token whose `ver` differs. Bump it on
  "log out everywhere" and on password change. Existing databases must still open
  (add the column with `ALTER TABLE` when missing, in `openDb`).
- Rate limit: at most 5 failed logins per email per 15 minutes, counted in SQLite (a
  `login_failures` table) so it survives restarts; then 429 with `error: "rate_limited"`
  and a `retryAfter` (seconds). A successful login clears the count. Use `ctx.now()`.
- Endpoints: `POST /api/auth/logout-all` (auth), `POST /api/auth/password`
  `{ currentPassword, newPassword }` (auth, returns a fresh token).
- Same error message for unknown email and wrong password (keep that property).

## Acceptance criteria

- [ ] `ci/run.sh` passes.
- [ ] `backend/test/auth.test.ts` covers: token rejected after logout-all; old token
      rejected and new one accepted after password change; wrong current password → 401;
      6th failed login in 15 min → 429; the window resets after 15 min (`app.advance()`);
      success clears the counter; an old database without `token_version` opens fine.
- [ ] Web: a "Log out everywhere" button and a change-password form on `/settings`, each with a
      vitest test.
- [ ] `examples/01-sign-up-and-log-in.md` gains steps for both endpoints (`make examples`).

## Out of scope

- Email-based password reset (ROADMAP Later), CAPTCHAs, per-IP limits.

## Done means

One PR `feat(filmhub-network): token revocation and login rate limiting`, with tests, regenerated
examples and the ROADMAP item moved to **Now**.
