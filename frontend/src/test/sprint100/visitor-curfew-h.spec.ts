import { describe, expect, it } from 'vitest';
import { auditVisitorCurfewHBatch } from '../../services/sprint100/visitor-curfew-h';

describe('auditVisitorCurfewHBatch', () => {
  it('computes mean batch value and verifies [7, 20] target', () => {
    expect(auditVisitorCurfewHBatch([13.5, 13.5]).withinTarget).toBe(true);
    expect(auditVisitorCurfewHBatch([24.9, 24.9]).withinTarget).toBe(false);
  });
});
