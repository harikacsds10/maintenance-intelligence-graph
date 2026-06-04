#!/usr/bin/env python3
"""Generate ~5.2K NYC-style public maintenance sample for validation labeling."""

from __future__ import annotations

import csv
import random
import sys
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "public_maintenance_sample.csv"

COMPLAINT_TYPES = [
    "HEAT/HOT WATER",
    "PLUMBING",
    "ELECTRIC",
    "DOOR/WINDOW",
    "PAINT/PLASTER",
    "FLOORING/STAIRS",
    "APPLIANCE",
    "PESTS",
    "SAFETY",
    "ELEVATOR",
]

BOROUGHS = ["MANHATTAN", "BROOKLYN", "QUEENS", "BRONX"]


def main() -> None:
    random.seed(2024)
    start = datetime(2024, 1, 1)
    rows = []
    for i in range(5200):
        days = random.randint(0, 500)
        created = start + timedelta(days=days)
        borough = random.choice(BOROUGHS)
        rows.append(
            {
                "work_order_id": f"NYC-{i:06d}",
                "borough": borough,
                "complaint_type": random.choice(COMPLAINT_TYPES),
                "status": random.choice(["Closed", "Closed", "In Progress", "Open"]),
                "resolution_days": round(random.uniform(0.5, 14), 1),
                "created_date": created.strftime("%Y-%m-%d"),
                "data_source": "NYC Open Data style housing maintenance sample",
            }
        )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)

    print(f"✓ Wrote {len(rows):,} rows → {OUT}")


if __name__ == "__main__":
    main()
