"""XGBoost unit-level maintenance failure risk scoring."""

from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.model_selection import train_test_split

from app.config import RISK_HORIZON_DAYS

try:
    from xgboost import XGBClassifier

    HAS_XGBOOST = True
except Exception:
    HAS_XGBOOST = False


def _unit_features(df: pd.DataFrame) -> pd.DataFrame:
    now = df["created_at"].max()
    cutoff = now - pd.Timedelta(days=RISK_HORIZON_DAYS)

    history = df[df["created_at"] <= cutoff].copy()
    recent = df[df["created_at"] > cutoff].copy()

    agg = history.groupby("unit_id").agg(
        total_orders=("work_order_id", "count"),
        avg_cost=("cost", "mean"),
        avg_resolution=("resolution_hours", "mean"),
        avg_satisfaction=("resident_satisfaction", "mean"),
        hvac_count=("issue_type", lambda s: (s == "HVAC Failure").sum()),
        plumbing_count=("issue_type", lambda s: s.str.contains("Plumb|Leak|Pipe|Drain").sum()),
        repeat_issues=("issue_type", lambda s: s.value_counts().max() if len(s) else 0),
        unit_age=("unit_age_years", "first"),
        building_age=("building_age_years", "first"),
        building_id=("building_id", "first"),
        property_id=("property_id", "first"),
        last_issue=("created_at", "max"),
    ).reset_index()

    future = recent.groupby("unit_id").size().rename("future_events")
    agg = agg.merge(future, on="unit_id", how="left")
    agg["future_events"] = agg["future_events"].fillna(0)
    agg["had_future_event"] = (agg["future_events"] > 0).astype(int)
    agg["days_since_last"] = (cutoff - agg["last_issue"]).dt.days.clip(lower=0)
    return agg


def predict_unit_risk(df: pd.DataFrame, top_n: int = 50) -> tuple[list[dict], dict]:
    features = _unit_features(df)
    if features.empty or features["had_future_event"].sum() < 10:
        return _heuristic_risk(df, top_n)

    feature_cols = [
        "total_orders",
        "avg_cost",
        "avg_resolution",
        "avg_satisfaction",
        "hvac_count",
        "plumbing_count",
        "repeat_issues",
        "unit_age",
        "building_age",
        "days_since_last",
    ]
    X = features[feature_cols].fillna(0)
    y = features["had_future_event"]

    X_train, X_test, y_train, y_test, idx_train, idx_test = train_test_split(
        X, y, features.index, test_size=0.25, random_state=42, stratify=y
    )

    if HAS_XGBOOST:
        model = XGBClassifier(
            n_estimators=120,
            max_depth=5,
            learning_rate=0.08,
            subsample=0.85,
            colsample_bytree=0.85,
            random_state=42,
            eval_metric="logloss",
        )
        model.fit(X_train, y_train, verbose=False)
    else:
        model = GradientBoostingClassifier(
            n_estimators=100,
            max_depth=5,
            learning_rate=0.08,
            random_state=42,
        )
        model.fit(X_train, y_train)

    proba = model.predict_proba(X)[:, 1]
    features = features.copy()
    features["risk_score"] = (proba * 100).round(1)

    importances = dict(zip(feature_cols, model.feature_importances_.round(4).tolist()))

    top = features.nlargest(top_n, "risk_score")
    results = []
    for _, row in top.iterrows():
        unit_orders = df[df["unit_id"] == row["unit_id"]]
        top_issue = unit_orders["issue_type"].value_counts().idxmax() if len(unit_orders) else "Unknown"
        results.append(
            {
                "unit_id": row["unit_id"],
                "building_id": row["building_id"],
                "property_id": row["property_id"],
                "risk_score": float(row["risk_score"]),
                "predicted_issue": top_issue,
                "horizon_days": RISK_HORIZON_DAYS,
                "probability_pct": float(row["risk_score"]),
                "total_prior_orders": int(row["total_orders"]),
            }
        )

    return results, importances


def _heuristic_risk(df: pd.DataFrame, top_n: int) -> tuple[list[dict], dict]:
    unit_stats = df.groupby("unit_id").agg(
        total_orders=("work_order_id", "count"),
        avg_cost=("cost", "mean"),
        building_id=("building_id", "first"),
        property_id=("property_id", "first"),
    ).reset_index()
    unit_stats["risk_score"] = (
        unit_stats["total_orders"] * 3 + unit_stats["avg_cost"] / 50
    ).clip(0, 100)

    results = []
    for _, row in unit_stats.nlargest(top_n, "risk_score").iterrows():
        unit_orders = df[df["unit_id"] == row["unit_id"]]
        top_issue = unit_orders["issue_type"].value_counts().idxmax()
        results.append(
            {
                "unit_id": row["unit_id"],
                "building_id": row["building_id"],
                "property_id": row["property_id"],
                "risk_score": round(float(row["risk_score"]), 1),
                "predicted_issue": top_issue,
                "horizon_days": RISK_HORIZON_DAYS,
                "probability_pct": round(float(row["risk_score"]), 1),
                "total_prior_orders": int(row["total_orders"]),
            }
        )
    return results, {}
