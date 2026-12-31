import { describe, expect, it } from 'vitest';
import { checkSearchQueryMsQuota } from '../../services/sprint100/search-query-ms';

describe('checkSearchQueryMsQuota', () => {
  it('permits inside bounds and rejects quota exhaustion for search_query_ms', () => {
    expect(checkSearchQueryMsQuota(62.5, 0).permitted).toBe(true);
    expect(checkSearchQueryMsQuota(155.5, 1).permitted).toBe(false);
  });
});
