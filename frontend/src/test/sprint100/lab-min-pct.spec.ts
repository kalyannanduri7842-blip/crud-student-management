import { describe, expect, it } from 'vitest';
import { auditLabMinPctBatch } from '../../services/sprint100/lab-min-pct';

describe('auditLabMinPctBatch', () => {
  it('computes mean batch value and verifies [85, 100] target', () => {
    expect(auditLabMinPctBatch([92.5, 92.5]).withinTarget).toBe(true);
    expect(auditLabMinPctBatch([105.5, 105.5]).withinTarget).toBe(false);
  });
});
