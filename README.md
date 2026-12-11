# FilmHub Network

A small, working social network for the film industry. Cast and crew keep a profile with
their roles, credits and reel links; producers crew up productions and post casting calls;
actors apply and get shortlisted; everyone has a feed, follows and direct messages.

It runs entirely on your machine with one command. The API is plain Node 22 with no
runtime dependencies (built-in `node:http`, `node:sqlite` and `node:crypto`), the web app is
Next.js 16, and the database is a single SQLite file seeded with clearly fictional demo
people and productions.

## Quick start

Needs Node 22.18+ (for built-in SQLite and TypeScript type stripping). No Docker, no
database server.

```bash
make setup     # npm ci in backend/ and web/
make dev       # API on http://127.0.0.1:4000, web on http://localhost:3000
```

Open <http://localhost:3000> and log in as `juniper-ashby@filmhub.test` with password
`filmhub-demo` (every demo account uses that password). The first start creates
`.data/filmhub.db` and seeds it from [backend/seed/demo.json](backend/seed/demo.json);
`make reset` starts over.

One-line demo, no servers needed: `make demo` prints the casting walkthrough (post a call,
apply, shortlist) with the API's real responses.

## What works

| Flow                 | Web page                                  | API                                                                                 |
| -------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------- |
| Sign up, log in      | `/signup`, `/login`                       | `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/me`                      |
| Password, sessions   | `/settings`                               | `POST /api/auth/password`, `POST /api/auth/logout-all`                              |
| Profiles             | `/people`, `/people/:handle`, `/settings` | `GET /api/profiles?q=&kind=&role=&cursor=`, `PATCH /api/profiles/me`                |
| Credits, reels       | `/settings`                               | `POST/DELETE /api/profiles/me/credits`, reels via `PATCH`                           |
| Productions and crew | `/productions`, `/productions/:id`        | `GET/POST/PATCH /api/productions`, `POST/DELETE .../crew`                           |
| Casting calls        | `/casting`, `/casting/:id`                | `GET/POST /api/casting`, `POST .../applications`, `PATCH /api/applications/:id`     |
| Filters, saved calls | `/casting?location=&format=&saved=1`      | `GET /api/casting?location=&format=&closingWithin=&saved=1`, `POST/DELETE .../save` |
| Feed and follows     | `/feed`, Follow button on profiles        | `GET /api/feed?before=`, `POST /api/posts`, `POST/DELETE .../follow`                |
| Direct messages      | `/messages`, `/messages/:handle`          | `GET /api/messages`, `GET/POST /api/messages/:handle`                               |

Rules the API enforces (and tests): only a production's owner can change its crew, post or
close its casting calls and see or shortlist applications; you can apply once per open
call and never to your own; reel links must be http(s); a wrong password and an unknown
email get the same answer; after 5 failed log-ins for an email in 15 minutes, log-ins for it
answer 429 with `retryAfter` until the window passes; changing the password or "log out
everywhere" revokes every token issued before it; reading a thread marks it read.

Every list (people, productions, casting calls) pages the same way: `?limit=` (1-50, default 20) and an opaque `next` cursor in the response, passed back as `?cursor=`; `next: null` is
the last page. The web lists have a **Load more** button.

## Examples

[examples/](examples/) holds six API walkthroughs with real responses, generated from a
fresh copy of the demo data by [backend/scripts/walkthrough.ts](backend/scripts/walkthrough.ts).
CI fails if they drift from what the API returns.

1. [Sign up and log in](examples/01-sign-up-and-log-in.md)
2. [Profiles: roles, credits and reel links](examples/02-profiles-roles-credits-reels.md)
3. [Productions and crew lists](examples/03-productions-and-crew.md)
4. [From casting call to shortlist](examples/04-casting-call-to-shortlist.md)
5. [Feed and follows](examples/05-feed-and-follows.md)
6. [Direct messages](examples/06-direct-messages.md)

A taste, from walkthrough 4 (the owner reviewing applicants):

```bash
curl -s localhost:4000/api/casting/4/applications -H "Authorization: Bearer $MARA_QUILL_TOKEN"
```

