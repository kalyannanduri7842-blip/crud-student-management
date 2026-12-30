export function splitTuitionCents(totalCents: number, parts: number): number[] {
  if (!Number.isInteger(totalCents) || totalCents < 0 || parts <= 0 || parts > 12) {
    throw new Error('Invalid installment split args');
  }
  const base = Math.floor(totalCents / parts);
  const rem = totalCents % parts;
  return Array.from({ length: parts }, (_, idx) => (idx < rem ? base + 1 : base));
}
