export interface LabBatch {
  readonly batchId: string;
  readonly enrolled: number;
  readonly capacity: number;
}

export function selectOpenLabBatch(batches: readonly LabBatch[]): string | null {
  const open = batches
    .filter((b) => b.capacity - b.enrolled > 0)
    .sort((a, b) => b.capacity - b.enrolled - (a.capacity - a.enrolled) || a.batchId.localeCompare(b.batchId));
  return open.length > 0 ? open[0].batchId : null;
}
