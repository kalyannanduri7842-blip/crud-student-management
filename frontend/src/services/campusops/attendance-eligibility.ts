export function evaluateExamAttendance(attended: number, conducted: number) {
  if (attended < 0 || conducted <= 0 || attended > conducted) throw new Error('Invalid lecture counts');
  const pct = Number(((attended / conducted) * 100).toFixed(2));
  if (pct >= 75) return { pct, examEligible: true, classesNeededToReach75: 0 };
  const classesNeededToReach75 = Math.max(0, 3 * conducted - 4 * attended);
  return { pct, examEligible: false, classesNeededToReach75 };
}
