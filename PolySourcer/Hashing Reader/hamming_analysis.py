import math

def compute_avalanche_delta(hash_a: str, hash_b: str) -> float:
    int_a, int_b = int(hash_a, 16), int(hash_b, 16)
    xor_val = int_a ^ int_b
    bit_length = len(hash_a) * 4
    hamming_weight = xor_val.bit_count()
    return hamming_weight / bit_length

def shannon_nibble_entropy(hex_digest: str) -> float:
    freq = {c: hex_digest.count(c) / len(hex_digest) for c in set(hex_digest)}
    return -sum(p * math.log2(p) for p in freq.values())
    
