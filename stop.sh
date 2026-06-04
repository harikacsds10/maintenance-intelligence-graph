#!/usr/bin/env bash
ROOT="$(cd "$(dirname "$0")" && pwd)"

kill_port() {
  local port=$1
  local pids
  pids=$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)
  if [ -n "$pids" ]; then
    echo "→ Stopping process on port $port (pid $pids)"
    kill $pids 2>/dev/null || kill -9 $pids 2>/dev/null || true
    sleep 0.5
  fi
}

# Free default ports used by this project
kill_port 8001
kill_port 3000

# Stop any prior uvicorn/next from this project directory
pkill -f "$ROOT/backend.*uvicorn app.main:app" 2>/dev/null || true
pkill -f "$ROOT/frontend.*next dev" 2>/dev/null || true

echo "Stopped Maintenance Intelligence Graph services."
