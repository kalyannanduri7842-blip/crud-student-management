import { describe, expect, it } from 'vitest';
import { classifyTransferCreditCap } from '../../services/sprint100/transfer-credit-cap';

describe('classifyTransferCreditCap', () => {
  it('flags healthy vs breach states for transfer_credit_cap', () => {
    expect(classifyTransferCreditCap('rec-1', 25.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyTransferCreditCap('rec-2', 66.0).severity).toBe('BREACH');
  });
});
