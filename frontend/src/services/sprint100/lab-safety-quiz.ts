export interface LabSafetyQuizInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Gates physical keycard access to chemistry/EE labs.
 */
export function assessLabSafetyQuiz(input: LabSafetyQuizInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid lab_safety_quiz input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 90 && measured <= 100,
    headroom: Number((100 - measured).toFixed(2)),
    unit: 'pct' as const,
  };
}
