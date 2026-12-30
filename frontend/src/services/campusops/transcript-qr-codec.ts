export function isValidTranscriptQr(payload: string): boolean {
  const p = payload.trim().split('|');
  return (
    p.length === 4 &&
    p[0] === 'TRN1' &&
    /^STU-\d{4}-\d{5}-[0-9X]$/.test(p[1]) &&
    /^20\d{2}-(FALL|SPRING|SUMMER)$/.test(p[2]) &&
    /^[a-f0-9]{12}$/.test(p[3])
  );
}
