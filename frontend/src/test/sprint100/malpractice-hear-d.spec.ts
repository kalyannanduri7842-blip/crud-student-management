import { describe, expect, it } from 'vitest';
import { auditMalpracticeHearDBatch } from '../../services/sprint100/malpractice-hear-d';

describe('auditMalpracticeHearDBatch', () => {
  it('computes mean batch value and verifies [1, 14] target', () => {
    expect(auditMalpracticeHearDBatch([7.5, 7.5]).withinTarget).toBe(true);
    expect(auditMalpracticeHearDBatch([18.9, 18.9]).withinTarget).toBe(false);
  });
});
