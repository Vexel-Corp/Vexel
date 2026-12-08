import re


def transpile_to_py(vxl_code: str) -> str:
    py_code = re.sub(r"\bfn\s+(\w+)\((.*?)\)\s*\{", r"def \1(\2):", vxl_code)
    py_code = re.sub(r"\b(let|mut)\s+", "", py_code)
    py_code = py_code.replace(";", "").replace("}", "")
    return py_code.strip()


if __name__ == "__main__":
    vxl = """
    fn compute(a, b) {
        let total = a * b + 10;
        return total;
    }
    """
    compiled = transpile_to_py(vxl)
    print(compiled)
  
