import { describe, expect, it } from 'vitest';
import { auditGradeSubmitDaysBatch } from '../../services/sprint100/grade-submit-days';

describe('auditGradeSubmitDaysBatch', () => {
  it('computes mean batch value and verifies [1, 10] target', () => {
    expect(auditGradeSubmitDaysBatch([5.5, 5.5]).withinTarget).toBe(true);
    expect(auditGradeSubmitDaysBatch([13.7, 13.7]).withinTarget).toBe(false);
  });
});
