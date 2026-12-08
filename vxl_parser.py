import os
import sys


def analyze_vxl(filepath):
    if not filepath.endswith(".vxl") or not os.path.exists(filepath):
        raise FileNotFoundError("Valid .vxl file required.")

    size_bytes = os.path.getsize(filepath)
    with open(filepath, "r", encoding="utf-8") as f:
        lines = f.readlines()

    code_lines = [
        line.strip()
        for line in lines
        if line.strip() and not line.strip().startswith("//")
    ]
    return {
        "file": os.path.basename(filepath),
        "bytes": size_bytes,
        "total_lines": len(lines),
        "executable_lines": len(code_lines),
    }


if __name__ == "__main__":
    sample_file = "demo.vxl"
    with open(sample_file, "w", encoding="utf-8") as f:
        f.write("// Vexel test\nfn init() {\n    let speed = 100;\n}\n")
    print(analyze_vxl(sample_file))
    os.remove(sample_file)
  
