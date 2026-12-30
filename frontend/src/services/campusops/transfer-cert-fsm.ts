const GRAPH: Record<string, readonly string[]> = {
  REQUESTED: ['LIBRARY_CLEARED', 'CANCELLED'],
  LIBRARY_CLEARED: ['ACCOUNTS_CLEARED', 'CANCELLED'],
  ACCOUNTS_CLEARED: ['ISSUED'],
  ISSUED: [],
  CANCELLED: [],
};

export function canTransitionTcStatus(fromState: string, toState: string): boolean {
  return (GRAPH[fromState.trim().toUpperCase()] ?? []).includes(toState.trim().toUpperCase());
}
