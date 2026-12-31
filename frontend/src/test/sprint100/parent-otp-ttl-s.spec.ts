import { describe, expect, it } from 'vitest';
import { checkParentOtpTtlSQuota } from '../../services/sprint100/parent-otp-ttl-s';

describe('checkParentOtpTtlSQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for parent_otp_ttl_s', () => {
    expect(checkParentOtpTtlSQuota(180.0, 0).permitted).toBe(true);
    expect(checkParentOtpTtlSQuota(373.0, 1).permitted).toBe(false);
  });
});
