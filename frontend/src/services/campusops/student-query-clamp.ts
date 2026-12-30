const SAFE_SORTS = new Set(['rollNumber', 'fullName', 'cgpa', 'semester']);

export function sanitizeStudentQueryPage(page: number, size: number, sortBy?: string) {
  return {
    page: Math.max(0, Math.trunc(page || 0)),
    size: Math.min(100, Math.max(1, Math.trunc(size || 25))),
    sortBy: sortBy && SAFE_SORTS.has(sortBy.trim()) ? sortBy.trim() : 'rollNumber',
  };
}
