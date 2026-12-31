import { describe, expect, it } from 'vitest';
import { checkWaitlistOfferHQuota } from '../../services/sprint100/waitlist-offer-h';

describe('checkWaitlistOfferHQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for waitlist_offer_h', () => {
    expect(checkWaitlistOfferHQuota(12.5, 0).permitted).toBe(true);
    expect(checkWaitlistOfferHQuota(31.9, 1).permitted).toBe(false);
  });
});
