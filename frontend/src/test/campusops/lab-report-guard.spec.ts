import { describe, expect, it } from 'vitest';
import { isValidLabPdf } from '../../services/campusops/lab-report-guard';

describe('isValidLabPdf', () => {
  it('verifies %PDF- header bytes inside 5MB budget', () => {
    expect(isValidLabPdf([0x25, 0x50, 0x44, 0x46, 0x2d], 102400)).toBe(true);
    expect(isValidLabPdf([0x50, 0x4b, 0x03, 0x04, 0x14], 102400)).toBe(false);
  });
});
