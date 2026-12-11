# NN. <Feature name>

## Context

Read these first, in order:

- `README.md` (architecture and rules)
- `docs/prompts/README.md` (project rules every prompt assumes)
- <the files this change touches, e.g. `backend/src/routes/casting.ts`, `backend/test/casting.test.ts`>

<Two or three sentences on how things work today and why this change is wanted.>

## Goal

<What a user can do after this PR that they can't do now. One paragraph.>

## Constraints

- No new runtime dependencies in `backend/`.
- <Data model, API shape, security or UX rules this must follow.>
- Demo data stays fictional; update `backend/seed/demo.json` only with made-up content.

## Acceptance criteria

- [ ] `ci/run.sh` passes (static, unit, build, e2e).
- [ ] New API tests in `backend/test/<file>.test.ts` cover: <list the cases>.
- [ ] New component tests cover: <list the cases>.
- [ ] `make examples` re-run if responses changed; <new walkthrough, if any>.
- [ ] <A manual check, e.g. "log in as juniper-ashby, do X, see Y">.

## Out of scope

- <Things that are tempting but belong to another PR.>

## Done means

One pull request titled `feat(<area>): <summary>` with the code, tests, regenerated
examples and a ROADMAP update moving this item to **Now**.
