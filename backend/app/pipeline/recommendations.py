"""Generate ranked operational recommendations."""

from __future__ import annotations

import pandas as pd


def generate_recommendations(
    df: pd.DataFrame,
    unit_risks: list[dict],
    building_risks: list[dict],
    recurring: list[dict],
    root_causes: list[dict],
    forecast: dict,
) -> list[dict]:
    recs = []

    for b in building_risks[:3]:
        if b["risk_score"] >= 50:
            recs.append(
                {
                    "id": f"rec-bld-{b['building_id']}",
                    "priority": "high" if b["risk_score"] >= 70 else "medium",
                    "action": f"Inspect HVAC systems in {b['label']} ({b['property_id']})",
                    "rationale": f"Elevated risk score ({b['risk_score']}) with {b['hvac_pct']}% HVAC-related tickets",
                    "risk_reduction": round(b["risk_score"] * 0.4, 1),
                    "estimated_savings": round(b["avg_cost"] * 12, 0),
                    "category": "preventative",
                }
            )

    high_risk_units = [u for u in unit_risks if u["risk_score"] >= 65]
    if len(high_risk_units) >= 3:
        unit_range = f"{high_risk_units[0]['unit_id'].split('-')[-1]}–{high_risk_units[2]['unit_id'].split('-')[-1]}"
        issue = high_risk_units[0]["predicted_issue"]
        recs.append(
            {
                "id": "rec-units-water-heater",
                "priority": "high",
                "action": f"Replace or service {issue.lower()} equipment in units {unit_range}",
                "rationale": f"{len(high_risk_units)} units show >65% predicted failure risk in next 60 days",
                "risk_reduction": 28.5,
                "estimated_savings": 18500,
                "category": "equipment",
            }
        )

    for rc in root_causes[:2]:
        chain = " → ".join(rc.get("chain_example", [])[:4])
        recs.append(
            {
                "id": f"rec-root-{rc['root_cause'][:20]}",
                "priority": "medium",
                "action": f"Address root cause: {rc['root_cause']} across affected portfolio",
                "rationale": f"Issue chain detected: {chain}",
                "risk_reduction": rc["impact_score"] * 4,
                "estimated_savings": 12000,
                "category": "root_cause",
            }
        )

    for r in recurring[:2]:
        if r["repeat_rate_pct"] >= 25:
            recs.append(
                {
                    "id": f"rec-repeat-{r['issue_type'][:15]}",
                    "priority": "medium",
                    "action": f"Launch recurring-issue program for {r['issue_type']}",
                    "rationale": f"{r['repeat_rate_pct']}% repeat rate across {r['affected_units']} units",
                    "risk_reduction": r["repeat_rate_pct"] * 0.5,
                    "estimated_savings": r["total_occurrences"] * 85,
                    "category": "process",
                }
            )

    trend = forecast.get("trend_pct", 0)
    if trend > 10:
        peak = ", ".join(forecast.get("seasonal_peak_months", ["summer"]))
        recs.append(
            {
                "id": "rec-seasonal",
                "priority": "high",
                "action": f"Schedule preventative maintenance before {peak} seasonal spike",
                "rationale": f"Forecast shows {trend}% volume increase; proactive scheduling reduces emergency calls",
                "risk_reduction": 22.0,
                "estimated_savings": 24000,
                "category": "seasonal",
            }
        )

    recs.sort(key=lambda x: (-{"high": 3, "medium": 2, "low": 1}[x["priority"]], -x["risk_reduction"]))
    return recs[:10]


def technician_metrics(df: pd.DataFrame) -> list[dict]:
    stats = df.groupby("technician").agg(
        jobs=("work_order_id", "count"),
        avg_resolution=("resolution_hours", "mean"),
        avg_satisfaction=("resident_satisfaction", "mean"),
        avg_cost=("cost", "mean"),
    ).reset_index()
    stats.sort_values("jobs", ascending=False, inplace=True)
    return [
        {
            "technician": row["technician"],
            "jobs_completed": int(row["jobs"]),
            "avg_resolution_hours": round(float(row["avg_resolution"]), 1),
            "avg_satisfaction": round(float(row["avg_satisfaction"]), 2),
            "avg_cost": round(float(row["avg_cost"]), 2),
        }
        for _, row in stats.head(12).iterrows()
    ]
