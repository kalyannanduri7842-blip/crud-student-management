/**
 * Prioritizes timely student mental-health support.
 */
export function classifyCounselingSlaH(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid counseling_sla_h observation');
  }
  const pct = Number(((observed / Math.max(1, 24)) * 100).toFixed(2));
  const severity =
    observed > 24 ? 'BREACH' : observed < 1 ? 'BELOW_FLOOR' : observed >= 18.25 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
