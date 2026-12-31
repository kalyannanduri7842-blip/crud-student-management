import { describe, expect, it } from 'vitest';
import { checkMentorMeetingsQQuota } from '../../services/sprint100/mentor-meetings-q';

describe('checkMentorMeetingsQQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for mentor_meetings_q', () => {
    expect(checkMentorMeetingsQQuota(7.0, 0).permitted).toBe(true);
    expect(checkMentorMeetingsQQuota(16.0, 1).permitted).toBe(false);
  });
});
