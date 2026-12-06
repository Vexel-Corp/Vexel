export interface ExtractedOpcode {
  opcode: string;
  operand: number;
}

function rotr32(val: number, shift: number): number {
  return ((val >>> shift) | (val << (32 - shift))) >>> 0;
}

export function extractHiddenOpcodes(registers: Uint32Array): ExtractedOpcode[] {
  const opcodes: ExtractedOpcode[] = [];
  for (let i = 0; i < registers.length; i++) {
    const currW = registers[i];
    const prevW = registers[(i - 1 + registers.length) % registers.length];
    const unmixed = rotr32((currW - prevW) >>> 0, 7);
    const op = (unmixed >>> 24) & 0xff;
    const operand = unmixed & 0x00ffffff;
    opcodes.push({ opcode: "0x" + op.toString(16).padStart(2, "0"), operand });
  }
  return opcodes;
}
