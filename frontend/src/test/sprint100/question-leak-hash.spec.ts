import { describe, expect, it } from 'vitest';
import { classifyQuestionLeakHash } from '../../services/sprint100/question-leak-hash';

describe('classifyQuestionLeakHash', () => {
  it('flags healthy vs breach states for question_leak_hash', () => {
    expect(classifyQuestionLeakHash('rec-1', 100.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyQuestionLeakHash('rec-2', 103.0).severity).toBe('BREACH');
  });
});
