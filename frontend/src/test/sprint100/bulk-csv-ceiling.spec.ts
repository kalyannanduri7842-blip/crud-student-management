import { describe, expect, it } from 'vitest';
import { classifyBulkCsvCeiling } from '../../services/sprint100/bulk-csv-ceiling';

describe('classifyBulkCsvCeiling', () => {
  it('flags healthy vs breach states for bulk_csv_ceiling', () => {
    expect(classifyBulkCsvCeiling('rec-1', 1000.5).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyBulkCsvCeiling('rec-2', 2600.7).severity).toBe('BREACH');
  });
});
