"""Optional Neo4j Aura sync — set NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD."""

from __future__ import annotations

import os


def sync_graph_to_neo4j(nodes: list[dict], links: list[dict]) -> dict:
    uri = os.environ.get("NEO4J_URI")
    if not uri:
        return {"synced": False, "reason": "NEO4J_URI not configured"}

    try:
        from neo4j import GraphDatabase
    except ImportError:
        return {"synced": False, "reason": "pip install neo4j"}

    user = os.environ.get("NEO4J_USER", "neo4j")
    password = os.environ.get("NEO4J_PASSWORD", "")
    driver = GraphDatabase.driver(uri, auth=(user, password))

    with driver.session() as session:
        session.run("MATCH (n) DETACH DELETE n")
        for n in nodes[:200]:
            session.run(
                "CREATE (a:Node {id: $id, label: $label, type: $type})",
                id=n["id"],
                label=n.get("label", n["id"]),
                type=n.get("type", "Unknown"),
            )
        for link in links[:400]:
            session.run(
                """
                MATCH (a:Node {id: $source}), (b:Node {id: $target})
                CREATE (a)-[:RELATED {relation: $relation}]->(b)
                """,
                source=link["source"],
                target=link["target"],
                relation=link.get("relation", "RELATED"),
            )
    driver.close()
    return {"synced": True, "nodes": len(nodes), "links": len(links)}
