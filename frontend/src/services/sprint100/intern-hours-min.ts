/**
 * Verifies accredited industry practicum duration.
 */
export function classifyInternHoursMin(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid intern_hours_min observation');
  }
  const pct = Number(((observed / Math.max(1, 1200)) * 100).toFixed(2));
  const severity =
    observed > 1200 ? 'BREACH' : observed < 240 ? 'BELOW_FLOOR' : observed >= 960.0 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
