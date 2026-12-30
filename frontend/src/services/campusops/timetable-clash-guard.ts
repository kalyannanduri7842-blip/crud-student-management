export interface ClassMeeting {
  readonly dayCode: string;
  readonly startMin: number;
  readonly endMin: number;
}

export function hasTimetableClash(enrolled: readonly ClassMeeting[], candidate: ClassMeeting): boolean {
  if (candidate.endMin <= candidate.startMin) throw new Error('Invalid class meeting bounds');
  const day = candidate.dayCode.trim().toUpperCase();
  return enrolled.some(
    (m) => m.dayCode.trim().toUpperCase() === day && candidate.startMin < m.endMin && m.startMin < candidate.endMin
  );
}
