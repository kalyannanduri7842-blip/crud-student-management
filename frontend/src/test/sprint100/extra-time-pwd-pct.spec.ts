import { describe, expect, it } from 'vitest';
import { classifyExtraTimePwdPct } from '../../services/sprint100/extra-time-pwd-pct';

describe('classifyExtraTimePwdPct', () => {
  it('flags healthy vs breach states for extra_time_pwd_pct', () => {
    expect(classifyExtraTimePwdPct('rec-1', 41.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyExtraTimePwdPct('rec-2', 56.1).severity).toBe('BREACH');
  });
});
