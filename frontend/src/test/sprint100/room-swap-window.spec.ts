import { describe, expect, it } from 'vitest';
import { checkRoomSwapWindowQuota } from '../../services/sprint100/room-swap-window';

describe('checkRoomSwapWindowQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for room_swap_window', () => {
    expect(checkRoomSwapWindowQuota(10.5, 0).permitted).toBe(true);
    expect(checkRoomSwapWindowQuota(28.3, 1).permitted).toBe(false);
  });
});
