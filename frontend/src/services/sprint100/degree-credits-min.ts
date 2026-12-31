export interface DegreeCreditsMinInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Audits cumulative earned degree credits before convocation.
 */
export function assessDegreeCreditsMin(input: DegreeCreditsMinInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid degree_credits_min input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 120 && measured <= 160,
    headroom: Number((160 - measured).toFixed(2)),
    unit: 'credits' as const,
  };
}
