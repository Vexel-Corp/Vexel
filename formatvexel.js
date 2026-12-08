function formatVexel(code) {
  let indent = 0;
  const tokens = code
    .replace(/\{/g, ' {\n')
    .replace(/\}/g, '\n}\n')
    .replace(/;/g, ';\n')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  return tokens.map(line => {
    if (line.startsWith('}')) indent = Math.max(0, indent - 1);
    const formatted = '  '.repeat(indent) + line;
    if (line.endsWith('{')) indent++;
    return formatted;
  }).join('\n');
}

const messyVxl = 'fn boot(){let ready=true;if(ready){start();}}';
console.log(formatVexel(messyVxl));
