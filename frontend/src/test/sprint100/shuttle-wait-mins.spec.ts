import { describe, expect, it } from 'vitest';
import { checkShuttleWaitMinsQuota } from '../../services/sprint100/shuttle-wait-mins';

describe('checkShuttleWaitMinsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for shuttle_wait_mins', () => {
    expect(checkShuttleWaitMinsQuota(6.5, 0).permitted).toBe(true);
    expect(checkShuttleWaitMinsQuota(16.3, 1).permitted).toBe(false);
  });
});
