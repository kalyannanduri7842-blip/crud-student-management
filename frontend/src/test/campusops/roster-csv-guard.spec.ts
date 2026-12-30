import { describe, expect, it } from 'vitest';
import { sanitizeRosterCsvCell } from '../../services/campusops/roster-csv-guard';

describe('sanitizeRosterCsvCell', () => {
  it('sanitizes formula payloads in exported student CSV tables', () => {
    expect(sanitizeRosterCsvCell('=1+1')).toBe('"\'=1+1"');
  });
});
