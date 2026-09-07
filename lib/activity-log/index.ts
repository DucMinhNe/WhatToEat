export interface ActivityEntry {
  id: number;
  actor: string;
  action: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface Clock {
  now(): number;
}

const SENSITIVE_KEY_PATTERN = /^(password|token|secret|credit_card|api_key|pin|ssn|auth.*)$/i;

export class ActivityLog {
  clock: Clock;
  private entries: ActivityEntry[] = [];
  private sequenceCounter = 0;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  private redactMetadata(metadata?: Record<string, unknown>): Record<string, unknown> | undefined {
    if (!metadata || typeof metadata !== "object") return undefined;
    const redacted: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(metadata)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        redacted[key] = "[REDACTED]";
      } else if (value && typeof value === "object" && !Array.isArray(value)) {
        redacted[key] = this.redactMetadata(value as Record<string, unknown>);
      } else {
        redacted[key] = value;
      }
    }
    return redacted;
  }

  record(actor: string, action: string, metadata?: Record<string, unknown>): boolean {
    if (!actor || !actor.trim() || !action || !action.trim()) {
      return false; // REQ-002: reject invalid entries
    }

    const timestamp = this.clock.now(); // REQ-007: time supplied via injected clock
    this.sequenceCounter += 1;

    const entry: ActivityEntry = {
      id: this.sequenceCounter,
      actor: actor.trim(),
      action: action.trim(),
      timestamp,
      metadata: this.redactMetadata(metadata) // REQ-004: redact sensitive metadata irreversibly
    };

    this.entries.push(entry); // REQ-001: store entry in-memory
    return true;
  }

  queryByActor(actor: string): ActivityEntry[] {
    if (!actor || !actor.trim()) return [];
    
    // REQ-003 & REQ-006: newest first, tie-break by insertion sequence descending
    const filtered = this.entries.filter((e) => e.actor === actor.trim());
    return filtered.sort((a, b) => {
      if (b.timestamp !== a.timestamp) {
        return b.timestamp - a.timestamp;
      }
      return b.id - a.id;
    });
  }

  queryByTimeRange(start: number, end: number): ActivityEntry[] {
    // REQ-005 & REQ-006: inclusive bounds [start, end], newest first
    const filtered = this.entries.filter((e) => e.timestamp >= start && e.timestamp <= end);
    return filtered.sort((a, b) => {
      if (b.timestamp !== a.timestamp) {
        return b.timestamp - a.timestamp;
      }
      return b.id - a.id;
    });
  }

  getAllEntries(): ActivityEntry[] {
    return [...this.entries].reverse();
  }
}
