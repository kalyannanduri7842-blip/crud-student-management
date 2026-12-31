/**
 * Distributes departmental research funds equitably.
 */
export function classifyGrantTravelCap(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid grant_travel_cap observation');
  }
  const pct = Number(((observed / Math.max(1, 30000)) * 100).toFixed(2));
  const severity =
    observed > 30000 ? 'BREACH' : observed < 0 ? 'BELOW_FLOOR' : observed >= 22500.0 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
