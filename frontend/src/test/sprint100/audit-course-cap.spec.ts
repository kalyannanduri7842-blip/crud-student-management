import { describe, expect, it } from 'vitest';
import { auditAuditCourseCapBatch } from '../../services/sprint100/audit-course-cap';

describe('auditAuditCourseCapBatch', () => {
  it('computes mean batch value and verifies [0, 2] target', () => {
    expect(auditAuditCourseCapBatch([1.0, 1.0]).withinTarget).toBe(true);
    expect(auditAuditCourseCapBatch([5.0, 5.0]).withinTarget).toBe(false);
  });
});
