import { describe, expect, it } from 'vitest';
import { assessPlacementRatePct } from '../../services/sprint100/placement-rate-pct';

describe('assessPlacementRatePct', () => {
  it('verifies placement_rate_pct compliance inside [80, 100] pct', () => {
    const ok = assessPlacementRatePct({ entityId: 'analytics-01', measured: 90.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessPlacementRatePct({ entityId: 'analytics-02', measured: 107.0 }).compliant).toBe(false);
  });
});
