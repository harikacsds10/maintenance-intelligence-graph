#!/usr/bin/env bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

port_free() {
  ! lsof -iTCP:"$1" -sTCP:LISTEN -t >/dev/null 2>&1
}

find_port() {
  local port=$1
  while ! port_free "$port"; do
    port=$((port + 1))
  done
  echo "$port"
}

# Stop leftover processes from a previous run
"$ROOT/stop.sh" 2>/dev/null || true

# Backend setup
cd "$ROOT/backend"
if [ ! -d .venv ]; then
  echo "→ Creating Python virtual environment…"
  python3 -m venv .venv
fi
source .venv/bin/activate

if ! python -c "import fastapi" 2>/dev/null; then
  echo "→ Installing backend dependencies (first run, ~2 min)…"
  pip install -q -r requirements.txt
fi

if [ ! -f data/cache/insights.json ]; then
  echo "→ Generating 100K work orders & running ML pipeline (2–4 min)…"
  MPLCONFIGDIR=/tmp/matplotlib python scripts/seed_demo_cache.py
fi

API_PORT=$(find_port 8001)
WEB_PORT=$(find_port 3000)

echo "→ Starting API on http://127.0.0.1:${API_PORT}"
MPLCONFIGDIR=/tmp/matplotlib uvicorn app.main:app --host 127.0.0.1 --port "$API_PORT" &
API_PID=$!
sleep 1

if ! kill -0 "$API_PID" 2>/dev/null; then
  echo "✗ API failed to start. Try: ./stop.sh && ./start.sh"
  exit 1
fi

cd "$ROOT/frontend"
if [ ! -d node_modules ]; then
  echo "→ Installing frontend dependencies…"
  npm install
fi

export NEXT_PUBLIC_API_URL="http://127.0.0.1:${API_PORT}"

echo ""
echo "Maintenance Intelligence Graph"
echo "  Dashboard:  http://127.0.0.1:${WEB_PORT}"
echo "  API docs:   http://127.0.0.1:${API_PORT}/docs"
echo ""

NEXT_PUBLIC_API_URL="$NEXT_PUBLIC_API_URL" npm run dev -- -p "$WEB_PORT" &
WEB_PID=$!

trap "kill $API_PID $WEB_PID 2>/dev/null; exit" EXIT INT TERM
wait
