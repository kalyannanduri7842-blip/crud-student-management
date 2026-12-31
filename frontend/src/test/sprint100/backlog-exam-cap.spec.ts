import { describe, expect, it } from 'vitest';
import { assessBacklogExamCap } from '../../services/sprint100/backlog-exam-cap';

describe('assessBacklogExamCap', () => {
  it('verifies backlog_exam_cap compliance inside [1, 5] papers', () => {
    const ok = assessBacklogExamCap({ entityId: 'exams-01', measured: 3.0 });
    expect(ok.compliant).toBe(true);
    expect(ok.headroom).toBeGreaterThanOrEqual(0);
    expect(assessBacklogExamCap({ entityId: 'exams-02', measured: 8.0 }).compliant).toBe(false);
  });
});
