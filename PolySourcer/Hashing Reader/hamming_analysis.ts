export function computeAvalancheDelta(hashA: string, hashB: string): number {
  const bigA = BigInt("0x" + hashA);
  const bigB = BigInt("0x" + hashB);
  let xorVal = bigA ^ bigB;
  let setBits = 0;

  while (xorVal > 0n) {
    setBits += Number(xorVal & 1n);
    xorVal >>= 1n;
  }
  return setBits / (hashA.length * 4);
}

export function shannonNibbleEntropy(hexDigest: string): number {
  const counts = new Map<string, number>();
  for (const ch of hexDigest) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let entropy = 0;
  for (const count of counts.values()) {
    const p = count / hexDigest.length;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}
