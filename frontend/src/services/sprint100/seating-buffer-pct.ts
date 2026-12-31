/**
 * Supports scribe/medical seating accommodations.
 */
export function classifySeatingBufferPct(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid seating_buffer_pct observation');
  }
  const pct = Number(((observed / Math.max(1, 25)) * 100).toFixed(2));
  const severity =
    observed > 25 ? 'BREACH' : observed < 5 ? 'BELOW_FLOOR' : observed >= 20.0 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
