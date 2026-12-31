/**
 * Shares quiet collaboration pods fairly across peers.
 */
export function classifyStudyRoomMins(recordId: string, observed: number) {
  if (!recordId.trim() || !Number.isFinite(observed) || observed < 0) {
    throw new Error('Invalid study_room_mins observation');
  }
  const pct = Number(((observed / Math.max(1, 120)) * 100).toFixed(2));
  const severity =
    observed > 120 ? 'BREACH' : observed < 30 ? 'BELOW_FLOOR' : observed >= 97.5 ? 'WATCH' : 'HEALTHY';
  return { recordId: recordId.trim(), utilizationPct: pct, severity };
}
