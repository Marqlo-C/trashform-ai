#!/usr/bin/env bash
# Set up a virtual environment, install dependencies, and start Trashform.
set -euo pipefail
cd "$(dirname "$0")"

PYTHON=${PYTHON:-python3}

if [ ! -d .venv ]; then
  echo "Creating virtual environment..."
  "$PYTHON" -m venv .venv
fi
# shellcheck disable=SC1091
source .venv/bin/activate

echo "Installing dependencies..."
pip install --quiet -r requirements.txt

if [ -z "${CLAUDE_API_KEY:-}" ] && [ ! -f .env ]; then
  read -r -p "Claude API key (Enter to skip): " api_key
  if [ -n "$api_key" ]; then
    echo "CLAUDE_API_KEY=$api_key" > .env
    echo "Saved key to .env"
  else
    echo "No key set: recycling-center lookups and tips will be disabled."
  fi
fi

needs_build() {
  [ ! -f frontend/dist/index.html ] && return 0
  # Rebuild when any frontend source is newer than the last build
  [ -n "$(find frontend/src frontend/index.html frontend/public -newer frontend/dist/index.html -print -quit)" ]
}

if needs_build; then
  if ! command -v npm >/dev/null; then
    echo "Node.js (npm) is needed to build the frontend: https://nodejs.org" >&2
    exit 1
  fi
  echo "Building the frontend..."
  (
    cd frontend
    [ -d node_modules ] || npm ci --no-audit --no-fund
    npm run build
  )
fi

echo "Starting Trashform at http://localhost:${PORT:-9000}"
exec python backend/run.py
