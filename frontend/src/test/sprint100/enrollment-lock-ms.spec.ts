import { describe, expect, it } from 'vitest';
import { auditEnrollmentLockMsBatch } from '../../services/sprint100/enrollment-lock-ms';

describe('auditEnrollmentLockMsBatch', () => {
  it('computes mean batch value and verifies [1, 200] target', () => {
    expect(auditEnrollmentLockMsBatch([100.5, 100.5]).withinTarget).toBe(true);
    expect(auditEnrollmentLockMsBatch([260.7, 260.7]).withinTarget).toBe(false);
  });
});
