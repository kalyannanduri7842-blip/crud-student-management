export function computeScholarshipWaiverPct(cgpa: number, householdIncome: number): number {
  if (cgpa < 0 || cgpa > 10 || householdIncome < 0) throw new Error('Invalid scholarship inputs');
  if (cgpa >= 9.0 && householdIncome <= 500000) return 100;
  if (cgpa >= 8.2 && householdIncome <= 800000) return 50;
  if (cgpa >= 8.5) return 25;
  return 0;
}
