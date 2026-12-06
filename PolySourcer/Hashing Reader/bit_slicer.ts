export function sliceHashRegisters(hexDigest: string): Uint32Array {
  const byteLength = hexDigest.length / 2;
  const buffer = new ArrayBuffer(byteLength);
  const view = new DataView(buffer);

  for (let i = 0; i < byteLength; i++) {
    view.setUint8(i, parseInt(hexDigest.substring(i * 2, i * 2 + 2), 16));
  }

  const wordCount = byteLength / 4;
  const registers = new Uint32Array(wordCount);
  for (let w = 0; w < wordCount; w++) {
    registers[w] = view.getUint32(w * 4, false);
  }
  return registers;
}

export function extractBitPlanes(registers: Uint32Array): number[][] {
  return Array.from(registers).map((reg) =>
    Array.from({ length: 32 }, (_, bit) => (reg >>> bit) & 1)
  );
}
