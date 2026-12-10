#!/usr/bin/env bash
# Build the frontend if needed, then serve Trashform at http://localhost:9000.
# Classification runs in your browser; Python only serves the Claude API.
set -euo pipefail
cd "$(dirname "$0")"

needs_build() {
  [ ! -f frontend/dist/index.html ] && return 0
  [ -n "$(find frontend/src frontend/index.html frontend/public frontend/package-lock.json shared -newer frontend/dist/index.html -print -quit)" ]
}

if ! command -v npm >/dev/null; then
  echo "Node.js (npm) is needed: https://nodejs.org" >&2
  exit 1
fi

if needs_build; then
  echo "Building the frontend..."
  (
    cd frontend
    if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
      npm ci --no-audit --no-fund
    fi
    npm run build
  )
fi

# Claude is optional: install its client only if a key is configured.
if [ -n "${CLAUDE_API_KEY:-}" ] || grep -qs '^CLAUDE_API_KEY=.' .env; then
  PYTHON=${PYTHON:-python3}
  [ -d .venv ] || "$PYTHON" -m venv .venv
  .venv/bin/pip install --quiet -r requirements.txt
  exec .venv/bin/python scripts/serve.py
fi
exec python3 scripts/serve.py
