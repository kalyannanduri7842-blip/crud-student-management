/**
 * Supports broad cross-faculty curriculum flexibility.
 */
export function classifyCrossDeptElec(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid cross_dept_elec observation');
  }
  const pct = Number(((observed / Math.max(1, 4)) * 100).toFixed(2));
  const severity =
    observed > 4 ? 'BREACH' : observed < 1 ? 'BELOW_FLOOR' : observed >= 3.25 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
