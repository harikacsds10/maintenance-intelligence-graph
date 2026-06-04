# Maintenance Intelligence Graph

**Live demo:** `https://YOUR-APP.vercel.app` ← replace after deploy

Predictive maintenance & operational intelligence for property management — mission control for building operations.

Analyzes **100,000+ simulated work orders** with XGBoost risk scoring, Prophet forecasting, graph analytics (PageRank, root-cause chains), and an AI Operations Copilot.

```mermaid
flowchart LR
  subgraph data [Data Layer]
    WO[100K Work Orders]
    CSV[(CSV + insights.json)]
  end
  subgraph ml [ML Pipeline]
    XGB[XGBoost Risk]
    PRO[Prophet Forecast]
    HDB[HDBSCAN Clusters]
    NX[NetworkX Graph]
  end
  subgraph app [Application]
    API[FastAPI / Next API Routes]
    UI[Next.js Dashboard]
    COP[AI Copilot]
  end
  WO --> CSV
  CSV --> XGB & PRO & HDB & NX
  XGB & PRO & HDB & NX --> API
  API --> UI & COP
```

## Quick start (local)

```bash
cd ~/Documents/kawaii-budget/maintenance-intelligence-graph
chmod +x start.sh stop.sh scripts/sync-vercel-data.sh
./start.sh
```

Open **http://127.0.0.1:3000**

First run generates data (~2–4 min). Later runs use cache.

## Deploy to Vercel (recommended for portfolio)

1. Push to GitHub  
2. [vercel.com/new](https://vercel.com/new) → Import repo  
3. **Root Directory:** `maintenance-intelligence-graph/frontend`  
4. Deploy — **do not** set `NEXT_PUBLIC_API_URL`  
5. Optional: `OPENAI_API_KEY` for GPT copilot  

```bash
./scripts/sync-vercel-data.sh   # refresh bundled data before push
git add frontend/src/data/insights.json && git push
```

## Deploy backend to Railway (optional)

1. New Railway project → deploy from `maintenance-intelligence-graph/backend`  
2. Uses `Dockerfile` + `railway.toml`  
3. Set `OPENAI_API_KEY` on Railway  
4. On Vercel, set `NEXT_PUBLIC_API_URL` = your Railway URL for live ML refresh  

## Features

| Feature | Description |
|---------|-------------|
| **Mission Control** | Animated portfolio health, AI insight chips, alert banner |
| **Risk Heat Map** | Weather-radar tiles + unit drill-down modal |
| **Intelligence Graph** | Click nodes to illuminate relationships, fullscreen mode |
| **Forecast** | Prophet chart + XGBoost feature importance |
| **AI Copilot** | Floating panel, citations, “Explain Why” integration |
| **Recommendations** | Analysis / impact / schedule modals |

## Architecture

| Layer | Stack |
|-------|-------|
| Frontend | Next.js 16, React 19, Tailwind, Framer Motion, Recharts |
| API (Vercel) | Next.js Route Handlers + bundled `insights.json` |
| Backend (local/Railway) | FastAPI, XGBoost, Prophet, HDBSCAN, NetworkX |
| Graph DB (optional) | Neo4j Aura via `neo4j_sync.py` |
| AI | OpenAI GPT-4o-mini + rule-based RAG fallback |

## Scripts

| Command | Purpose |
|---------|---------|
| `./start.sh` | Local frontend + FastAPI |
| `./stop.sh` | Stop services |
| `./scripts/sync-vercel-data.sh` | Copy ML cache → frontend for Vercel |
| `cd frontend && npm test` | Validate bundled insights |

## API endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/dashboard` | KPIs, trends, building risks |
| `GET /api/insights` | Full intelligence payload |
| `GET /api/graph` | Graph visualization data |
| `POST /api/copilot` | Natural language + citations |

## Project structure

```
maintenance-intelligence-graph/
├── frontend/          # Next.js (deploy to Vercel)
│   └── src/data/insights.json
├── backend/           # FastAPI ML pipeline (Railway/local)
├── scripts/
├── docs/
└── .github/workflows/ci.yml
```

## Resume bullets

- Built an AI-powered predictive maintenance platform using graph analytics, XGBoost, and NetworkX across 100K+ simulated work orders with unit-level failure risk forecasting  
- Developed a Maintenance Intelligence Graph and Operations Copilot with FastAPI, OpenAI, and Next.js; deployed production demo on Vercel with proactive maintenance recommendations  

## License

MIT — see [LICENSE](LICENSE)
