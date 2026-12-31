export interface BiometricSyncSInput {
  readonly entityId: string;
  readonly measured: number;
  readonly adjustmentPct?: number;
}

/**
 * Updates student attendance dashboard near real-time.
 */
export function assessBiometricSyncS(input: BiometricSyncSInput) {
  if (!input.entityId.trim()) throw new Error('entityId is required');
  const adj = input.adjustmentPct ?? 0;
  if (!Number.isFinite(input.measured) || input.measured < 0 || adj < -50) {
    throw new Error('Invalid biometric_sync_s input');
  }
  const measured = Number((input.measured * (1 + adj / 100)).toFixed(2));
  return {
    entityId: input.entityId.trim(),
    measured,
    compliant: measured >= 1 && measured <= 60,
    headroom: Number((60 - measured).toFixed(2)),
    unit: 'seconds' as const,
  };
}
