import { describe, expect, it } from 'vitest';
import { assessQrRollTtlSec } from '../../services/sprint100/qr-roll-ttl-sec';

describe('assessQrRollTtlSec', () => {
  it('verifies qr_roll_ttl_sec compliance inside [15, 90] seconds', () => {
    const ok = assessQrRollTtlSec({ entityId: 'attendance-01', measured: 52.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessQrRollTtlSec({ entityId: 'attendance-02', measured: 113.5 }).compliant).toBe(false);
  });
});
