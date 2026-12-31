import { describe, expect, it } from 'vitest';
import { auditClinicWaitMinsBatch } from '../../services/sprint100/clinic-wait-mins';

describe('auditClinicWaitMinsBatch', () => {
  it('computes mean batch value and verifies [1, 20] target', () => {
    expect(auditClinicWaitMinsBatch([10.5, 10.5]).withinTarget).toBe(true);
    expect(auditClinicWaitMinsBatch([26.7, 26.7]).withinTarget).toBe(false);
  });
});
