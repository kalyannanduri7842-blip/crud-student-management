export function classifyDropAddPeriod(daysSinceTermStart: number) {
  if (daysSinceTermStart < 0) return 'PRE_ENROLLMENT';
  if (daysSinceTermStart <= 14) return 'OPEN_DROP_ADD';
  if (daysSinceTermStart <= 45) return 'WITHDRAW_W_GRADE';
  return 'LOCKED';
}
