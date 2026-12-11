# 07. Optional Postgres via Docker Compose

## Context

Read these first, in order:

- `README.md` (design choices), `docs/prompts/README.md`
- `backend/src/db.ts` and every `ctx.db.prepare(...)` call in `backend/src/routes/`
- `backend/test/helpers.ts`, `ci/run.sh`

The API uses `node:sqlite` synchronously everywhere. SQLite is the right default for local
use, but a hosted deployment with several API processes wants Postgres.

## Goal

The same API runs against Postgres when `DATABASE_URL` is set, with SQLite remaining the
default and the test suite running against both.

## Constraints

- Introduce a small async `Db` interface (`get`, `all`, `run`, `tx`) with SQLite and
  Postgres implementations; handlers become `async`. The router and `dispatch()` already
  return values, so make `dispatch` return a Promise and update tests.
- Postgres is the only allowed new runtime dependency (`pg`), loaded lazily only when
  `DATABASE_URL` is set, so the SQLite path stays dependency-free.
- One schema file per dialect, or one portable schema; `COLLATE NOCASE` becomes `citext`
  or `lower()` indexes in Postgres.
- `compose.yaml` with Postgres 17 on a non-default port; `make pg-up` / `make pg-down`.
- `ci/run.sh` gains a `pg` stage that runs the backend tests against Postgres when
  `docker info` works and prints `SKIP:` otherwise.

## Acceptance criteria

- [ ] `ci/run.sh --fast` passes without Docker; `ci/run.sh` passes with Docker running.
- [ ] Every existing backend test passes on both engines (parameterise `makeApp`).
- [ ] `make examples` output is byte-identical on both engines.
- [ ] README "Design choices" updated.

## Out of scope

- Migrations tooling, read replicas, connection pooling tuning.

## Done means

One PR `feat(filmhub-network): optional postgres backend`, ROADMAP updated.
