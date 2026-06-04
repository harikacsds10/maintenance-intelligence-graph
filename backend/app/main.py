from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import INSIGHTS_JSON, ROOT
from app.pipeline.run import load_insights, save_insights
from app.services.copilot import answer_query


def _ensure_cache() -> None:
    if INSIGHTS_JSON.exists():
        return
    import subprocess
    import sys

    script = ROOT / "scripts" / "seed_demo_cache.py"
    subprocess.run([sys.executable, str(script)], cwd=str(ROOT), check=False)


@asynccontextmanager
async def lifespan(app: FastAPI):
    _ensure_cache()
    yield


app = FastAPI(
    title="Maintenance Intelligence Graph API",
    description="Predictive maintenance & operational intelligence for property management",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CopilotRequest(BaseModel):
    query: str


@app.get("/health")
def health():
    return {"status": "ok", "cached": INSIGHTS_JSON.exists()}


@app.get("/api/insights")
def get_insights():
    data = load_insights()
    if data is None:
        raise HTTPException(
            404,
            detail="No cached insights. POST /api/pipeline/run first.",
        )
    return data


@app.get("/api/dashboard")
def get_dashboard():
    data = load_insights()
    if not data:
        raise HTTPException(404, detail="Run pipeline first.")
    return {
        "kpis": data["kpis"],
        "monthly_trend": data["monthly_trend"],
        "issue_breakdown": data["issue_breakdown"],
        "building_risks": data["building_risks"],
        "high_risk_summary": data["high_risk_summary"],
        "technician_metrics": data["technician_metrics"],
        "generated_at": data["generated_at"],
    }


@app.get("/api/predictions")
def get_predictions():
    data = load_insights()
    if not data:
        raise HTTPException(404, detail="Run pipeline first.")
    return {
        "unit_risks": data["unit_risk_predictions"],
        "feature_importance": data.get("feature_importance", {}),
        "volume_forecast": data["volume_forecast"],
    }


@app.get("/api/graph")
def get_graph():
    data = load_insights()
    if not data:
        raise HTTPException(404, detail="Run pipeline first.")
    return data["graph"]


@app.get("/api/recommendations")
def get_recommendations():
    data = load_insights()
    if not data:
        raise HTTPException(404, detail="Run pipeline first.")
    return {
        "recommendations": data["recommendations"],
        "recurring_issues": data["recurring_issues"],
        "issue_clusters": data["issue_clusters"],
    }


@app.post("/api/copilot")
def copilot(req: CopilotRequest):
    data = load_insights()
    if not data:
        raise HTTPException(404, detail="Run pipeline first.")
    return answer_query(req.query, data)


@app.post("/api/pipeline/run")
def run_pipeline():
    return save_insights()
