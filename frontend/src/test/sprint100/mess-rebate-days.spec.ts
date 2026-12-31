import { describe, expect, it } from 'vitest';
import { classifyMessRebateDays } from '../../services/sprint100/mess-rebate-days';

describe('classifyMessRebateDays', () => {
  it('flags healthy vs breach states for mess_rebate_days', () => {
    expect(classifyMessRebateDays('rec-1', 47.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyMessRebateDays('rec-2', 116.8).severity).toBe('BREACH');
  });
});
