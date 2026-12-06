def emit_vexel_polysourcer(
    nodes: list[dict], opcodes_list: list[list[dict]], entropies: list[float]
) -> str:
    lines = ["// Vexel PolySourcer Cellular State Manifest", "cell_grid init(64, 64, 64);"]
    for idx, (node, ops, ent) in enumerate(zip(nodes, opcodes_list, entropies)):
        x, y, z = idx % 64, (idx // 64) % 64, (idx // 4096) % 64
        primary_op = ops[0]["opcode"] if ops else "0x00"
        lines.append(
            f'spawn_cell({x}, {y}, {z}, "{node["sha"][:12]}", op={primary_op}, entropy={ent:.4f});'
        )
    lines.append("exec_cellular_step();")
    return "\n".join(lines)
  
