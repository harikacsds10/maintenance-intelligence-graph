"""AI Maintenance Copilot — OpenAI with rule-based fallback."""

from __future__ import annotations

import os
from typing import Any

from app.config import OPENAI_API_KEY


def answer_query(query: str, insights: dict[str, Any]) -> dict:
    api_key = os.environ.get("OPENAI_API_KEY") or OPENAI_API_KEY
    if api_key:
        try:
            return _openai_answer(query, insights, api_key)
        except Exception as e:
            return _fallback_answer(query, insights, error=str(e))
    return _fallback_answer(query, insights)


def _openai_answer(query: str, insights: dict, api_key: str) -> dict:
    from openai import OpenAI

    client = OpenAI(api_key=api_key)
    context = _build_context(insights)

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are the Maintenance Intelligence Copilot for a property management platform. "
                    "Answer using ONLY the provided operational data. Be concise, actionable, and cite "
                    "specific buildings, units, and metrics when relevant."
                ),
            },
            {"role": "user", "content": f"Data:\n{context}\n\nQuestion: {query}"},
        ],
        max_tokens=600,
        temperature=0.3,
    )
    text = response.choices[0].message.content or ""
    return {"answer": text, "source": "openai", "query": query}


def _build_context(insights: dict) -> str:
    kpis = insights.get("kpis", {})
    lines = [
        f"Portfolio Health: {kpis.get('portfolio_health_score')}",
        f"Work Orders: {kpis.get('total_work_orders')}",
        f"Repeat Rate: {kpis.get('repeat_maintenance_rate_pct')}%",
        f"HVAC change: {kpis.get('hvac_failure_change_pct')}%",
    ]
    for b in insights.get("building_risks", [])[:5]:
        lines.append(f"Building {b['label']} risk={b['risk_score']} orders={b['total_orders']}")
    for u in insights.get("unit_risk_predictions", [])[:8]:
        lines.append(
            f"Unit {u['unit_id']} risk={u['risk_score']}% predicted={u['predicted_issue']}"
        )
    for r in insights.get("recommendations", [])[:5]:
        lines.append(f"Rec: {r['action']}")
    for rc in insights.get("graph", {}).get("root_causes", [])[:3]:
        lines.append(f"Root cause: {rc['root_cause']} → {rc['downstream_issues']}")
    return "\n".join(lines)


def _fallback_answer(query: str, insights: dict, error: str | None = None) -> dict:
    q = query.lower()
    kpis = insights.get("kpis", {})
    parts = []

    if any(w in q for w in ("risk", "highest", "properties", "portfolio")):
        health = kpis.get("portfolio_health_score", 0)
        parts.append(f"Portfolio Health Score: **{health}/100**.")
        for b in insights.get("building_risks", [])[:3]:
            parts.append(
                f"- {b['property_id']} {b['label']}: risk score {b['risk_score']}, "
                f"{b['total_orders']} work orders, {b['hvac_pct']}% HVAC-related."
            )
        units = insights.get("high_risk_summary", {}).get("units_at_risk", 0)
        parts.append(f"{units} units flagged with elevated 60-day failure risk.")

    elif "building c" in q or "hvac" in q:
        bld = next(
            (b for b in insights.get("building_risks", []) if "BLD-C" in b["building_id"]),
            insights.get("building_risks", [{}])[0],
        )
        hvac_pct = kpis.get("hvac_failure_change_pct", 0)
        parts.append(
            f"HVAC failures are {'up' if hvac_pct > 0 else 'down'} {abs(hvac_pct):.0f}% vs prior quarter."
        )
        parts.append(
            f"{bld.get('label', 'Building')} ({bld.get('property_id', '')}) shows risk score "
            f"{bld.get('risk_score', 'N/A')} with {bld.get('hvac_pct', 0)}% HVAC ticket share."
        )
        chains = insights.get("graph", {}).get("root_causes", [])
        if chains:
            parts.append(
                f"Root cause pattern: {' → '.join(chains[0].get('chain_example', []))}"
            )

    elif any(w in q for w in ("prevent", "next month", "proactive", "recommend")):
        for r in insights.get("recommendations", [])[:4]:
            parts.append(f"- **[{r['priority'].upper()}]** {r['action']} — {r['rationale']}")

    elif any(w in q for w in ("recurring", "repeat", "pattern")):
        for ri in insights.get("recurring_issues", [])[:5]:
            parts.append(
                f"- {ri['issue_type']}: {ri['repeat_rate_pct']}% repeat rate, "
                f"{ri['affected_units']} units affected."
            )

    elif "why" in q or "explain" in q:
        summary = insights.get("high_risk_summary", {})
        parts.append(
            f"Portfolio health is {kpis.get('portfolio_health_score')}. "
            f"HVAC failures changed {kpis.get('hvac_failure_change_pct'):+.0f}%. "
            f"{summary.get('units_at_risk', 0)} units likely need maintenance next month."
        )
        for b in summary.get("elevated_buildings", [])[:2]:
            parts.append(f"Elevated: {b['label']} at {b['property_id']} (risk {b['risk_score']}).")
        rc = insights.get("graph", {}).get("root_causes", [])
        if rc:
            parts.append(f"Key chain: {' → '.join(rc[0]['chain_example'])}")

    else:
        parts.append(
            f"Portfolio has {kpis.get('total_work_orders', 0):,} work orders across "
            f"{kpis.get('total_units', 0)} units. Health score: {kpis.get('portfolio_health_score')}."
        )
        parts.append("Ask about risk, HVAC trends, preventative maintenance, or recurring issues.")

    answer = "\n\n".join(parts)
    result = {"answer": answer, "source": "rules", "query": query}
    if error:
        result["openai_error"] = error
    return result
