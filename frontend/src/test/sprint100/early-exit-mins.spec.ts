import { describe, expect, it } from 'vitest';
import { checkEarlyExitMinsQuota } from '../../services/sprint100/early-exit-mins';

describe('checkEarlyExitMinsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for early_exit_mins', () => {
    expect(checkEarlyExitMinsQuota(7.5, 0).permitted).toBe(true);
    expect(checkEarlyExitMinsQuota(20.5, 1).permitted).toBe(false);
  });
});
