import { describe, expect, it } from 'vitest';
import { checkTheoryMinPctQuota } from '../../services/sprint100/theory-min-pct';

describe('checkTheoryMinPctQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for theory_min_pct', () => {
    expect(checkTheoryMinPctQuota(87.5, 0).permitted).toBe(true);
    expect(checkTheoryMinPctQuota(108.5, 1).permitted).toBe(false);
  });
});
