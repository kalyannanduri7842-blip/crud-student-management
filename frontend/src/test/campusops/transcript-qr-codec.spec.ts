import { describe, expect, it } from 'vitest';
import { isValidTranscriptQr } from '../../services/campusops/transcript-qr-codec';

describe('isValidTranscriptQr', () => {
  it('accepts signed term transcript tokens and rejects tampered digests', () => {
    expect(isValidTranscriptQr('TRN1|STU-2026-00012-4|2026-FALL|a1b2c3d4e5f6')).toBe(true);
    expect(isValidTranscriptQr('TRN1|STU-2026-00012-4|2026-FALL|short')).toBe(false);
  });
});
