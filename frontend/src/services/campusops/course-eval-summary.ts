export function summarizeCourseEval(scores: readonly number[], enrolledStudents: number) {
  if (enrolledStudents <= 0 || scores.length === 0) return { avgRating: 0, responseRatePct: 0 };
  let sum = 0;
  for (const s of scores) {
    if (s < 1 || s > 5) throw new Error('Score must be 1..5');
    sum += s;
  }
  return {
    avgRating: Number((sum / scores.length).toFixed(2)),
    responseRatePct: Math.min(100, Number(((scores.length / enrolledStudents) * 100).toFixed(2))),
  };
}
