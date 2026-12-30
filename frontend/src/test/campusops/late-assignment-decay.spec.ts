import { describe, expect, it } from 'vitest';
import { applyLateSubmissionPenalty } from '../../services/campusops/late-assignment-decay';

describe('applyLateSubmissionPenalty', () => {
  it('applies 10% per day penalty and zeroes submissions past 5 days', () => {
    expect(applyLateSubmissionPenalty(90, 2)).toBe(72);
    expect(applyLateSubmissionPenalty(90, 6)).toBe(0);
  });
});
