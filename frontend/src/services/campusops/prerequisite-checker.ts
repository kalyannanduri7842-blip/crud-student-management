export function findMissingPrerequisites(requiredCodes: readonly string[], passedCodes: readonly string[]): string[] {
  const passed = new Set(passedCodes.map((c) => c.trim().toUpperCase()));
  return requiredCodes.map((c) => c.trim().toUpperCase()).filter((c) => c && !passed.has(c));
}
