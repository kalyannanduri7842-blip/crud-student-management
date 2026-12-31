import { describe, expect, it } from 'vitest';
import { classifyAbsenceAlertDays } from '../../services/sprint100/absence-alert-days';

describe('classifyAbsenceAlertDays', () => {
  it('flags healthy vs breach states for absence_alert_days', () => {
    expect(classifyAbsenceAlertDays('rec-1', 2.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyAbsenceAlertDays('rec-2', 8.0).severity).toBe('BREACH');
  });
});
