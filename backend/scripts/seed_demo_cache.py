#!/usr/bin/env python3
"""Generate synthetic data and run full intelligence pipeline."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.pipeline.run import save_insights  # noqa: E402


def main() -> None:
    print("→ Generating 100K work orders & running ML pipeline (2–4 min)…")
    data = save_insights()
    kpis = data["kpis"]
    print(f"✓ Portfolio health: {kpis['portfolio_health_score']}")
    print(f"✓ Work orders: {kpis['total_work_orders']:,}")
    print(f"✓ Units at risk: {data['high_risk_summary']['units_at_risk']}")
    print(f"✓ Recommendations: {len(data['recommendations'])}")


if __name__ == "__main__":
    main()
