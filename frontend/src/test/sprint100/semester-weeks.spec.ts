import { describe, expect, it } from 'vitest';
import { auditSemesterWeeksBatch } from '../../services/sprint100/semester-weeks';

describe('auditSemesterWeeksBatch', () => {
  it('computes mean batch value and verifies [14, 20] target', () => {
    expect(auditSemesterWeeksBatch([17.0, 17.0]).withinTarget).toBe(true);
    expect(auditSemesterWeeksBatch([23.0, 23.0]).withinTarget).toBe(false);
  });
});
