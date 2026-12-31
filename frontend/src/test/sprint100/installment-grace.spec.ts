import { describe, expect, it } from 'vitest';
import { auditInstallmentGraceBatch } from '../../services/sprint100/installment-grace';

describe('auditInstallmentGraceBatch', () => {
  it('computes mean batch value and verifies [0, 5] target', () => {
    expect(auditInstallmentGraceBatch([2.5, 2.5]).withinTarget).toBe(true);
    expect(auditInstallmentGraceBatch([8.0, 8.0]).withinTarget).toBe(false);
  });
});
