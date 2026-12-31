import { describe, expect, it } from 'vitest';
import { auditSectionMinViabilityBatch } from '../../services/sprint100/section-min-viability';

describe('auditSectionMinViabilityBatch', () => {
  it('computes mean batch value and verifies [8, 120] target', () => {
    expect(auditSectionMinViabilityBatch([64.0, 64.0]).withinTarget).toBe(true);
    expect(auditSectionMinViabilityBatch([154.6, 154.6]).withinTarget).toBe(false);
  });
});
