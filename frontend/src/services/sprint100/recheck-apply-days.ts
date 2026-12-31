export interface RecheckApplyDaysInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Sets crisp post-result scrutiny deadlines.
 */
export function assessRecheckApplyDays(input: RecheckApplyDaysInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid recheck_apply_days input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 1 && measured <= 7,
    headroom: Number((7 - measured).toFixed(2)),
    unit: 'days' as const,
  };
}
