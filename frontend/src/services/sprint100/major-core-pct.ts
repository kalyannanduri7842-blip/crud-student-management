/**
 * Prevents graduation missing core departmental concentration.
 */
export function classifyMajorCorePct(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid major_core_pct observation');
  }
  const pct = Number(((observed / Math.max(1, 100)) * 100).toFixed(2));
  const severity =
    observed > 100 ? 'BREACH' : observed < 50 ? 'BELOW_FLOOR' : observed >= 87.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
