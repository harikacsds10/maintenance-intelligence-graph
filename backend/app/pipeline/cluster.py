"""HDBSCAN clustering for recurring maintenance patterns."""

from __future__ import annotations

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

try:
    import hdbscan
    HAS_HDBSCAN = True
except ImportError:
    HAS_HDBSCAN = False


def detect_issue_clusters(df: pd.DataFrame) -> list[dict]:
    """Cluster units by maintenance profile (issue mix, cost, frequency)."""
    unit_pivot = df.groupby(["unit_id", "issue_type"]).size().unstack(fill_value=0)
    unit_meta = df.groupby("unit_id").agg(
        avg_cost=("cost", "mean"),
        order_count=("work_order_id", "count"),
        property_id=("property_id", "first"),
        building_id=("building_id", "first"),
    )
    features = unit_pivot.join(unit_meta, how="inner")
    feature_cols = [c for c in features.columns if c not in ("property_id", "building_id")]
    X = features[feature_cols].values

    if len(X) < 30:
        return _fallback_clusters(df)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    if HAS_HDBSCAN:
        clusterer = hdbscan.HDBSCAN(min_cluster_size=15, min_samples=5, metric="euclidean")
        labels = clusterer.fit_predict(X_scaled)
    else:
        from sklearn.cluster import DBSCAN
        clusterer = DBSCAN(eps=1.2, min_samples=10)
        labels = clusterer.fit_predict(X_scaled)

    features = features.copy()
    features["cluster"] = labels

    clusters = []
    for cid in sorted(set(labels)):
        if cid == -1:
            continue
        sub = features[features["cluster"] == cid]
        unit_ids = sub.index.tolist()
        cluster_orders = df[df["unit_id"].isin(unit_ids)]
        top_issues = cluster_orders["issue_type"].value_counts().head(3).to_dict()
        clusters.append(
            {
                "cluster_id": int(cid),
                "unit_count": len(unit_ids),
                "top_issues": [{"issue": k, "count": int(v)} for k, v in top_issues.items()],
                "avg_cost": round(float(cluster_orders["cost"].mean()), 2),
                "properties": cluster_orders["property_id"].value_counts().head(3).to_dict(),
                "risk_level": "high" if cluster_orders["issue_type"].value_counts().max() > 20 else "medium",
            }
        )
    clusters.sort(key=lambda x: -x["unit_count"])
    return clusters[:12]


def detect_recurring_issues(df: pd.DataFrame) -> list[dict]:
    """Find issue types with high repeat rate per unit."""
    repeats = []
    for issue, grp in df.groupby("issue_type"):
        unit_counts = grp.groupby("unit_id").size()
        repeat_units = (unit_counts >= 2).sum()
        total_units = len(unit_counts)
        if total_units < 5:
            continue
        rate = repeat_units / total_units
        if rate >= 0.15 or unit_counts.max() >= 4:
            repeats.append(
                {
                    "issue_type": issue,
                    "repeat_rate_pct": round(rate * 100, 1),
                    "affected_units": int(repeat_units),
                    "max_per_unit": int(unit_counts.max()),
                    "total_occurrences": int(len(grp)),
                }
            )
    repeats.sort(key=lambda x: (-x["repeat_rate_pct"], -x["total_occurrences"]))
    return repeats[:15]


def _fallback_clusters(df: pd.DataFrame) -> list[dict]:
    by_prop = df.groupby("property_id").size().reset_index(name="count")
    return [
        {
            "cluster_id": i,
            "unit_count": int(row["count"] // 10),
            "top_issues": [{"issue": "Mixed", "count": int(row["count"])}],
            "avg_cost": round(float(df[df["property_id"] == row["property_id"]]["cost"].mean()), 2),
            "properties": {row["property_id"]: int(row["count"])},
            "risk_level": "medium",
        }
        for i, row in by_prop.head(5).iterrows()
    ]
