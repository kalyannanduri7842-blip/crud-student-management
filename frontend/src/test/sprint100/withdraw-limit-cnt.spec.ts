import { describe, expect, it } from 'vitest';
import { classifyWithdrawLimitCnt } from '../../services/sprint100/withdraw-limit-cnt';

describe('classifyWithdrawLimitCnt', () => {
  it('flags healthy vs breach states for withdraw_limit_cnt', () => {
    expect(classifyWithdrawLimitCnt('rec-1', 3.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyWithdrawLimitCnt('rec-2', 9.0).severity).toBe('BREACH');
  });
});
