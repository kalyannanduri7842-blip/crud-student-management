export function evaluateOriginalityPct(similarityPct: number) {
  if (similarityPct < 0 || similarityPct > 100) throw new Error('similarityPct must be 0..100');
  if (similarityPct > 30) return 'HOLD_REVIEW';
  if (similarityPct >= 15) return 'CITATION_CHECK';
  return 'CLEAR';
}
