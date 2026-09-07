import test from "node:test";
import assert from "node:assert/strict";
import { ActivityLog, type Clock } from "../lib/activity-log/index.ts";

class TestClock implements Clock {
  currentTime: number;
  constructor(currentTime: number) {
    this.currentTime = currentTime;
  }
  now(): number {
    return this.currentTime;
  }
  setTime(time: number): void {
    this.currentTime = time;
  }
  advance(delta: number): void {
    this.currentTime += delta;
  }
}

test("test_REQ_001_record_and_query_entry", () => {
  const clock = new TestClock(1000);
  const log = new ActivityLog(clock);

  const success = log.record("alice", "view_menu", { category: "noodles" });
  assert.equal(success, true, "Record should return true on success");

  const results = log.queryByActor("alice");
  assert.equal(results.length, 1);
  assert.equal(results[0].actor, "alice");
  assert.equal(results[0].action, "view_menu");
  assert.equal(results[0].timestamp, 1000);
  assert.deepEqual(results[0].metadata, { category: "noodles" });
});

test("test_REQ_002_reject_invalid_entries", () => {
  const clock = new TestClock(1000);
  const log = new ActivityLog(clock);

  // Reject empty actor
  const res1 = log.record("", "login");
  assert.equal(res1, false);

  // Reject empty action
  const res2 = log.record("bob", "");
  assert.equal(res2, false);

  // Reject whitespace-only actor/action
  const res3 = log.record("   ", "login");
  assert.equal(res3, false);

  // Ensure nothing was stored
  assert.equal(log.queryByActor("bob").length, 0);
});

test("test_REQ_003_query_by_actor_most_recent_first_and_stable_tiebreak", () => {
  const clock = new TestClock(1000);
  const log = new ActivityLog(clock);

  // Record at time 1000
  log.record("charlie", "action_1");

  // Advance time to 2000
  clock.setTime(2000);
  log.record("charlie", "action_2");

  // Record action_3 at same timestamp 2000 (tie case)
  log.record("charlie", "action_3");

  const results = log.queryByActor("charlie");
  assert.equal(results.length, 3);
  // Most recent first: action_3 (latest insertion at 2000), then action_2 (at 2000), then action_1 (at 1000)
  assert.equal(results[0].action, "action_3");
  assert.equal(results[1].action, "action_2");
  assert.equal(results[2].action, "action_1");
});

test("test_REQ_004_redact_sensitive_metadata_irreversibly", () => {
  const clock = new TestClock(1000);
  const log = new ActivityLog(clock);

  log.record("david", "submit_order", {
    orderId: "ORD-99",
    password: "supersecretpassword",
    token: "bearer-token-12345",
    credit_card: "4111-2222-3333-4444"
  });

  const results = log.queryByActor("david");
  assert.equal(results.length, 1);
  const meta = results[0].metadata as Record<string, string>;
  assert.equal(meta.orderId, "ORD-99");
  assert.equal(meta.password, "[REDACTED]");
  assert.equal(meta.token, "[REDACTED]");
  assert.equal(meta.credit_card, "[REDACTED]");
});

test("test_REQ_005_query_by_time_range_inclusive", () => {
  const clock = new TestClock(100);
  const log = new ActivityLog(clock);

  clock.setTime(100);
  log.record("emma", "e1");

  clock.setTime(200);
  log.record("emma", "e2");

  clock.setTime(300);
  log.record("emma", "e3");

  // Exact bounds 100 to 200 inclusive should include e1 and e2, but not e3
  const results = log.queryByTimeRange(100, 200);
  assert.equal(results.length, 2);
  assert.equal(results[0].action, "e2");
  assert.equal(results[1].action, "e1");
});

test("test_REQ_006_query_with_no_matches_returns_empty_array", () => {
  const clock = new TestClock(1000);
  const log = new ActivityLog(clock);

  const actorResults = log.queryByActor("non_existent_actor");
  assert.ok(Array.isArray(actorResults));
  assert.equal(actorResults.length, 0);

  const timeResults = log.queryByTimeRange(5000, 6000);
  assert.ok(Array.isArray(timeResults));
  assert.equal(timeResults.length, 0);
});

test("test_REQ_007_time_is_supplied_via_injected_clock", () => {
  let clockCallCount = 0;
  const mockClock: Clock = {
    now: () => {
      clockCallCount++;
      return 1700000000;
    }
  };

  const log = new ActivityLog(mockClock);
  log.record("frank", "ping");

  assert.ok(clockCallCount >= 1, "Clock now() must be invoked by record()");
  const entries = log.queryByActor("frank");
  assert.equal(entries.length, 1);
  assert.equal(entries[0].timestamp, 1700000000);
});
