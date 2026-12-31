import { describe, expect, it } from 'vitest';
import { classifyStudyRoomMins } from '../../services/sprint100/study-room-mins';

describe('classifyStudyRoomMins', () => {
  it('flags healthy vs breach states for study_room_mins', () => {
    expect(classifyStudyRoomMins('rec-1', 75.0).severity).toMatch(/HEALTHY|WATCH/);
    expect(classifyStudyRoomMins('rec-2', 148.0).severity).toBe('BREACH');
  });
});
