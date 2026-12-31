import { describe, expect, it } from 'vitest';
import { auditCohortRetainPctBatch } from '../../services/sprint100/cohort-retain-pct';

describe('auditCohortRetainPctBatch', () => {
  it('computes mean batch value and verifies [88, 100] target', () => {
    expect(auditCohortRetainPctBatch([94.0, 94.0]).withinTarget).toBe(true);
    expect(auditCohortRetainPctBatch([104.6, 104.6]).withinTarget).toBe(false);
  });
});
