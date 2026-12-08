import re

TOKEN_SPEC = [
    ("KEYWORD", r"\b(fn|let|mut|return|if|else|loop|export)\b"),
    ("NUMBER", r"\b\d+(\.\d+)?\b"),
    ("STRING", r'"[^"]*"'),
    ("IDENT", r"\b[a-zA-Z_][a-zA-Z0-9_]*\b"),
    ("OP", r"[+\-*/=<>!]+|->"),
    ("DELIM", r"[(){}\[\];:,]"),
    ("SKIP", r"[ \t\n]+"),
]


def tokenize(code):
    tokens = []
    regex = "|".join(f"(?P<{name}>{pattern})" for name, pattern in TOKEN_SPEC)
    for match in re.finditer(regex, code):
        kind = match.lastgroup
        if kind != "SKIP":
            tokens.append((kind, match.group()))
    return tokens


if __name__ == "__main__":
    sample = 'fn main() -> i32 { let x = 42; return x; }'
    print(tokenize(sample))
  
