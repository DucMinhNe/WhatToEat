# Feature Specification: Where Are We Eating & Activity Log

**Feature Branch**: `001-where-are-we-eating`
**Status**: Draft / Planned
**Input**: Group food ranking, winner selection with explanation, and mandatory activity log

## Purpose & Overview

"Where are we eating?" (Hôm nay ăn gì?) solves the office lunchtime dilemma. Teammates rank their preferred dishes/restaurants from the curated AnGiDay Vietnamese food catalog. The system computes the consensus winner using Borda count, handles ties deterministically, explains why that dish won, and logs every audit event into an in-memory Activity Log.

---

## User Scenarios & Testing

### User Story 1 - Mandatory Activity Log (Priority: P1)
Record all actions (votes cast, winner calculated, query events) in an in-memory store according to `spec/activity-log.md`.

**Acceptance Scenarios**:
1. **REQ-001**: Given valid actor, action, timestamp and metadata, when recorded, then stored and retrievable.
2. **REQ-002**: Given empty/missing actor or action, when recorded, then rejected without recording.
3. **REQ-003**: Given query by actor, return entries newest first. Equal timestamps resolved stably by insertion order sequence (descending).
4. **REQ-004**: Given metadata containing sensitive keys (`password`, `token`, `secret`, `api_key`), store `[REDACTED]` irreversibly.
5. **REQ-005**: Given time range query `[start, end]`, return entries where `start <= timestamp <= end` (inclusive).
6. **REQ-006**: Given query matching no entries, return empty array `[]`.
7. **REQ-007**: Clock must be injected by caller; system clock is never read directly.

---

### User Story 2 - Ranked-Choice Voting & Deterministic Winner (Priority: P1)
Teammates submit ranked preferences over candidate dishes. The system computes scores using Borda Count.

**Acceptance Scenarios**:
1. Given $N$ options, rank 1 receives $N$ points, rank 2 receives $N-1$, down to 1 point.
2. The dish with the highest aggregate points wins.
3. **Tie-breaking**: If two dishes tie in points, the dish with the most 1st-place votes wins. If still tied, the dish with earlier first submission wins.
4. An event `vote_cast` and `winner_determined` are recorded into the Activity Log.

---

### User Story 3 - Explainable Outcome (Priority: P2)
The system outputs a clear, human-readable reason why the winning option won.

**Acceptance Scenarios**:
1. Return total points, rank breakdown, and comparison against runner-up.
2. Example: *"Phở Bò won with 14 points (3 first-place votes), edging out Cơm Tấm (11 points)."*

---

### User Story 4 - Interactive UI & Food Data Integration (Priority: P3)
Integrate with the rich AnGiDay dataset (`lib/data/dishes.ts` and `lib/data/quans.ts`) so team members can visually pick dishes, submit ranks, view the winner with top nearby restaurants in HCM/HN/ĐN, and view the Activity Log.

---

## Edge Cases

1. Zero votes cast: System rejects calculation with meaningful error.
2. Single voter: Winner determined cleanly with 100% agreement.
3. Complete tie: Broken deterministically by 1st-place votes or stable submission order.
4. Identical timestamps on log entries: Preserved and sorted deterministically.
