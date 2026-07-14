#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
BACKEND_DIR="$ROOT_DIR/backend"
WSL_DISTRIBUTION="${WSL_DISTRIBUTION:-Ubuntu}"
WSL_USER="${WSL_USER:-root}"
MUTMUT_VERSION="${MUTMUT_VERSION:-3.6.0}"
PREPARE_ONLY=0

usage() {
  cat <<'EOF'
Usage: ./scripts/run-mutmut-wsl.sh [options]

Options:
  --distribution NAME  WSL distribution (default: $WSL_DISTRIBUTION or Ubuntu)
  --user NAME          WSL user (default: $WSL_USER or root)
  --prepare-only       Prepare the cached WSL environment without running mutants
  -h, --help           Show this help
EOF
}

while (($# > 0)); do
  case "$1" in
    --distribution)
      [[ $# -ge 2 ]] || { echo "[FAIL] --distribution requires a value." >&2; exit 2; }
      WSL_DISTRIBUTION="$2"
      shift 2
      ;;
    --user)
      [[ $# -ge 2 ]] || { echo "[FAIL] --user requires a value." >&2; exit 2; }
      WSL_USER="$2"
      shift 2
      ;;
    --prepare-only)
      PREPARE_ONLY=1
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

command -v wsl.exe >/dev/null 2>&1 || {
  echo "[FAIL] wsl.exe was not found. Install WSL2 and an Ubuntu distribution." >&2
  exit 1
}

command -v cygpath >/dev/null 2>&1 || {
  echo "[FAIL] cygpath was not found. Run this script from Git Bash on Windows." >&2
  exit 1
}

[[ -f "$BACKEND_DIR/pyproject.toml" ]] || {
  echo "[FAIL] Backend project was not found: $BACKEND_DIR" >&2
  exit 1
}

wsl_exec() {
  MSYS_NO_PATHCONV=1 wsl.exe \
    -d "$WSL_DISTRIBUTION" \
    -u "$WSL_USER" \
    -- "$@"
}

wsl_bash() {
  local script="$1"
  shift
  printf '%s\n' "$script" | \
    MSYS_NO_PATHCONV=1 wsl.exe \
      -d "$WSL_DISTRIBUTION" \
      -u "$WSL_USER" \
      -- env "$@" bash -s
}

WINDOWS_ROOT="$(cygpath -m "$ROOT_DIR")"
if ! WSL_ROOT="$(wsl_exec wslpath -a "$WINDOWS_ROOT" 2>/dev/null)"; then
  echo "[FAIL] Could not resolve the repository in WSL distribution '$WSL_DISTRIBUTION' as user '$WSL_USER'." >&2
  exit 1
fi
WSL_ROOT="${WSL_ROOT//$'\r'/}"

if ! WSL_HOME="$(wsl_bash 'printf "%s" "$HOME"')"; then
  echo "[FAIL] Could not resolve HOME in WSL." >&2
  exit 1
fi
WSL_HOME="${WSL_HOME//$'\r'/}"
WSL_BACKEND="$WSL_ROOT/backend"
WSL_VENV="$WSL_HOME/.cache/admarket-mutation-demo/mutmut-$MUTMUT_VERSION"

echo "[1/3] Preparing Mutmut $MUTMUT_VERSION in $WSL_DISTRIBUTION as $WSL_USER"
wsl_bash '
set -euo pipefail
backend_dir=$ADMARKET_BACKEND_DIR
venv_dir=$ADMARKET_VENV_DIR
mutmut_version=$ADMARKET_MUTMUT_VERSION

if [[ -z "$backend_dir" || -z "$venv_dir" || -z "$mutmut_version" ]]; then
  echo "[FAIL] WSL preparation paths were not passed correctly." >&2
  env | grep "^ADMARKET_" >&2 || true
  exit 1
fi

command -v python3 >/dev/null 2>&1 || {
  echo "[FAIL] python3 is required inside WSL." >&2
  exit 1
}

if [[ ! -x "$venv_dir/bin/python" ]] \
  || ! "$venv_dir/bin/python" -m pip --version >/dev/null 2>&1; then
  rm -rf -- "$venv_dir"
  mkdir -p "$(dirname "$venv_dir")"
  if ! python3 -m venv "$venv_dir"; then
    echo "[FAIL] Could not create a WSL venv. Install the distribution python3-venv package." >&2
    exit 1
  fi
fi

"$venv_dir/bin/python" -m pip install \
  --disable-pip-version-check \
  --quiet \
  --editable "${backend_dir}[dev]" \
  "mutmut==${mutmut_version}"
' \
  "ADMARKET_BACKEND_DIR=$WSL_BACKEND" \
  "ADMARKET_VENV_DIR=$WSL_VENV" \
  "ADMARKET_MUTMUT_VERSION=$MUTMUT_VERSION"

if ((PREPARE_ONLY == 1)); then
  echo "[PASS] WSL Mutmut environment is ready: $WSL_VENV"
  exit 0
fi

echo "[2/3] Running the backend pytest baseline and Mutmut"
wsl_bash '
set -euo pipefail
backend_dir=$ADMARKET_BACKEND_DIR
venv_dir=$ADMARKET_VENV_DIR

if [[ -z "$backend_dir" || -z "$venv_dir" ]]; then
  echo "[FAIL] WSL execution paths were not passed correctly." >&2
  exit 1
fi

cd "$backend_dir"
"$venv_dir/bin/python" -m pytest -q
"$venv_dir/bin/python" -m mutmut run
"$venv_dir/bin/python" -m mutmut results --all true
"$venv_dir/bin/python" -m mutmut export-cicd-stats
' \
  "ADMARKET_BACKEND_DIR=$WSL_BACKEND" \
  "ADMARKET_VENV_DIR=$WSL_VENV"

STATS_PATH="$BACKEND_DIR/mutants/mutmut-cicd-stats.json"
[[ -f "$STATS_PATH" ]] || {
  echo "[FAIL] Mutmut did not create the expected statistics file: $STATS_PATH" >&2
  exit 1
}

echo "[3/3] Mutmut statistics created"
echo "[PASS] $STATS_PATH"
echo "[INFO] The backend/mutants cache was preserved for incremental runs."
