import { describe, expect, it } from 'vitest';
import { assessBiometricSyncS } from '../../services/sprint100/biometric-sync-s';

describe('assessBiometricSyncS', () => {
  it('verifies biometric_sync_s compliance inside [1, 60] seconds', () => {
    const ok = assessBiometricSyncS({ entityId: 'attendance-01', measured: 30.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessBiometricSyncS({ entityId: 'attendance-02', measured: 78.7 }).compliant).toBe(false);
  });
});
