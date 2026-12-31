import { describe, expect, it } from 'vitest';
import { checkLabContinuousPctQuota } from '../../services/sprint100/lab-continuous-pct';

describe('checkLabContinuousPctQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for lab_continuous_pct', () => {
    expect(checkLabContinuousPctQuota(75.0, 0).permitted).toBe(true);
    expect(checkLabContinuousPctQuota(116.0, 1).permitted).toBe(false);
  });
});
