export function canPromoteStudentYear(earnedCredits: number, minRequiredCredits: number, activeBacklogs: number): boolean {
  if (earnedCredits < 0 || minRequiredCredits <= 0 || activeBacklogs < 0) return false;
  return earnedCredits >= minRequiredCredits && activeBacklogs <= 2;
}
