#!/usr/bin/env bash
# Copy ML pipeline output into the frontend for Vercel static demo deploy.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/backend/data/cache/insights.json"
DST="$ROOT/frontend/src/data/insights.json"

if [ ! -f "$SRC" ]; then
  echo "→ No cache found. Running backend seed first…"
  cd "$ROOT/backend"
  source .venv/bin/activate 2>/dev/null || python3 -m venv .venv && source .venv/bin/activate
  pip install -q -r requirements.txt
  MPLCONFIGDIR=/tmp/matplotlib python scripts/seed_demo_cache.py
fi

mkdir -p "$(dirname "$DST")"
cp "$SRC" "$DST"
META_SRC="$ROOT/frontend/src/data/data_meta.json"
echo "✓ Synced insights.json → frontend/src/data/insights.json ($(wc -c < "$DST" | tr -d ' ') bytes)"
echo "✓ data_meta.json included for validation banner"
