import { describe, expect, it } from 'vitest';
import { assessRefundDropPct } from '../../services/sprint100/refund-drop-pct';

describe('assessRefundDropPct', () => {
  it('verifies refund_drop_pct compliance inside [80, 100] pct', () => {
    const ok = assessRefundDropPct({ entityId: 'finance-01', measured: 90.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessRefundDropPct({ entityId: 'finance-02', measured: 107.0 }).compliant).toBe(false);
  });
});
