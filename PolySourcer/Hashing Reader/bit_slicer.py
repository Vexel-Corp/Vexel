import struct

def slice_hash_registers(hex_digest: str) -> tuple[int, ...]:
    raw_bytes = bytes.fromhex(hex_digest)
    word_count = len(raw_bytes) // 4
    registers = struct.unpack(f">{word_count}I", raw_bytes)
    return registers

def extract_bit_planes(registers: tuple[int, ...]) -> list[list[int]]:
    return [[(reg >> bit) & 1 for bit in range(32)] for reg in registers]
  
