# Prompts for growing FilmHub with Claude

Each `NN-*.md` file here is a complete brief for one ROADMAP item. They are written to be
pasted into a fresh Claude Code session (or handed to a human contributor) and to produce
one reviewable pull request.

## How to use one

1. Start a new session in the repository root (`filmhub-network/`).
2. Paste the whole prompt file as your first message. Add anything you've decided since
   (for example "store uploads under `.data/uploads`, not S3").
3. Let it read the **Context** files first; they're listed so the session doesn't wander.
4. When it says it's done, check the **Acceptance criteria** commands yourself:
   `ci/run.sh` must pass, and the listed tests must exist and pass.
5. Review the diff, then commit with a Conventional Commit message.

## Writing a new one

Copy [`_template.md`](_template.md), number it after the last one, and fill every section.
Good prompts:

- name the exact files to read and to change;
- say what must stay true (no new runtime deps in `backend/`, demo data stays fictional,
  `examples/` regenerated if responses change);
- give acceptance criteria as commands and test names, not adjectives;
- say what's out of scope, so the PR stays small.

Then add a row for it to the **Next** table in [ROADMAP.md](../../ROADMAP.md).

## Project rules every prompt assumes

- Backend: Node 22 built-ins only, TypeScript run directly (no build step); imports end in
  `.ts`; no `enum` or parameter properties (type stripping).
- Every new API behaviour gets a `node --test` test in `backend/test/`, using `makeApp()`
  and `dispatch()` from `test/helpers.ts` (in-process, fixed clock).
- Every new web component gets a vitest test next to it; mock `fetch` with
  `mockFetch()` from `src/test/fixtures.ts`.
- If a response shape changes, run `make examples` and commit the regenerated files.
- `ci/run.sh --fast` before every commit; `ci/run.sh` before opening the PR.
