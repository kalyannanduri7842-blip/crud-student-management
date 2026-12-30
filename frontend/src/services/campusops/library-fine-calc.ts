export function calculateLibraryFine(daysOverdue: number): number {
  if (daysOverdue < 0) throw new Error('daysOverdue cannot be negative');
  if (daysOverdue <= 3) return 0;
  const billable = daysOverdue - 3;
  return Math.min(11, billable) * 5 + Math.max(0, billable - 11) * 15;
}
