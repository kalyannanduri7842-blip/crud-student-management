import { describe, expect, it } from 'vitest';
import { findMissingPrerequisites } from '../../services/campusops/prerequisite-checker';

describe('findMissingPrerequisites', () => {
  it('identifies unmet course prerequisites case-insensitively', () => {
    expect(findMissingPrerequisites(['CS101', 'MATH201'], ['cs101'])).toEqual(['MATH201']);
  });
});
