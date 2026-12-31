import { describe, expect, it } from 'vitest';
import { checkChallanExpiryHQuota } from '../../services/sprint100/challan-expiry-h';

describe('checkChallanExpiryHQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for challan_expiry_h', () => {
    expect(checkChallanExpiryHQuota(36.5, 0).permitted).toBe(true);
    expect(checkChallanExpiryHQuota(94.3, 1).permitted).toBe(false);
  });
});
