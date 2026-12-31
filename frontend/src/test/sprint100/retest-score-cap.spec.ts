import { describe, expect, it } from 'vitest';
import { auditRetestScoreCapBatch } from '../../services/sprint100/retest-score-cap';

describe('auditRetestScoreCapBatch', () => {
  it('computes mean batch value and verifies [4.0, 7.0] target', () => {
    expect(auditRetestScoreCapBatch([5.5, 5.5]).withinTarget).toBe(true);
    expect(auditRetestScoreCapBatch([10.0, 10.0]).withinTarget).toBe(false);
  });
});
