import { RepoHashNode } from "./01_hash_harvester";
import { ExtractedOpcode } from "./04_opcode_extractor";

export function emitVexelPolysourcer(
  nodes: RepoHashNode[],
  opcodesList: ExtractedOpcode[][],
  entropies: number[]
): string {
  const lines: string[] = [
    "// Vexel PolySourcer Cellular State Manifest",
    "cell_grid init(64, 64, 64);",
  ];

  nodes.forEach((node, idx) => {
    const x = idx % 64;
    const y = Math.floor(idx / 64) % 64;
    const z = Math.floor(idx / 4096) % 64;
    const primaryOp = opcodesList[idx]?.[0]?.opcode ?? "0x00";
    const ent = (entropies[idx] ?? 0).toFixed(4);

    lines.push(
      `spawn_cell(${x}, ${y}, ${z}, "${node.sha.slice(0, 12)}", op=${primaryOp}, entropy=${ent});`
    );
  });

  lines.push("exec_cellular_step();");
  return lines.join("\n");
}
