"""Generate 100K+ synthetic maintenance work orders with realistic patterns."""

from __future__ import annotations

import random
import uuid
from datetime import datetime, timedelta

import numpy as np
import pandas as pd
from faker import Faker

from app.config import (
    BUILDINGS_PER_PROPERTY,
    ISSUE_CHAINS,
    ISSUE_EQUIPMENT,
    ISSUE_TYPES,
    NUM_PROPERTIES,
    NUM_WORK_ORDERS,
    RAW_CSV,
    UNITS_PER_BUILDING,
)

fake = Faker()
Faker.seed(42)
random.seed(42)
np.random.seed(42)


def _build_hierarchy() -> dict:
    properties = []
    buildings = []
    units = []
    technicians = [fake.name() for _ in range(45)]

    for p_idx in range(NUM_PROPERTIES):
        prop_id = f"PROP-{p_idx + 1:03d}"
        prop_name = fake.company() + " Apartments"
        prop_age = random.randint(5, 45)
        properties.append({"property_id": prop_id, "name": prop_name, "age_years": prop_age})

        n_buildings = random.randint(*BUILDINGS_PER_PROPERTY)
        for b_idx in range(n_buildings):
            bld_id = f"{prop_id}-BLD-{chr(65 + b_idx)}"
            bld_age = max(3, prop_age - random.randint(0, 8))
            buildings.append(
                {
                    "building_id": bld_id,
                    "property_id": prop_id,
                    "name": f"Building {chr(65 + b_idx)}",
                    "age_years": bld_age,
                }
            )
            n_units = random.randint(*UNITS_PER_BUILDING)
            for u_idx in range(1, n_units + 1):
                units.append(
                    {
                        "unit_id": f"{bld_id}-U{u_idx:03d}",
                        "building_id": bld_id,
                        "property_id": prop_id,
                        "floor": (u_idx - 1) // 10 + 1,
                        "age_years": max(1, bld_age - random.randint(0, 3)),
                    }
                )

    return {"properties": properties, "buildings": buildings, "units": units, "technicians": technicians}


def _seasonal_weight(month: int, issue: str) -> float:
    hvac_issues = {"HVAC Failure", "Temperature Complaint"}
    plumbing_issues = {"Pipe Corrosion", "Plumbing Leak", "Minor Leak", "Drain Clog"}
    if issue in hvac_issues:
        return 1.8 if month in (6, 7, 8, 12, 1, 2) else 0.7
    if issue in plumbing_issues:
        return 1.5 if month in (11, 12, 1, 2, 3) else 0.85
    return 1.0


def _pick_issue(base_issues: list[str] | None = None) -> str:
    if base_issues:
        return random.choice(base_issues)
    weights = []
    month = random.randint(1, 12)
    for issue in ISSUE_TYPES:
        w = _seasonal_weight(month, issue)
        if issue in ("Pipe Corrosion", "HVAC Failure", "Water Heater Failure"):
            w *= 1.3
        weights.append(w)
    return random.choices(ISSUE_TYPES, weights=weights, k=1)[0]


def generate() -> tuple[pd.DataFrame, dict]:
    hierarchy = _build_hierarchy()
    units = hierarchy["units"]
    unit_map = {u["unit_id"]: u for u in units}
    building_map = {b["building_id"]: b for b in hierarchy["buildings"]}

    start = datetime(2021, 1, 1)
    end = datetime(2025, 6, 1)
    span_days = (end - start).days

    rows = []
    unit_last_issue: dict[str, tuple[str, datetime]] = {}

    for _ in range(NUM_WORK_ORDERS):
        unit = random.choice(units)
        unit_id = unit["unit_id"]
        bld = building_map[unit["building_id"]]

        # Recurrence: 22% chance follow-up from prior issue chain
        issue = _pick_issue()
        if unit_id in unit_last_issue and random.random() < 0.22:
            prev_issue, prev_date = unit_last_issue[unit_id]
            chain = ISSUE_CHAINS.get(prev_issue, [])
            if chain and (datetime.now() - prev_date).days > 14:
                issue = random.choice(chain)

        days_offset = random.randint(0, span_days)
        created = start + timedelta(days=days_offset, hours=random.randint(8, 20))
        month = created.month

        # Building risk multiplier for demo hotspots
        risk_mult = 1.0
        if bld["name"] == "Building B" and bld["property_id"] == "PROP-002":
            risk_mult = 2.1
        if random.random() < 0.08 * risk_mult and issue == "HVAC Failure":
            issue = "HVAC Failure"

        resolution_hours = max(2, int(np.random.lognormal(2.8, 0.6)))
        cost = round(float(np.random.lognormal(5.2, 0.75)), 2)
        if issue in ("HVAC Failure", "Water Heater Failure", "Roof Leak"):
            cost *= random.uniform(1.5, 3.0)

        satisfaction = max(1, min(5, int(np.random.normal(3.8, 0.9))))

        rows.append(
            {
                "work_order_id": str(uuid.uuid4())[:8].upper(),
                "unit_id": unit_id,
                "building_id": unit["building_id"],
                "property_id": unit["property_id"],
                "issue_type": issue,
                "equipment_type": ISSUE_EQUIPMENT.get(issue, "Appliance"),
                "technician": random.choice(hierarchy["technicians"]),
                "resolution_hours": resolution_hours,
                "cost": cost,
                "created_at": created.isoformat(),
                "month": month,
                "resident_satisfaction": satisfaction,
                "unit_age_years": unit["age_years"],
                "building_age_years": bld["age_years"],
            }
        )
        unit_last_issue[unit_id] = (issue, created)

    df = pd.DataFrame(rows)
    df["created_at"] = pd.to_datetime(df["created_at"])
    return df, hierarchy


def save() -> tuple[pd.DataFrame, dict]:
    RAW_CSV.parent.mkdir(parents=True, exist_ok=True)
    df, hierarchy = generate()
    df.to_csv(RAW_CSV, index=False)
    return df, hierarchy
