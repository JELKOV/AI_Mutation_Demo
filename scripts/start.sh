#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
REQUIRE_REPORTS=0
BACKEND_PID=""
FRONTEND_PID=""

usage() {
  cat <<'EOF'
Usage: ./scripts/start.sh [--require-reports]

Options:
  --require-reports  Refuse to start unless both actual reports pass validation.
  -h, --help         Show this help.
EOF
}

while (($# > 0)); do
  case "$1" in
    --require-reports)
      REQUIRE_REPORTS=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[FAIL] Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

command -v curl >/dev/null 2>&1 || { echo "[FAIL] curl was not found." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "[FAIL] npm was not found." >&2; exit 1; }
command -v uv >/dev/null 2>&1 || { echo "[FAIL] uv was not found." >&2; exit 1; }
command -v netstat >/dev/null 2>&1 || { echo "[FAIL] netstat was not found." >&2; exit 1; }
command -v taskkill.exe >/dev/null 2>&1 || { echo "[FAIL] taskkill.exe was not found." >&2; exit 1; }

port_is_listening() {
  local port="$1"
  netstat -ano 2>/dev/null | awk -v suffix=":$port" '
    $2 ~ suffix "$" && $4 ~ /^LISTENING/ { found = 1 }
    END { exit found ? 0 : 1 }
  '
}

stop_process_tree() {
  local pid="$1"
  if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
    MSYS_NO_PATHCONV=1 taskkill.exe /PID "$pid" /T /F >/dev/null 2>&1
  fi
}

STRYKER_REPORT="$ROOT_DIR/frontend/public/reports/stryker-admarket.json"
STRYKER_WEAK_REPORT="$ROOT_DIR/frontend/public/reports/stryker-admarket-weak.json"
MUTMUT_REPORT="$ROOT_DIR/frontend/public/reports/mutmut-admarket.json"

if [[ -f "$STRYKER_REPORT" && -f "$STRYKER_WEAK_REPORT" && -f "$MUTMUT_REPORT" ]]; then
  echo "[CHECK] Validating presentation reports"
  (
    cd "$ROOT_DIR/backend"
    uv run --locked python "$ROOT_DIR/scripts/verify_reports.py"
  )
elif ((REQUIRE_REPORTS == 1)); then
  echo "[FAIL] Actual reports are required but one or more files are missing." >&2
  [[ -f "$STRYKER_REPORT" ]] || echo "[FAIL] Missing: $STRYKER_REPORT" >&2
  [[ -f "$STRYKER_WEAK_REPORT" ]] || echo "[FAIL] Missing: $STRYKER_WEAK_REPORT" >&2
  [[ -f "$MUTMUT_REPORT" ]] || echo "[FAIL] Missing: $MUTMUT_REPORT" >&2
  echo "[NEXT] Run ./scripts/generate-reports.sh" >&2
  exit 1
else
  echo "[REVIEW] Actual reports are incomplete; the UI will show missing data."
  echo "[REVIEW] Run ./scripts/generate-reports.sh before a presentation."
fi

for port in 8000 4173; do
  if port_is_listening "$port"; then
    echo "[FAIL] Port $port is already in use. Stop the existing development server and retry." >&2
    exit 1
  fi
done

cleanup() {
  local status=$?
  trap - EXIT
  set +e
  stop_process_tree "$FRONTEND_PID"
  stop_process_tree "$BACKEND_PID"
  [[ -z "$FRONTEND_PID" ]] || wait "$FRONTEND_PID" 2>/dev/null
  [[ -z "$BACKEND_PID" ]] || wait "$BACKEND_PID" 2>/dev/null
  echo "[INFO] AdMarket development servers stopped."
  exit "$status"
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo "[1/2] Starting FastAPI at http://127.0.0.1:8000"
(
  cd "$ROOT_DIR/backend"
  exec uv run --locked python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
) &
BACKEND_PID=$!

backend_ready=0
for _ in {1..30}; do
  if curl --silent --show-error --fail http://127.0.0.1:8000/health >/dev/null 2>&1; then
    backend_ready=1
    break
  fi
  if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo "[FAIL] FastAPI stopped before becoming healthy." >&2
    exit 1
  fi
  sleep 1
done

if ((backend_ready == 0)); then
  echo "[FAIL] FastAPI did not become healthy within 30 seconds." >&2
  exit 1
fi

echo "[2/2] Starting React/Vite at http://127.0.0.1:4173"
(
  cd "$ROOT_DIR/frontend"
  exec npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
) &
FRONTEND_PID=$!

frontend_ready=0
for _ in {1..30}; do
  if ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
    echo "[FAIL] React/Vite stopped before becoming ready." >&2
    exit 1
  fi
  if curl --silent --show-error --fail http://127.0.0.1:4173/ >/dev/null 2>&1; then
    frontend_ready=1
    break
  fi
  sleep 1
done

if ((frontend_ready == 0)); then
  echo "[FAIL] React/Vite did not become ready within 30 seconds." >&2
  exit 1
fi

echo "[PASS] API health: http://127.0.0.1:8000/health"
echo "[PASS] Presentation UI: http://127.0.0.1:4173"
echo "[INFO] Press Ctrl+C to stop both servers."

set +e
wait -n "$BACKEND_PID" "$FRONTEND_PID"
child_status=$?
set -e

if ((child_status != 0)); then
  echo "[FAIL] A development server stopped with exit code $child_status." >&2
  exit "$child_status"
fi

echo "[INFO] A development server stopped normally; shutting down the other server."
