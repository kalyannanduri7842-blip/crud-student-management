import { describe, expect, it } from 'vitest';
import { classifyTranscriptPdfKb } from '../../services/sprint100/transcript-pdf-kb';

describe('classifyTranscriptPdfKb', () => {
  it('flags healthy vs breach states for transcript_pdf_kb', () => {
    expect(classifyTranscriptPdfKb('rec-1', 155.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyTranscriptPdfKb('rec-2', 388.0).severity).toBe('BREACH');
  });
});
