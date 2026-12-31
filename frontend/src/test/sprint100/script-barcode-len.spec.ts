import { describe, expect, it } from 'vitest';
import { checkScriptBarcodeLenQuota } from '../../services/sprint100/script-barcode-len';

describe('checkScriptBarcodeLenQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for script_barcode_len', () => {
    expect(checkScriptBarcodeLenQuota(12.0, 0).permitted).toBe(true);
    expect(checkScriptBarcodeLenQuota(15.0, 1).permitted).toBe(false);
  });
});
