export function applyLateSubmissionPenalty(rawScore: number, daysLate: number): number {
  if (rawScore < 0 || rawScore > 100 || daysLate < 0) throw new Error('Invalid score or daysLate');
  if (daysLate === 0) return rawScore;
  if (daysLate > 5) return 0;
  return Number((rawScore * (1 - daysLate * 0.1)).toFixed(2));
}
