"""Orchestrate full intelligence pipeline and cache results."""

from __future__ import annotations

import json
from datetime import datetime, timezone

import pandas as pd

from app.config import CACHE_DIR, INSIGHTS_JSON, RAW_CSV
from app.data.generate_work_orders import generate, save
from app.pipeline.cluster import detect_issue_clusters, detect_recurring_issues
from app.pipeline.forecast import forecast_volume, monthly_volume
from app.pipeline.graph import build_graph, building_risk_scores, graph_insights
from app.pipeline.predict import predict_unit_risk
from app.pipeline.recommendations import generate_recommendations, technician_metrics


def load_or_create_data() -> pd.DataFrame:
    if not RAW_CSV.exists():
        save()
    df = pd.read_csv(RAW_CSV)
    df["created_at"] = pd.to_datetime(df["created_at"])
    return df


def _portfolio_kpis(df: pd.DataFrame) -> dict:
    total = len(df)
    units = df["unit_id"].nunique()
    repeat = df.groupby(["unit_id", "issue_type"]).size()
    repeat_rate = (repeat >= 2).sum() / max(len(repeat), 1) * 100

    recent = df[df["created_at"] >= df["created_at"].max() - pd.Timedelta(days=90)]
    prior = df[
        (df["created_at"] >= df["created_at"].max() - pd.Timedelta(days=180))
        & (df["created_at"] < df["created_at"].max() - pd.Timedelta(days=90))
    ]
    vol_change = (len(recent) - len(prior)) / max(len(prior), 1) * 100

    hvac_recent = (recent["issue_type"] == "HVAC Failure").sum()
    hvac_prior = (prior["issue_type"] == "HVAC Failure").sum()
    hvac_change = (hvac_recent - hvac_prior) / max(hvac_prior, 1) * 100

    avg_resolution = df["resolution_hours"].mean()
    cost_per_unit = df["cost"].sum() / max(units, 1)
    open_backlog = int((df["resolution_hours"] > 48).sum() * 0.08)

    health = max(
        0,
        min(
            100,
            100
            - repeat_rate * 0.5
            - max(0, vol_change) * 0.2
            - max(0, hvac_change) * 0.15,
        ),
    )

    return {
        "portfolio_health_score": round(health, 0),
        "total_work_orders": total,
        "total_units": units,
        "total_properties": df["property_id"].nunique(),
        "repeat_maintenance_rate_pct": round(repeat_rate, 1),
        "avg_resolution_hours": round(float(avg_resolution), 1),
        "cost_per_unit": round(float(cost_per_unit), 2),
        "work_order_backlog": open_backlog,
        "volume_change_pct": round(vol_change, 1),
        "hvac_failure_change_pct": round(hvac_change, 1),
        "total_maintenance_cost": round(float(df["cost"].sum()), 2),
    }


def build_insights() -> dict:
    df = load_or_create_data()

    unit_risks, feature_importance = predict_unit_risk(df)
    recurring = detect_recurring_issues(df)
    clusters = detect_issue_clusters(df)
    forecast = forecast_volume(df)
    monthly = monthly_volume(df)

    G = build_graph(df)
    graph = graph_insights(G)
    building_risks = building_risk_scores(df)

    recommendations = generate_recommendations(
        df, unit_risks, building_risks, recurring, graph["root_causes"], forecast
    )
    tech_metrics = technician_metrics(df)

    issue_volume = df["issue_type"].value_counts().head(10).reset_index()
    issue_volume.columns = ["issue", "count"]

    monthly_trend = [
        {"month": r.ds.strftime("%Y-%m"), "volume": int(r.volume), "cost": round(float(r.total_cost), 0)}
        for r in monthly.tail(24).itertuples()
    ]

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "kpis": _portfolio_kpis(df),
        "unit_risk_predictions": unit_risks,
        "feature_importance": feature_importance,
        "recurring_issues": recurring,
        "issue_clusters": clusters,
        "volume_forecast": forecast,
        "monthly_trend": monthly_trend,
        "issue_breakdown": [
            {"issue": row["issue"], "count": int(row["count"])}
            for _, row in issue_volume.iterrows()
        ],
        "building_risks": building_risks,
        "graph": graph,
        "recommendations": recommendations,
        "technician_metrics": tech_metrics,
        "high_risk_summary": {
            "units_at_risk": len([u for u in unit_risks if u["risk_score"] >= 60]),
            "elevated_buildings": [b for b in building_risks if b["risk_score"] >= 55][:5],
            "top_predicted_issue": unit_risks[0]["predicted_issue"] if unit_risks else None,
        },
    }


def save_insights() -> dict:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    data = build_insights()
    INSIGHTS_JSON.write_text(json.dumps(data, indent=2, default=str))
    return data


def load_insights() -> dict | None:
    if not INSIGHTS_JSON.exists():
        return None
    return json.loads(INSIGHTS_JSON.read_text())
