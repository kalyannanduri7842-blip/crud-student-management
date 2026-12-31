import { describe, expect, it } from 'vitest';
import { checkHonorsGpaCutoffQuota } from '../../services/sprint100/honors-gpa-cutoff';

describe('checkHonorsGpaCutoffQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for honors_gpa_cutoff', () => {
    expect(checkHonorsGpaCutoffQuota(9.25, 0).permitted).toBe(true);
    expect(checkHonorsGpaCutoffQuota(13.0, 1).permitted).toBe(false);
  });
});
