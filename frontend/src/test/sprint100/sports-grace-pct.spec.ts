import { describe, expect, it } from 'vitest';
import { auditSportsGracePctBatch } from '../../services/sprint100/sports-grace-pct';

describe('auditSportsGracePctBatch', () => {
  it('computes mean batch value and verifies [0, 10] target', () => {
    expect(auditSportsGracePctBatch([5.0, 5.0]).withinTarget).toBe(true);
    expect(auditSportsGracePctBatch([14.0, 14.0]).withinTarget).toBe(false);
  });
});
