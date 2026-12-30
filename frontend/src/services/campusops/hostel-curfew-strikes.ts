export function assessCurfewEntry(minutesPastCurfew: number, monthlyStrikes: number, approvedPass: boolean) {
  if (approvedPass || minutesPastCurfew <= 10) return 'EXCUSED';
  return monthlyStrikes + 1 >= 3 ? 'WARDEN_GUARDIAN_ALERT' : 'RECORDED_STRIKE';
}
