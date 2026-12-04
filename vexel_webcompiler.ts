// vexel_webcompiler.ts
interface VexelDataSection {
    [identifier: string]: string;
}

class VexelWebRuntime {
    private readonly colorMap: Record<string, string> = {
        target: "#ff4d4d",
        import: "#ff751a",
        export: "#ff9900",
        section: "#ffcc00",
        foreign: "#ffff00",
        return: "#99ff33",
        bits8: "#33cc33",
        bits32: "#00ffcc",
        main: "#00ccff",
        vexel_print: "#3366ff",
        C: "#9933ff",
        data: "#ff33cc"
    };

    private parseDataSection(code: string): VexelDataSection {
        const memory: VexelDataSection = {};
        const dataLineRegex = /([a-zA-Z0-9_]+):\s*bits8\[\]\s*"([^"]*)"/g;
        let match: RegExpExecArray | null;

        while ((match = dataLineRegex.exec(code)) !== null) {
            const varName = match[1];
            const cleanString = match[2]
                .replace(/\\0/g, "")
                .replace(/\\n/g, "\n");
            memory[varName] = cleanString;
        }

        return memory;
    }

    public compileToHtml(code: string): string {
        const memory = this.parseDataSection(code);
        const printCallRegex = /vexel_print\(\s*([a-zA-Z0-9_]+)\s*\)/g;
        let rawOutput = "";
        let match: RegExpExecArray | null;

        while ((match = printCallRegex.exec(code)) !== null) {
            const varName = match[1];
            if (memory[varName] !== undefined) {
                rawOutput += memory[varName];
            }
        }

        const headerSplit = rawOutput.split("\n\n");
        return headerSplit.length > 1 ? headerSplit.slice(1).join("\n\n") : rawOutput;
    }

    public detectSyntaxColors(code: string): string {
        const tokens = code.split(/(\s+|[();:{}[\]"])/);
        return tokens
            .map((token) => {
                const color = this.colorMap[token];
                if (color) {
                    return `<span style="color: ${color}; font-weight: bold;">${this.escapeHtml(token)}</span>`;
                }
                if (token.startsWith('"') || token.endsWith('"')) {
                    return `<span style="color: #ff66b2;">${this.escapeHtml(token)}</span>`;
                }
                return this.escapeHtml(token);
            })
            .join("");
    }

    private escapeHtml(text: string): string {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const editor = document.getElementById("vexel-editor") as HTMLTextAreaElement;
    const runBtn = document.getElementById("run-btn") as HTMLButtonElement;
    const preview = document.getElementById("web-preview") as HTMLIFrameElement;
    const syntaxOutput = document.getElementById("syntax-output") as HTMLDivElement;

    const runtime = new VexelWebRuntime();

    const executeVexel = () => {
        const sourceCode = editor.value;
        syntaxOutput.innerHTML = runtime.detectSyntaxColors(sourceCode);
        preview.srcdoc = runtime.compileToHtml(sourceCode);
    };

    runBtn.addEventListener("click", executeVexel);
    editor.addEventListener("input", () => {
        syntaxOutput.innerHTML = runtime.detectSyntaxColors(editor.value);
    });

    executeVexel();
});
