import { describe, expect, it } from 'vitest';
import { checkHostelDepositMinQuota } from '../../services/sprint100/hostel-deposit-min';

describe('checkHostelDepositMinQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for hostel_deposit_min', () => {
    expect(checkHostelDepositMinQuota(15000.0, 0).permitted).toBe(true);
    expect(checkHostelDepositMinQuota(31001.0, 1).permitted).toBe(false);
  });
});
