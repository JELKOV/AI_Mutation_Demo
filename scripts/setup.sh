#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"

require_command() {
  local name="$1"
  local guidance="$2"
  if ! command -v "$name" >/dev/null 2>&1; then
    echo "[FAIL] Required command '$name' was not found. $guidance" >&2
    exit 1
  fi
}

require_command node "Install Node.js 20 or newer."
require_command npm "Install npm with Node.js."
require_command uv "Install uv for the Windows backend environment."
require_command wsl.exe "Install WSL2 and an Ubuntu distribution."
require_command cygpath "Run this script from Git Bash on Windows."
require_command netstat "Use the netstat included with Windows."

NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [[ ! "$NODE_MAJOR" =~ ^[0-9]+$ ]] || ((NODE_MAJOR < 20)); then
  echo "[FAIL] Node.js 20 or newer is required. Current version: $(node --version)" >&2
  exit 1
fi

if netstat -ano 2>/dev/null | awk '$2 ~ /:4173$/ && $4 ~ /^LISTENING/ { found = 1 } END { exit found ? 0 : 1 }'; then
  echo "[FAIL] The presentation UI is still running on port 4173." >&2
  echo "[NEXT] Press Ctrl+C in the terminal running ./scripts/start.sh, then retry setup." >&2
  exit 1
fi

echo "[1/3] Installing frontend dependencies with npm ci"
if ! (
  cd "$ROOT_DIR/frontend"
  npm ci
); then
  echo "[FAIL] Frontend install failed. Stop any running Vite/Node process for this repository and retry." >&2
  exit 1
fi

echo "[2/3] Installing backend dependencies with uv"
(
  cd "$ROOT_DIR/backend"
  uv sync --locked --extra dev
)

echo "[3/3] Preparing the cached Mutmut environment in WSL"
"$ROOT_DIR/scripts/run-mutmut-wsl.sh" --prepare-only

echo "[PASS] Setup completed."
echo "[NEXT] Run ./scripts/test.sh"