```json
{
  "applications": [
    {
      "id": 4,
      "note": "I get seasick but I will power through.",
      "reelUrl": "https://example.com/reels/dev-okonkwo-voice",
      "status": "submitted",
      "createdAt": "2026-12-07T09:00:25.000Z",
      "applicant": {
        "id": 4,
        "handle": "dev-okonkwo",
        "name": "Dev Okonkwo",
        "kind": "cast",
        "headline": "Actor and voice artist",
        "location": "Brisbane"
      }
    }
  ]
}
```

## Architecture

```
filmhub-network/
├── backend/            API: Node 22, zero runtime deps
│   ├── src/server.ts   node:http server; seeds an empty database on start
│   ├── src/app.ts      routes wired together; dispatch() runs a request in-process
│   ├── src/db.ts       SQLite schema (node:sqlite)
│   ├── src/auth.ts     scrypt password hashes, HMAC-signed 7-day bearer tokens
│   ├── src/routes/     auth, profiles, productions, casting, social (feed + messages)
│   ├── seed/demo.json  the fictional demo data
│   ├── scripts/walkthrough.ts   writes and checks examples/
│   └── test/           node --test API tests, in-process (no ports)
├── web/                Next.js 16 app router, client components
│   ├── src/app/api/[...path]/route.ts   same-origin proxy to the API (API_URL)
│   ├── src/components/ forms, lists, profile, thread (+ vitest component tests)
│   └── src/lib/        fetch wrapper, session context, response types
├── e2e/                Playwright smoke test (starts its own API + built web app)
├── examples/           generated API walkthroughs
├── docs/prompts/       briefs for growing the project with Claude
└── ci/run.sh           local CI
```

Design choices, briefly:

- **SQLite through `node:sqlite`.** Nothing to install or compile (the machine this was
  built on runs an Intel Node under Rosetta, where native modules are a pain), one file to
  back up or delete. The schema is plain SQL, so moving to Postgres later is mostly a
  driver swap; see the ROADMAP.
- **No framework on the API.** A 100-line router over `node:http`. Every handler is a pure
  function of the request and a `Context` (`db`, `secret`, `now`), which is why tests and
  the examples generator can call it in-process with a fixed clock.
- **Stateless tokens.** `base64url(payload).hmac`, checked on every request against a user
  that still exists. No sessions table: each token carries the user's `token_version`, and
  bumping it (password change, "log out everywhere") revokes every older token at once.
  Failed log-ins are counted in SQLite (`login_failures`), so the limit survives restarts.
- **No built-in secret.** Tokens are signed with `FILMHUB_SECRET`. When it is unset the API
  generates a random one on first start and keeps it next to the database
  (`.data/secret`, owner-only); with `NODE_ENV=production` it refuses to start without a
  `FILMHUB_SECRET` of at least 32 characters.
- **The browser only talks to the web origin.** `/api/*` is proxied by a Next route
  handler that reads `API_URL` at runtime, so one build works against any backend.

## Tests and CI

```bash
make test          # 74 API tests (node --test) + 45 component tests (vitest)
ci/run.sh --fast   # preflight, static (tsc, eslint, prettier, examples check), unit
ci/run.sh          # + next build + Playwright smoke test
```

The smoke test drives every core flow in Chromium: sign up, edit roles and reels, add a
credit, apply to a casting call, follow, post, message, then log in as the production
owner to add crew and shortlist the new applicant. It installs Playwright's headless
Chromium once (about 200 MB); without network the stage prints `SKIP:` and passes.

## Limits

- Local only: no email verification or password reset yet. The log-in limit is per email,
  not per IP.
- No media uploads; reels are links. No real-time updates; pages fetch on load.
- The mobile app from the original template was a non-working stub and was removed; a
  mobile client is on the [ROADMAP](ROADMAP.md).
- The demo data is fictional. Any resemblance to real people or productions is accidental.

## Growing it

[ROADMAP.md](ROADMAP.md) lists what comes next, each item small enough to be one PR.
[docs/prompts/](docs/prompts/) has a filled-in brief per "Next" item that you can paste
into a new Claude session (or hand to a contributor).

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks and
how pull requests land, and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © 2026 Noel Khan
