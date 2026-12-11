# 05. Headshots (profile photos)

## Context

Read these first, in order:

- `README.md`, `docs/prompts/README.md`
- `backend/src/http.ts` (`readJson`, 64 KB body cap), `backend/src/app.ts` (`listener`),
  `backend/src/routes/profiles.ts`, `backend/src/server.ts`
- `web/src/app/api/[...path]/route.ts` (the proxy only forwards JSON today),
  `web/src/components/ProfileView.tsx`, `web/src/app/settings/page.tsx`

Profiles have no picture, which matters a lot for cast. The API only accepts JSON bodies
up to 64 KB.

## Goal

A person can upload one headshot (JPEG, PNG or WebP, up to 2 MB); it appears on their
profile and in lists.

## Constraints

- No new runtime dependencies: no image processing library. Check the type from the file's
  magic bytes, not the content-type header. Reject anything else with 415.
- `PUT /api/profiles/me/photo` with a raw image body (not multipart); stream it to
  `.data/uploads/<user id>-<random>.<ext>` with a 2 MB cap (413 beyond); delete the old file.
  `DELETE /api/profiles/me/photo`. `GET /api/photos/:file` serves it with the right
  content-type, `cache-control: public, max-age=86400` and `x-content-type-options: nosniff`.
- Profile cards gain `photoUrl` (string or null).
- Uploads dir comes from `FILMHUB_UPLOADS` (default `.data/uploads`); tests use a temp dir.
- The web proxy must pass binary bodies and responses through unchanged.

## Acceptance criteria

- [ ] `ci/run.sh` passes.
- [ ] Backend tests (these need the real `listener`, so start a server on port 0 in the test):
      PNG/JPEG/WebP accepted; a PNG renamed `.jpg` still detected as PNG; text → 415;
      2 MB + 1 byte → 413; replacing deletes the old file; path traversal in `:file` → 404.
- [ ] Web: upload control on `/settings` and the photo on profiles, with vitest tests.
- [ ] The smoke test uploads a tiny generated PNG.

## Out of scope

- Cropping, resizing, multiple photos, CDN or S3 storage.

## Done means

One PR `feat(filmhub-network): headshot uploads`, ROADMAP updated.
