export interface ActivityEntry {
  id?: number;
  actor: string;
  action: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface Clock {
  now(): number;
}

export class ActivityLog {
  clock: Clock;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  record(actor: string, action: string, metadata?: Record<string, unknown>): boolean {
    // Stub for TDD Red Phase: does not store yet
    return false;
  }

  queryByActor(actor: string): ActivityEntry[] {
    // Stub for TDD Red Phase
    return [];
  }

  queryByTimeRange(start: number, end: number): ActivityEntry[] {
    // Stub for TDD Red Phase
    return [];
  }
}
