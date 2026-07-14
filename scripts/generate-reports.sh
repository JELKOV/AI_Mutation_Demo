#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
STRYKER_REPORT="$ROOT_DIR/frontend/public/reports/stryker-admarket.json"
STRYKER_HTML="$ROOT_DIR/frontend/public/reports/stryker-admarket.html"
MUTMUT_SOURCE="$ROOT_DIR/backend/mutants/mutmut-cicd-stats.json"
MUTMUT_PUBLIC="$ROOT_DIR/frontend/public/reports/mutmut-admarket.json"

command -v npm >/dev/null 2>&1 || { echo "[FAIL] npm was not found." >&2; exit 1; }
command -v uv >/dev/null 2>&1 || { echo "[FAIL] uv was not found." >&2; exit 1; }

mkdir -p "$ROOT_DIR/frontend/public/reports"

echo "[1/4] Generating the StrykerJS JSON and HTML reports"
(
  cd "$ROOT_DIR/frontend"
  npm run mutation
)

[[ -f "$STRYKER_REPORT" && -f "$STRYKER_HTML" ]] || {
  echo "[FAIL] StrykerJS did not create both expected report files." >&2
  exit 1
}

echo "[2/4] Generating Mutmut CI statistics in WSL"
"$ROOT_DIR/scripts/run-mutmut-wsl.sh"

[[ -f "$MUTMUT_SOURCE" ]] || {
  echo "[FAIL] Mutmut statistics are missing: $MUTMUT_SOURCE" >&2
  exit 1
}

echo "[3/4] Publishing the Mutmut statistics for the React UI"
cp -f "$MUTMUT_SOURCE" "$MUTMUT_PUBLIC"
cmp -s "$MUTMUT_SOURCE" "$MUTMUT_PUBLIC" || {
  echo "[FAIL] Published Mutmut report differs from its source." >&2
  exit 1
}

echo "[4/4] Validating both browser-facing reports"
(
  cd "$ROOT_DIR/backend"
  uv run --locked --extra dev python "$ROOT_DIR/scripts/verify_reports.py"
)

echo "[PASS] Presentation reports are ready."
echo "[PASS] $STRYKER_REPORT"
echo "[PASS] $STRYKER_HTML"
echo "[PASS] $MUTMUT_PUBLIC"
