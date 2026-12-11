# FilmHub Network. `make setup` once, then `make dev`.
export npm_config_cache := $(CURDIR)/.data/npm-cache
export NEXT_TELEMETRY_DISABLED := 1

.PHONY: setup dev api web demo seed reset examples test build e2e ci ci-fast
setup:
	cd backend && npm ci --no-audit --no-fund
	cd web && npm ci --no-audit --no-fund
dev:
	node scripts/dev.mjs
api:
	cd backend && npm start
web:
	cd web && npm run dev
demo:
	cd backend && npm run --silent walkthrough -- --print 4
seed reset:
	cd backend && npm run seed
examples:
	cd backend && npm run walkthrough
test:
	cd backend && npm test
	cd web && npm test
build:
	cd web && npm run build
e2e: build
	cd e2e && npm ci --no-audit --no-fund && npx playwright install chromium --only-shell && npx playwright test
ci:
	ci/run.sh
ci-fast:
	ci/run.sh --fast
