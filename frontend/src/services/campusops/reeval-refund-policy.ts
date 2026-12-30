export function isReevalFeeRefundable(originalMarks: number, revisedMarks: number): boolean {
  if (originalMarks < 0 || revisedMarks < 0) throw new Error('Marks cannot be negative');
  return revisedMarks - originalMarks >= 5;
}
