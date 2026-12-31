import { describe, expect, it } from 'vitest';
import { assessMedicalLeavePct } from '../../services/sprint100/medical-leave-pct';

describe('assessMedicalLeavePct', () => {
  it('verifies medical_leave_pct compliance inside [0, 15] pct', () => {
    const ok = assessMedicalLeavePct({ entityId: 'students-01', measured: 7.5 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessMedicalLeavePct({ entityId: 'students-02', measured: 20.5 }).compliant).toBe(false);
  });
});
