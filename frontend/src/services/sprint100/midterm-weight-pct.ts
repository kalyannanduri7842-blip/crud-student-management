/**
 * Prevents single-exam grading skewness.
 */
export function classifyMidtermWeightPct(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid midterm_weight_pct observation');
  }
  const pct = Number(((observed / Math.max(1, 35)) * 100).toFixed(2));
  const severity =
    observed > 35 ? 'BREACH' : observed < 20 ? 'BELOW_FLOOR' : observed >= 31.25 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
