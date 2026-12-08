from pathlib import Path


def save_vexel_module(module_name: str, source_code: str, out_dir: str = ".") -> Path:
    clean_name = module_name.replace(".vxl", "").strip()
    target = Path(out_dir) / f"{clean_name}.vxl"
    header = f"// Module: {clean_name}\n"
    target.write_text(header + source_code.strip() + "\n", encoding="utf-8")
    return target.resolve()


if __name__ == "__main__":
    path = save_vexel_module("math_core", "fn add(a, b) { return a + b; }")
    print(f"Saved Vexel source to: {path}")
    path.unlink()
  
