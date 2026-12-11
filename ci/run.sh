#!/usr/bin/env bash
# shellcheck disable=SC2329  # stage_* functions are called indirectly
# filmhub-network local CI. Usage: ci/run.sh [--fast]   (STAGES=a,b to pick stages)
#   full : preflight static unit build e2e   (e2e prints SKIP: when Chromium can't be installed)
#   fast : preflight static unit             (no build, no browser, no network after npm ci)
# Logs and report.{md,json} go to .data/ci/<run-id>/.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
ROOT=$PWD
FAST=0
for a in "$@"; do
  case "$a" in
    --fast) FAST=1 ;;
    -h | --help) sed -n 2,6p "$0"; exit 0 ;;
    *) echo "unknown option: $a" >&2; exit 64 ;;
  esac
done
if [ -n "${STAGES:-}" ]; then
  IFS=',' read -r -a RUN_STAGES <<<"$STAGES"
elif [ "$FAST" = 1 ]; then
  RUN_STAGES=(preflight static unit)
else
  RUN_STAGES=(preflight static unit build e2e)
fi

RUN_ID="$(date +%Y%m%d-%H%M%S)"
OUT="$ROOT/.data/ci/$RUN_ID"
mkdir -p "$OUT"
# Keep npm's cache inside the project.
export npm_config_cache="${npm_config_cache:-$ROOT/.data/npm-cache}"
export NEXT_TELEMETRY_DISABLED=1
# Chromium for the e2e stage: shared with the rest of the monorepo when there is one,
# otherwise inside this project.
if [ -z "${PLAYWRIGHT_BROWSERS_PATH:-}" ]; then
  common=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null || true)
  if [ -n "$common" ] && [ -d "$(dirname "$common")/.local-ci" ]; then
    PLAYWRIGHT_BROWSERS_PATH="$(dirname "$common")/.local-ci/scratch/filmhub-network/pw-browsers"
  else
    PLAYWRIGHT_BROWSERS_PATH="$ROOT/.data/pw-browsers"
  fi
fi
export PLAYWRIGHT_BROWSERS_PATH
PACKAGES=(backend web e2e)
RESULTS=()
FAILED=0

need_deps() { # install a package's locked deps when missing or older than its lockfile
  local d=$1
  if [ ! -d "$ROOT/$d/node_modules" ] || [ "$ROOT/$d/package-lock.json" -nt "$ROOT/$d/node_modules/.package-lock.json" ]; then
    echo "npm ci ($d)"
    (cd "$ROOT/$d" && npm ci --no-audit --no-fund --loglevel=error) || return 1
  fi
}

stage_preflight() {
  echo "node $(node --version) / npm $(npm --version)"
  node -e 'const [a,b]=process.versions.node.split(".").map(Number); if (a<22||(a===22&&b<18)) {console.error("need Node >= 22.18 (built-in sqlite + type stripping)"); process.exit(1)}' || return 1
  node --disable-warning=ExperimentalWarning -e 'require("node:sqlite")' || return 1
  local d
  for d in "${PACKAGES[@]}"; do need_deps "$d" || return 1; done
}

stage_static() {
  local rc=0 d
  for d in backend web; do
    echo "-- $d: typecheck, lint, format"
    (cd "$ROOT/$d" && npm run --silent typecheck && npm run --silent lint && npm run --silent format:check) || rc=1
  done
  echo "-- e2e: typecheck, format"
  (cd "$ROOT/e2e" && npm run --silent typecheck && npm run --silent format:check) || rc=1
  echo "-- examples/ match the API"
  (cd "$ROOT/backend" && npm run --silent walkthrough -- --check) || rc=1
  if command -v shellcheck >/dev/null; then shellcheck ci/*.sh || rc=1; else echo "shellcheck not installed; skipped"; fi
  return "$rc"
}

stage_unit() {
  local rc=0
  echo "-- backend (node --test)"
  (cd "$ROOT/backend" && npm test --silent) || rc=1
  echo "-- web (vitest)"
  (cd "$ROOT/web" && npx vitest run) || rc=1
  return "$rc"
}

stage_build() {
  (cd "$ROOT/web" && npx next build)
}

stage_e2e() {
  if [ ! -d "$ROOT/web/.next" ]; then echo "web is not built; run the build stage first"; return 1; fi
  if ! (cd "$ROOT/e2e" && npx playwright install chromium --only-shell); then
    echo "SKIP: could not install Chromium for Playwright (offline?)"
    return 0
  fi
  (cd "$ROOT/e2e" && npx playwright test)
}

for s in "${RUN_STAGES[@]}"; do
  if ! declare -F "stage_$s" >/dev/null; then echo "unknown stage: $s" >&2; exit 64; fi
  printf '== %s\n' "$s"
  start=$(date +%s)
  stage_"$s" >"$OUT/$s.log" 2>&1
  rc=$?
  dur=$(($(date +%s) - start))
  status=pass
  if [ $rc -eq 0 ] && grep -q '^SKIP:' "$OUT/$s.log"; then status=skip; fi
  if [ $rc -ne 0 ]; then status=fail; FAILED=1; fi
  tail -n 3 "$OUT/$s.log" | sed 's/^/   /'
  printf '   -> %s (%ss)\n' "$status" "$dur"
  RESULTS+=("$s|$status|$dur")
  [ $rc -ne 0 ] && break
done

{
  echo "# filmhub-network CI $RUN_ID"
  echo
  echo "| stage | result | seconds |"
  echo "|---|---|---|"
  for r in "${RESULTS[@]}"; do IFS='|' read -r n st d <<<"$r"; echo "| $n | $st | $d |"; done
} >"$OUT/report.md"
{
  printf '{"run":"%s","ok":%s,"stages":[' "$RUN_ID" "$([ $FAILED = 0 ] && echo true || echo false)"
  sep=""
  for r in "${RESULTS[@]}"; do IFS='|' read -r n st d <<<"$r"; printf '%s{"name":"%s","result":"%s","seconds":%s}' "$sep" "$n" "$st" "$d"; sep=","; done
  printf ']}\n'
} >"$OUT/report.json"
echo "report: $OUT/report.md"
exit $FAILED
