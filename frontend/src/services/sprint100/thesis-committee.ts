export interface ThesisCommitteeInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Satisfies graduate research defense quorum rules.
 */
export function assessThesisCommittee(input: ThesisCommitteeInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid thesis_committee input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 3 && measured <= 5,
    headroom: Number((5 - measured).toFixed(2)),
    unit: 'examiners' as const,
  };
}
