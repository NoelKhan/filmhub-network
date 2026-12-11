# Roadmap

Each item is meant to be one pull request. Items under **Next** have a ready-made brief in
[docs/prompts/](docs/prompts/) (see its README for how to use them).

## Now (v0.1, working and tested)

- Local sign-up and log-in (scrypt hashes, HMAC bearer tokens).
- Profiles for cast and crew: roles, credits (optionally linked to a production), reel links,
  directory search by text, kind and role.
- Productions with owners, statuses and crew lists; owner-only crew changes.
- Casting calls: post, list open calls, apply once with a note and reel, owner reviews and
  shortlists or declines, applicants see their status.
- Feed of my posts and the people I follow, with paging; follows; direct messages with
  unread counts.
- Fictional seed data, one-command dev (`make dev`), API walkthroughs checked in CI,
  63 API tests, 32 component tests, a Playwright smoke test of every flow.
- Log-in rate limiting (5 failures per email per 15 minutes, then 429 with `retryAfter`) and
  token revocation: change password and "log out everywhere" on `/settings`. Tokens are
  signed with `FILMHUB_SECRET` or a generated per-install secret in `.data/secret`, never a
  built-in one ([brief](docs/prompts/01-auth-hardening.md)).

## Next

| #   | Item                                                                                   | Prompt                                                   |
| --- | -------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 2   | Notifications: new follower, application status change, new message; badge in the nav  | [02-notifications](docs/prompts/02-notifications.md)     |
| 3   | Casting call filters (location, format, closing soon) and saved calls                  | [03-casting-filters](docs/prompts/03-casting-filters.md) |
| 4   | Cursor paging for people, productions and casting lists                                | [04-pagination](docs/prompts/04-pagination.md)           |
| 5   | Headshots: upload a profile photo, stored on disk, with type and size checks           | [05-headshots](docs/prompts/05-headshots.md)             |
| 6   | Availability: crew and cast mark date ranges as available or booked; shown on profiles | [06-availability](docs/prompts/06-availability.md)       |
| 7   | Optional Postgres via Docker Compose behind a small database interface                 | [07-postgres-option](docs/prompts/07-postgres-option.md) |
| 8   | Mobile client (Expo) for feed, casting and messages against the same API               | [08-mobile-client](docs/prompts/08-mobile-client.md)     |

## Later

- Real-time messages and notifications (Server-Sent Events from the API).
- Group threads per production (whole-crew chat).
- Endorsements of roles by people who worked on the same production.
- Self-tape review: link an application to a self-tape analysed by
  [selftape-coach](https://github.com/NoelKhan/selftape-coach).
- Equipment and location listings (the old template's "marketplace"), without payments.
- Moderation: report a post or profile, block a person.
- Deployment guide (single VM with Caddy, SQLite backups with Litestream).
- Email (verification, password reset) through a pluggable sender with a local dev mailbox.
