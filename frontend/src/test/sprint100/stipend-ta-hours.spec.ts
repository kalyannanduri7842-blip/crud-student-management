import { describe, expect, it } from 'vitest';
import { assessStipendTaHours } from '../../services/sprint100/stipend-ta-hours';

describe('assessStipendTaHours', () => {
  it('verifies stipend_ta_hours compliance inside [1, 20] hours', () => {
    const ok = assessStipendTaHours({ entityId: 'finance-01', measured: 10.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessStipendTaHours({ entityId: 'finance-02', measured: 26.7 }).compliant).toBe(false);
  });
});
