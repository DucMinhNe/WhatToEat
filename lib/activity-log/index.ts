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

const SENSITIVE_TOKENS = new Set([
  "password",
  "passwd",
  "token",
  "secret",
  "pin",
  "ssn",
  "auth",
  "authorization",
  "authenticate",
]);

const SENSITIVE_PHRASE_PATTERN = /(?:^|_)(?:credit_card|api_key)(?:_|$)/;

function isSensitiveKey(key: string): boolean {
  const normalized = key
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[-\s.]+/g, "_")
    .toLowerCase();

  if (SENSITIVE_PHRASE_PATTERN.test(normalized)) {
    return true;
  }

  return normalized
    .split("_")
    .some((part) => SENSITIVE_TOKENS.has(part));
}

export class ActivityLog {
  clock: Clock;
  private entries: ActivityEntry[] = [];
  private sequenceCounter = 0;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  private redactValue(value: unknown, ancestors: WeakSet<object>): unknown {
    if (value === null || typeof value !== "object") {
      return value;
    }

    if (value instanceof Date) {
      return new Date(value.getTime());
    }

    if (value instanceof RegExp) {
      return new RegExp(value.source, value.flags);
    }

    if (ancestors.has(value)) {
      return "[Circular]";
    }

    ancestors.add(value);
    try {
      if (Array.isArray(value)) {
        return value.map((item) => this.redactValue(item, ancestors));
      }

      const redacted: Record<string, unknown> = {};
      for (const [key, entryValue] of Object.entries(value as Record<string, unknown>)) {
        if (isSensitiveKey(key)) {
          redacted[key] = "[REDACTED]";
        } else {
          redacted[key] = this.redactValue(entryValue, ancestors);
        }
      }
      return redacted;
    } finally {
      ancestors.delete(value);
    }
  }

  private redactMetadata(metadata?: Record<string, unknown>): Record<string, unknown> | undefined {
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return undefined;
    return this.redactValue(metadata, new WeakSet<object>()) as Record<string, unknown>;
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
