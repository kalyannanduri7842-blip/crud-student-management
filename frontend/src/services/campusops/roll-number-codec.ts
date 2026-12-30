function checkChar(nineDigits: string): string {
  let sum = 0;
  for (let i = 0; i < nineDigits.length; i += 1) sum += Number(nineDigits[i]) * (10 - i);
  const rem = sum % 11;
  return rem === 10 ? 'X' : String(rem);
}

export function formatStudentRoll(admitYear: number, seq: number): string {
  if (!Number.isInteger(admitYear) || admitYear < 2000 || admitYear > 2099 || !Number.isInteger(seq) || seq < 1 || seq > 99999) {
    throw new Error('Invalid admission year or sequence');
  }
  const y = String(admitYear).padStart(4, '0');
  const s = String(seq).padStart(5, '0');
  return `STU-${y}-${s}-${checkChar(y + s)}`;
}

export function verifyStudentRoll(roll: string): boolean {
  const norm = roll.trim().toUpperCase();
  if (!/^STU-\d{4}-\d{5}-[0-9X]$/.test(norm)) return false;
  return checkChar(norm.slice(4, 8) + norm.slice(9, 14)) === norm[15];
}
