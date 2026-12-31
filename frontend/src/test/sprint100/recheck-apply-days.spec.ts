import { describe, expect, it } from 'vitest';
import { assessRecheckApplyDays } from '../../services/sprint100/recheck-apply-days';

describe('assessRecheckApplyDays', () => {
  it('verifies recheck_apply_days compliance inside [1, 7] days', () => {
    const ok = assessRecheckApplyDays({ entityId: 'exams-01', measured: 4.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessRecheckApplyDays({ entityId: 'exams-02', measured: 10.0 }).compliant).toBe(false);
  });
});
