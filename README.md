# Maintenance Intelligence Graph

Predictive maintenance & operational intelligence platform for property management.

Identifies recurring maintenance patterns, predicts unit-level failure risk, and recommends proactive interventions using graph analytics + machine learning over **100,000+ simulated work orders**.

## Quick start

```bash
cd ~/Documents/kawaii-budget/maintenance-intelligence-graph
chmod +x start.sh stop.sh
./start.sh
```

Open **http://127.0.0.1:3000**

First run generates synthetic data and trains models (~2–4 min). Subsequent starts load cached insights instantly.

## Demo scenario

1. Dashboard shows **Portfolio Health Score** and KPIs
2. Alert banner: HVAC failures up, Building B at risk, 14+ units flagged
3. Click **Explain Why** → AI Copilot explains patterns
4. **Intelligence Graph** → visualize issue chains & root causes
5. **Predictions** → XGBoost unit risk + Prophet forecast
6. **Recommendations** ranked by risk reduction & cost savings

## Architecture

| Layer | Stack |
|-------|-------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind, Recharts |
| Backend | FastAPI, Python 3.12, Pydantic |
| ML | XGBoost, Prophet, HDBSCAN, scikit-learn |
| Graph | NetworkX (PageRank, community detection, root-cause chains) |
| AI Copilot | OpenAI GPT-4o-mini (optional) + rule-based RAG fallback |

## API endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/dashboard` | KPIs, trends, building risks |
| `GET /api/predictions` | Unit risk scores, forecasts |
| `GET /api/graph` | Graph analytics & visualization |
| `GET /api/recommendations` | Proactive action items |
| `POST /api/copilot` | Natural language queries |
| `POST /api/pipeline/run` | Regenerate insights |

## Optional: OpenAI Copilot

```bash
export OPENAI_API_KEY=sk-...
./start.sh
```

Without an API key, the copilot uses a rule-based fallback with full access to cached intelligence.

## Deploy to Vercel

The **frontend** deploys to Vercel with bundled demo data (100K work orders, ML outputs). No Python backend required for the live demo.

### Option 1 — Vercel Dashboard (easiest)

1. Push the repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your repo
3. Set **Root Directory** to `maintenance-intelligence-graph/frontend`
4. Click **Deploy**

### Option 2 — Vercel CLI

```bash
cd ~/Documents/kawaii-budget/maintenance-intelligence-graph
chmod +x scripts/sync-vercel-data.sh
./scripts/sync-vercel-data.sh    # refresh bundled insights (optional)
cd frontend
npx vercel
```

### After regenerating ML data locally

```bash
./scripts/sync-vercel-data.sh   # copies backend/data/cache/insights.json → frontend
cd frontend && npx vercel --prod
```

### Optional Vercel env vars

| Variable | Purpose |
|----------|---------|
| `OPENAI_API_KEY` | GPT-powered copilot on Vercel |

Do **not** set `NEXT_PUBLIC_API_URL` on Vercel — the app uses built-in Next.js API routes with bundled data.

### Full stack (optional)

Deploy the Python backend separately on [Railway](https://railway.app) and set `NEXT_PUBLIC_API_URL` in Vercel to your Railway URL for live ML pipeline refresh.

## Regenerate data

```bash
cd backend
source .venv/bin/activate
python scripts/seed_demo_cache.py
```

## Project structure

```
maintenance-intelligence-graph/
├── backend/
│   ├── app/
│   │   ├── data/generate_work_orders.py   # 100K synthetic work orders
│   │   ├── pipeline/                      # ML + graph analytics
│   │   └── services/copilot.py            # AI assistant
│   └── scripts/seed_demo_cache.py
└── frontend/                              # Next.js dashboard
```

## Resume bullets

- Built an AI-powered predictive maintenance platform using Neo4j-style graph analytics, XGBoost, and NetworkX to identify recurring maintenance patterns across 100K+ simulated work orders and forecast unit-level failure risk
- Developed a Maintenance Intelligence Graph and AI Copilot using FastAPI, OpenAI, and Next.js, generating proactive maintenance recommendations that reduced simulated repeat maintenance events
