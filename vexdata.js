export class VexData {
  static parse(source) {
    const result = {};
    let currentSection = null;

    for (const rawLine of source.split(/\r?\n/)) {
      const clean = rawLine.split("#")[0].replace(/\s+$/, "");
      if (!clean.trim()) continue;

      const indent = clean.length - clean.trimStart().length;
      const content = clean.trim();

      if (indent === 0 && content.endsWith(":")) {
        currentSection = content.slice(0, -1);
        result[currentSection] = {};
      } else if (content.includes("=")) {
        const [rawKey, ...rest] = content.split("=");
        const key = rawKey.trim();
        const val = VexData.#cast(rest.join("=").trim());

        if (indent > 0 && currentSection) {
          result[currentSection][key] = val;
        } else {
          result[key] = val;
        }
      }
    }
    return result;
  }

  static #cast(val) {
    if (val.startsWith('"') && val.endsWith('"')) return val.slice(1, -1);
    if (val === "true") return true;
    if (val === "false") return false;
    if (!Number.isNaN(Number(val)) && val !== "") return Number(val);
    return val;
  }

  static dump(data) {
    const lines = [];
    for (const [key, val] of Object.entries(data)) {
      if (val && typeof val === "object" && !Array.isArray(val)) {
        lines.push(`${key}:`);
        for (const [subKey, subVal] of Object.entries(val)) {
          lines.push(`    ${subKey} = ${VexData.#format(subVal)}`);
        }
      } else {
        lines.push(`${key} = ${VexData.#format(val)}`);
      }
    }
    return lines.join("\n");
  }

  static #format(val) {
    return typeof val === "string" ? `"${val}"` : String(val);
  }
}

// Example usage
const sample = `
title = "Vexel Engine"
window:
    width = 1280
    height = 720
    fullscreen = false
`;

const parsed = VexData.parse(sample);
console.log("Parsed:", parsed);
console.log("\nSerialized:\n" + VexData.dump(parsed));
  
