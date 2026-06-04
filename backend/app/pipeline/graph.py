"""Maintenance Intelligence Graph — NetworkX analytics + Neo4j-ready export."""

from __future__ import annotations

from collections import Counter, defaultdict

import networkx as nx
import pandas as pd

from app.config import ISSUE_CHAINS


def build_graph(df: pd.DataFrame) -> nx.DiGraph:
    G = nx.DiGraph()

    for prop in df["property_id"].unique():
        G.add_node(prop, type="Property", label=prop)
    for bld in df["building_id"].unique():
        prop = df[df["building_id"] == bld]["property_id"].iloc[0]
        G.add_node(bld, type="Building", label=bld.split("-")[-1])
        G.add_edge(prop, bld, relation="HAS_BUILDING")

    for unit in df["unit_id"].unique()[:500]:
        row = df[df["unit_id"] == unit].iloc[0]
        G.add_node(unit, type="Unit", label=unit.split("-")[-1])
        G.add_edge(row["building_id"], unit, relation="LOCATED_IN")

    issue_counts = df["issue_type"].value_counts()
    for issue, count in issue_counts.head(20).items():
        G.add_node(issue, type="IssueType", label=issue, count=int(count))

    for _, row in df.head(8000).iterrows():
        unit = row["unit_id"]
        issue = row["issue_type"]
        tech = row["technician"]
        equip = row["equipment_type"]

        if unit not in G:
            G.add_node(unit, type="Unit", label=unit.split("-")[-1])
        if tech not in G:
            G.add_node(tech, type="Technician", label=tech.split()[0])
        if equip not in G:
            G.add_node(equip, type="Equipment", label=equip)

        G.add_edge(unit, issue, relation="REPORTED")
        G.add_edge(issue, equip, relation="RELATED_TO")
        G.add_edge(tech, issue, relation="REPAIRED_BY")

    _add_issue_chains(G, df)
    _add_recurrence_edges(G, df)
    return G


def _add_issue_chains(G: nx.DiGraph, df: pd.DataFrame) -> None:
    for root, downstream in ISSUE_CHAINS.items():
        if root not in G:
            continue
        for ds in downstream:
            if ds in G.nodes:
                G.add_edge(root, ds, relation="CAUSES", weight=1)


def _add_recurrence_edges(G: nx.DiGraph, df: pd.DataFrame) -> None:
    for unit_id, grp in df.groupby("unit_id"):
        if len(grp) < 2 or unit_id not in G:
            continue
        sorted_g = grp.sort_values("created_at")
        issues = sorted_g["issue_type"].tolist()
        for i in range(len(issues) - 1):
            a, b = issues[i], issues[i + 1]
            if a != b and G.has_node(a) and G.has_node(b):
                if G.has_edge(a, b):
                    G[a][b]["weight"] = G[a][b].get("weight", 1) + 1
                else:
                    G.add_edge(a, b, relation="RECURRED_AFTER", weight=1)


def graph_insights(G: nx.DiGraph) -> dict:
    issue_nodes = [n for n, d in G.nodes(data=True) if d.get("type") == "IssueType"]
    try:
        pagerank = nx.pagerank(G, alpha=0.85)
        top_central = sorted(
            [(n, round(s, 4)) for n in issue_nodes if n in pagerank],
            key=lambda x: -x[1],
        )[:8]
    except Exception:
        top_central = []

    try:
        communities = list(nx.community.greedy_modularity_communities(G.to_undirected()))
        community_summary = [
            {"id": i, "size": len(c), "sample": list(c)[:5]}
            for i, c in enumerate(communities[:6])
        ]
    except Exception:
        community_summary = []

    root_causes = discover_root_causes(G)
    viz = export_for_visualization(G, max_nodes=80)

    return {
        "node_count": G.number_of_nodes(),
        "edge_count": G.number_of_edges(),
        "top_central_issues": [{"issue": n, "score": s} for n, s in top_central],
        "communities": community_summary,
        "root_causes": root_causes,
        "visualization": viz,
    }


