export interface CourseGrade {
  readonly credits: number;
  readonly gradePoints: number;
}

export function computeSemesterGpa(grades: readonly CourseGrade[]) {
  if (grades.length === 0) return { gpa: 0, totalCredits: 0, standing: 'UNGRADED' as const };
  let totalCredits = 0;
  let weighted = 0;
  for (const g of grades) {
    if (g.credits <= 0 || g.gradePoints < 0 || g.gradePoints > 10) throw new Error('Invalid course grade');
    totalCredits += g.credits;
    weighted += g.credits * g.gradePoints;
  }
  const gpa = Number((weighted / totalCredits).toFixed(2));
  const standing = gpa >= 8.5 ? 'DEANS_LIST' : gpa >= 6.0 ? 'GOOD_STANDING' : 'ACADEMIC_WARNING';
  return { gpa, totalCredits, standing };
}
