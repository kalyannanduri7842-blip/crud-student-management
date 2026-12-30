export function interleaveExamSeating(cohortA: readonly string[], cohortB: readonly string[]): string[] {
  const arranged: string[] = [];
  const max = Math.max(cohortA.length, cohortB.length);
  for (let i = 0; i < max; i += 1) {
    if (i < cohortA.length) arranged.push(cohortA[i]);
    if (i < cohortB.length) arranged.push(cohortB[i]);
  }
  return arranged;
}
