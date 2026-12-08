SPECTRUM = {
    "error": "#FF0000",  # Red
    "keyword": "#FF7F00",  # Orange
    "number": "#FFFF00",  # Yellow
    "string": "#00FF00",  # Green
    "operator": "#00FFFF",  # Cyan
    "function": "#0000FF",  # Blue
    "type": "#8B00FF",  # Violet
    "ident": "#FF69B4",  # Pink
}


def highlight_tokens(tokens):
    return [
        f"\033[1m[{SPECTRUM.get(t_type, '#FFFFFF')}]\033[0m {val}"
        for t_type, val in tokens
    ]


if __name__ == "__main__":
    sample_tokens = [
        ("keyword", "fn"),
        ("function", "render"),
        ("operator", "="),
        ("number", "255"),
        ("ident", "pixel"),
    ]
    print("\n".join(highlight_tokens(sample_tokens)))
  
