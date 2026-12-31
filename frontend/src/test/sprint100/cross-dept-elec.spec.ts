import { describe, expect, it } from 'vitest';
import { classifyCrossDeptElec } from '../../services/sprint100/cross-dept-elec';

describe('classifyCrossDeptElec', () => {
  it('flags healthy vs breach states for cross_dept_elec', () => {
    expect(classifyCrossDeptElec('rec-1', 2.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyCrossDeptElec('rec-2', 7.0).severity).toBe('BREACH');
  });
});
