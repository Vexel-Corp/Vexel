import hashlib

def build_merkle_lineage(nodes: list[dict]) -> dict[str, list[str]]:
    graph: dict[str, list[str]] = {}
    for node in nodes:
        parts = node["path"].split("/")
        parent_key = "/".join(parts[:-1]) if len(parts) > 1 else "ROOT"
        parent_hash = hashlib.sha1(parent_key.encode("utf-8")).hexdigest()
        graph.setdefault(parent_hash, []).append(node["sha"])
    return graph
  
