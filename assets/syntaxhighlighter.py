import re

# 256-Color ANSI Spectrum (Red -> Orange -> Yellow -> Green -> Cyan -> Blue -> Purple -> Pink)
SPECTRUM = {
    "RED": "\033[38;5;196m",          # Errors / Invalid characters
    "CRIMSON": "\033[38;5;160m",      # Preprocessor / Directives (@import, #define)
    "CORAL": "\033[38;5;203m",        # Control Flow (if, else, loop, return)
    "ORANGE": "\033[38;5;208m",       # Operators (+, -, *, /, =, ==, ->)
    "AMBER": "\033[38;5;214m",        # Numbers & Constants (123, 3.14, true, false)
    "YELLOW": "\033[38;5;226m",       # Strings ("hello", 'a')
    "LIME": "\033[38;5;118m",         # Built-in Functions (print, scan, type)
    "GREEN": "\033[38;5;46m",         # User-defined Function Calls
    "TEAL": "\033[38;5;43m",          # Data Types (int, str, char, void, var)
    "CYAN": "\033[38;5;51m",          # Keywords (fn, let, struct, class)
    "SKY_BLUE": "\033[38;5;39m",      # Variables & Identifiers
    "BLUE": "\033[38;5;27m",          # Punctuation & Brackets ({, }, (, ), [, ], ;)
    "INDIGO": "\033[38;5;57m",        # Properties / Member Access (.length, .x)
    "PURPLE": "\033[38;5;129m",       # Comments (// single-line, /* multi-line */)
    "MAGENTA": "\033[38;5;201m",      # Special Vexel Mechanics (vex, pixel, node)
    "PINK": "\033[38;5;213m",         # Escape Sequences & Format Specifiers (\n, %s)
    "RESET": "\033[0m"
}

# Ordered regex rules for Vexel tokens
TOKEN_RULES = [
    ("PURPLE",   r"//.*|/\*[\s\S]*?\*/"),                                      # Comments
    ("CRIMSON",  r"[@#]\w+"),                                                  # Directives
    ("YELLOW",   r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\''),                   # Strings
    ("MAGENTA",  r"\b(?:vex|pixel|node|render|grid)\b"),                       # Vexel-specific keywords
    ("CORAL",    r"\b(?:if|else|for|while|loop|break|continue|return)\b"),     # Control flow
    ("CYAN",     r"\b(?:fn|let|const|struct|enum|import|export)\b"),           # Declarations
    ("TEAL",     r"\b(?:int|float|str|char|bool|void|any)\b"),                 # Types
    ("LIME",     r"\b(?:print|scan|type|len|push|pop)\b"),                     # Built-ins
    ("AMBER",    r"\b(?:\d+(?:\.\d+)?|true|false|null)\b"),                    # Numbers & Booleans
    ("GREEN",    r"\b[a-zA-Z_]\w*(?=\s*\()"),                                  # Function calls
    ("INDIGO",   r"(?<=\.)[a-zA-Z_]\w*"),                                      # Object properties
    ("SKY_BLUE", r"\b[a-zA-Z_]\w*\b"),                                         # Identifiers / Variables
    ("ORANGE",   r"[+\-*/%=<>!&|^~?:]+|->"),                                   # Operators
    ("BLUE",     r"[{}()\[\].,;]"),                                            # Brackets & Punctuation
    ("WHITESPACE", r"\s+"),                                                    # Whitespace (uncolored)
    ("RED",      r".")                                                         # Unrecognized / Syntax error
]

MASTER_REGEX = re.compile("|".join(f"(?P<{name}>{pattern})" for name, pattern in TOKEN_RULES))

def highlight_vexel(code: str) -> str:
    """Scans Vexel code and returns a spectrum-highlighted string."""
    output = []
    for match in MASTER_REGEX.finditer(code):
        token_type = match.lastgroup
        value = match.group(token_type)
        
        if token_type == "WHITESPACE":
            output.append(value)
        elif token_type == "YELLOW":
            # Highlight escape sequences inside strings in PINK
            highlighted_str = re.sub(
                r"(\\[nrt\\'\"0]|%[sdif])",
                f"{SPECTRUM['PINK']}\\1{SPECTRUM['YELLOW']}",
                value
            )
            output.append(f"{SPECTRUM['YELLOW']}{highlighted_str}{SPECTRUM['RESET']}")
        else:
            color = SPECTRUM.get(token_type, SPECTRUM["RESET"])
            output.append(f"{color}{value}{SPECTRUM['RESET']}")
            
    return "".join(output)

# --- Example Usage ---
if __name__ == "__main__":
    sample_vexel_code = """
    @import core
    // Main Vexel entry point
    fn main() -> void {
        let count: int = 10;
        let msg: str = "Scanning character:\\n";
        
        for (let i = 0; i < count; i = i + 1) {
            let ch: char = scan();
            if (ch != null) {
                print(msg);
                type(ch);
                vex.render(pixel.x, 255);
            }
        }
        $ // Unrecognized symbol triggers Red
    }
    """
    print(highlight_vexel(sample_vexel_code))
                   
