import { describe, expect, it } from 'vitest';
import { calculateLibraryFine } from '../../services/campusops/library-fine-calc';

describe('calculateLibraryFine', () => {
  it('applies 3-day grace period and tiered late fee', () => {
    expect(calculateLibraryFine(3)).toBe(0);
    expect(calculateLibraryFine(16)).toBe(85);
  });
});
