#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"

command -v npm >/dev/null 2>&1 || { echo "[FAIL] npm was not found." >&2; exit 1; }
command -v uv >/dev/null 2>&1 || { echo "[FAIL] uv was not found." >&2; exit 1; }

echo "[1/5] Frontend Vitest"
(
  cd "$ROOT_DIR/frontend"
  npm test
)

echo "[2/5] Frontend ESLint"
(
  cd "$ROOT_DIR/frontend"
  npm run lint
)

echo "[3/5] Frontend production build"
(
  cd "$ROOT_DIR/frontend"
  npm run build
)

echo "[4/5] Backend pytest"
(
  cd "$ROOT_DIR/backend"
  uv run --locked --extra dev python -m pytest -q
)

echo "[5/5] Backend Ruff"
(
  cd "$ROOT_DIR/backend"
  uv run --locked --extra dev ruff check app tests ../scripts/verify_reports.py
)

echo "[PASS] All frontend and backend baseline checks passed."
