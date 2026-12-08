function parseVexelDeclarations(source) {
  const lines = source.split('\n').map(l => l.trim()).filter(Boolean);
  const ast = [];

  for (const line of lines) {
    const varMatch = line.match(/^(let|mut)\s+([a-zA-Z_]\w*)\s*=\s*(.+);$/);
    if (varMatch) {
      ast.push({
        type: 'VariableDeclaration',
        mutable: varMatch[1] === 'mut',
        name: varMatch[2],
        value: varMatch[3]
      });
    }
  }
  return ast;
}

const sampleCode = `
  let version = "1.0.4";
  mut frameCount = 0;
`;
console.log(JSON.stringify(parseVexelDeclarations(sampleCode), null, 2));
