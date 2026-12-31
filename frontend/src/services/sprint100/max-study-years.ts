export interface MaxStudyYearsInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Tracks statutory university program validity window.
 */
export function assessMaxStudyYears(input: MaxStudyYearsInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid max_study_years input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 1 && measured <= 6,
    headroom: Number((6 - measured).toFixed(2)),
    unit: 'years' as const,
  };
}
