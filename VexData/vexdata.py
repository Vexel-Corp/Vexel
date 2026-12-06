class VexData:
    """Parser and serializer for Vexel indentation-based data structures."""

    @staticmethod
    def parse(source: str) -> dict:
        data = {}
        current_section = None

        for raw_line in source.splitlines():
            line = raw_line.split("#", 1)[0].rstrip()
            if not line.strip():
                continue

            indent = len(line) - len(line.lstrip(" "))
            content = line.strip()

            if indent == 0 and content.endswith(":"):
                current_section = content[:-1]
                data[current_section] = {}
            elif "=" in content:
                key, val = [part.strip() for part in content.split("=", 1)]
                parsed_val = VexData._cast(val)
                if indent > 0 and current_section:
                    data[current_section][key] = parsed_val
                else:
                    data[key] = parsed_val
        return data

    @staticmethod
    def _cast(val: str):
        if val.startswith('"') and val.endswith('"'):
            return val[1:-1]
        if val in ("true", "false"):
            return val == "true"
        try:
            return float(val) if "." in val else int(val)
        except ValueError:
            return val

    @staticmethod
    def dump(data: dict) -> str:
        lines = []
        for k, v in data.items():
            if isinstance(v, dict):
                lines.append(f"{k}:")
                for sub_k, sub_v in v.items():
                    lines.append(f"    {sub_k} = {VexData._format(sub_v)}")
            else:
                lines.append(f"{k} = {VexData._format(v)}")
        return "\n".join(lines)

    @staticmethod
    def _format(val) -> str:
        if isinstance(val, str):
            return f'"{val}"'
        if isinstance(val, bool):
            return "true" if val else "false"
        return str(val)


if __name__ == "__main__":
    sample = """
    title = "Vexel Engine"
    window:
        width = 1280
        height = 720
        fullscreen = false
    """
    parsed = VexData.parse(sample)
    print("Parsed:", parsed)
    print("\nSerialized:\n" + VexData.dump(parsed))
  
