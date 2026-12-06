import { createHash } from "crypto";
import { RepoHashNode } from "./01_hash_harvester";

export function buildMerkleLineage(
  nodes: RepoHashNode[]
): Record<string, string[]> {
  const graph: Record<string, string[]> = {};

  for (const node of nodes) {
    const parts = node.path.split("/");
    const parentKey = parts.length > 1 ? parts.slice(0, -1).join("/") : "ROOT";
    const parentHash = createHash("sha1").update(parentKey).digest("hex");

    if (!graph[parentHash]) graph[parentHash] = [];
    graph[parentHash].push(node.sha);
  }
  return graph;
}
