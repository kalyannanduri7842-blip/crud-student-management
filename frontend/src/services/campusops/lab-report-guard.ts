export function isValidLabPdf(header: readonly number[], sizeBytes: number): boolean {
  if (header.length < 5 || sizeBytes <= 0 || sizeBytes > 5 * 1024 * 1024) return false;
  return header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46 && header[4] === 0x2d;
}
