export function isCreditLoadPermitted(requestedCredits: number, priorCgpa: number): boolean {
  if (requestedCredits <= 0 || priorCgpa < 0 || priorCgpa > 10) return false;
  const cap = priorCgpa >= 8.0 ? 26 : priorCgpa >= 6.0 ? 22 : 18;
  return requestedCredits <= cap;
}
