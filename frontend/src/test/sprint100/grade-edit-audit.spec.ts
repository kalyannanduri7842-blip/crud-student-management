import { describe, expect, it } from 'vitest';
import { assessGradeEditAudit } from '../../services/sprint100/grade-edit-audit';

describe('assessGradeEditAudit', () => {
  it('verifies grade_edit_audit compliance inside [100, 100] pct', () => {
    const ok = assessGradeEditAudit({ entityId: 'security-01', measured: 100.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessGradeEditAudit({ entityId: 'security-02', measured: 103.0 }).compliant).toBe(false);
  });
});