def discover_root_causes(G: nx.DiGraph) -> list[dict]:
    """Find issue types with many downstream effects."""
    causes = []
    issue_nodes = [n for n, d in G.nodes(data=True) if d.get("type") == "IssueType"]

    for issue in issue_nodes:
        downstream = set()
        for path_target in issue_nodes:
            if path_target == issue:
                continue
            try:
                if nx.has_path(G, issue, path_target):
                    downstream.add(path_target)
            except nx.NetworkXError:
                continue

        if len(downstream) >= 2:
            causes.append(
                {
                    "root_cause": issue,
                    "downstream_issues": list(downstream)[:6],
                    "impact_score": len(downstream),
                    "chain_example": _example_chain(G, issue),
                }
            )

    causes.sort(key=lambda x: -x["impact_score"])
    return causes[:8]


def _example_chain(G: nx.DiGraph, root: str, max_depth: int = 4) -> list[str]:
    chain = [root]
    current = root
    for _ in range(max_depth - 1):
        successors = [
            (n, d.get("weight", 1))
            for _, n, d in G.out_edges(current, data=True)
            if G.nodes[n].get("type") == "IssueType"
        ]
        if not successors:
            break
        next_node = max(successors, key=lambda x: x[1])[0]
        if next_node in chain:
            break
        chain.append(next_node)
        current = next_node
    return chain


def export_for_visualization(G: nx.DiGraph, max_nodes: int = 80) -> dict:
    """Export subgraph for frontend D3/force-graph rendering."""
    issue_nodes = sorted(
        [n for n, d in G.nodes(data=True) if d.get("type") == "IssueType"],
        key=lambda n: G.nodes[n].get("count", 0),
        reverse=True,
    )[:15]

    unit_nodes = [n for n, d in G.nodes(data=True) if d.get("type") == "Unit"][:20]
    building_nodes = [n for n, d in G.nodes(data=True) if d.get("type") == "Building"][:8]

    keep = set(issue_nodes + unit_nodes + building_nodes)
    for u in unit_nodes:
        for pred in G.predecessors(u):
            if G.nodes[pred].get("type") == "Building":
                keep.add(pred)

    sub = G.subgraph(keep).copy()
    if sub.number_of_nodes() > max_nodes:
        sub = G.subgraph(list(keep)[:max_nodes]).copy()

    nodes = [
        {
            "id": n,
            "label": d.get("label", str(n)),
            "type": d.get("type", "Unknown"),
            "size": d.get("count", 5),
        }
        for n, d in sub.nodes(data=True)
    ]
    links = [
        {
            "source": u,
            "target": v,
            "relation": d.get("relation", "RELATED"),
            "weight": d.get("weight", 1),
        }
        for u, v, d in sub.edges(data=True)
    ]
    return {"nodes": nodes, "links": links}


def building_risk_scores(df: pd.DataFrame) -> list[dict]:
    stats = df.groupby(["property_id", "building_id"]).agg(
        total_orders=("work_order_id", "count"),
        open_proxy=("resolution_hours", lambda s: (s > 48).sum()),
        avg_cost=("cost", "mean"),
        repeat_rate=("issue_type", lambda s: s.value_counts().max() / len(s)),
        hvac_pct=("issue_type", lambda s: (s == "HVAC Failure").mean()),
    ).reset_index()

    stats["risk_score"] = (
        stats["total_orders"] / stats["total_orders"].max() * 40
        + stats["repeat_rate"] * 30
        + stats["hvac_pct"] * 30
    ).round(1)

    stats.sort_values("risk_score", ascending=False, inplace=True)
    results = []
    for _, row in stats.head(15).iterrows():
        bld_label = row["building_id"].split("-")[-1]
        results.append(
            {
                "building_id": row["building_id"],
                "property_id": row["property_id"],
                "label": bld_label,
                "risk_score": float(row["risk_score"]),
                "total_orders": int(row["total_orders"]),
                "hvac_pct": round(float(row["hvac_pct"]) * 100, 1),
                "avg_cost": round(float(row["avg_cost"]), 2),
            }
        )
    return results
