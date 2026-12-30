import { describe, expect, it } from 'vitest';
import { hasTimetableClash } from '../../services/campusops/timetable-clash-guard';

describe('hasTimetableClash', () => {
  it('detects same-day lecture overlaps cleanly', () => {
    const enrolled = [{ dayCode: 'MON', startMin: 540, endMin: 630 }];
    expect(hasTimetableClash(enrolled, { dayCode: 'mon', startMin: 600, endMin: 690 })).toBe(true);
    expect(hasTimetableClash(enrolled, { dayCode: 'TUE', startMin: 600, endMin: 690 })).toBe(false);
  });
});
