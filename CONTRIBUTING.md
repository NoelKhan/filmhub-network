# Contributing to FilmHub Network

Thanks for your interest! FilmHub Network is a small, local-first social network for
the film industry: profiles for cast and crew, productions with crew lists, casting
calls, a feed, follows and direct messages. Issues, ideas and pull requests are all
welcome, from first-time contributors too.

## Getting started

You need Node 22.18 or newer (the API uses Node's built-in SQLite and runs TypeScript
directly). Nothing else: no database server, no Docker.

```bash
make setup                  # npm ci in backend/ and web/
make dev                    # API on :4000 (seeds demo data on first run), web on :3000
```

Log in as `juniper-ashby@filmhub.test` with password `filmhub-demo`.

## Checks

CI runs locally, so you get the same results on your machine as the maintainer:

```bash
ci/run.sh --fast            # quick: typecheck, lint, format, examples check, unit tests
ci/run.sh                   # + next build + Playwright smoke test (downloads Chromium once)
```

Please run the quick checks before opening a pull request, and add or update tests
for any behaviour you change. If you change an API response, run `make examples` so
`examples/` stays in step (CI checks it).

## Good places to start

See [ROADMAP.md](ROADMAP.md). Each "Next" item has a ready-made brief in
[docs/prompts/](docs/prompts/) that also works as a spec for a human contributor.
Issues labelled `good first issue` or `help wanted` are a good way in. If you plan
something bigger, open an issue first so we can agree on the approach.

## Pull requests

- Keep each pull request to one change, with a short description of what and why.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/),
  e.g. `feat: add password reset` or `fix: hide closed casting calls`.
- Keep the backend dependency-free (Node built-ins only) unless there's a strong reason.
- Demo data must stay clearly fictional: made-up people, `.test` emails, `example.com` links.

How changes land: this repository is published from the maintainer's main
workspace. Accepted pull requests are applied there with your authorship kept,
then synced back here, so your PR may be closed as "merged upstream" instead of
merged with the button. Your commits and credit stay intact.

## Code of conduct

Be kind and constructive. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
