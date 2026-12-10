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

echo "Starting Trashform at http://localhost:${PORT:-9000}"
exec python backend/run.py
