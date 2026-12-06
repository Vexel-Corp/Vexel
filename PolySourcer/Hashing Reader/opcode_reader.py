MASK_32 = 0xFFFFFFFF

def rotr32(val: int, shift: int) -> int:
    return ((val >> shift) | (val << (32 - shift))) & MASK_32

def extract_hidden_opcodes(registers: tuple[int, ...]) -> list[dict]:
    opcodes = []
    for i in range(len(registers)):
        curr_w = registers[i]
        prev_w = registers[(i - 1) % len(registers)]
        unmixed = rotr32((curr_w - prev_w) & MASK_32, 7)
        op = (unmixed >> 24) & 0xFF
        operand = unmixed & 0x00FFFFFF
        opcodes.append({"opcode": hex(op), "operand": operand})
    return opcodes
  
