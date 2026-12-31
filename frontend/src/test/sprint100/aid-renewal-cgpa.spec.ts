import { describe, expect, it } from 'vitest';
import { auditAidRenewalCgpaBatch } from '../../services/sprint100/aid-renewal-cgpa';

describe('auditAidRenewalCgpaBatch', () => {
  it('computes mean batch value and verifies [7.0, 10.0] target', () => {
    expect(auditAidRenewalCgpaBatch([8.5, 8.5]).withinTarget).toBe(true);
    expect(auditAidRenewalCgpaBatch([13.0, 13.0]).withinTarget).toBe(false);
  });
});
