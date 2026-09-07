# Implementation Plan: Where Are We Eating & Activity Log

**Branch**: `001-where-are-we-eating` | **Status**: Approved for TDD

## Architecture Overview

The system consists of three modular layers:
1. **Activity Log Core (`lib/activity-log/index.ts`)**:
   - In-memory event ledger satisfying `REQ-001` through `REQ-007`.
   - Injected clock mechanism (`Clock` interface: `now(): number`).
   - Monotonic sequence ID generator for deterministic sorting on identical timestamps (`REQ-003`).
   - Redaction engine matching blacklisted sensitive keys (`REQ-004`).
   - Closed-interval time range filtering (`REQ-005`).

2. **Voting & Ranking Engine (`lib/voting/index.ts`)**:
   - Ranked-choice aggregation (Borda Count algorithm).
   - Deterministic tie-breaker logic (most 1st-choice ranks -> earliest submission).
   - Natural language explanation generator.
   - Integration with `ActivityLog` (recording `vote_recorded` and `winner_calculated`).

3. **User Interface (`app/page.tsx` & `components/WhereEatingVoting.tsx`)**:
   - Uses AnGiDay's curated dishes (`lib/data/dishes.ts`) and restaurants (`lib/data/quans.ts`).
   - Team voting panel: select 3-5 dishes, submit ranked preferences for teammates.
   - Result card showing Winner + Explanation + nearby restaurants + Live Activity Log drawer.

## Testing Strategy (TDD)

- Runner: Node 22 built-in native test runner (`node --experimental-strip-types --test 'tests/**/*.test.ts'`).
- Red Phase (Gate 2): Create interface shapes / stub functions that throw or return dummy values so that tests FAIL on assertions (not syntax/import errors).
- Green Phase (Gate 3): Implement minimum logic to make all test suites turn green.
