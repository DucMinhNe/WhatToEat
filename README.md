# WhatToEat (Ăn Gì Đây) — Where Are We Eating?

> Built for FPT × GitHub Copilot Hackathon with Spec-Driven Development & GitHub Spec Kit.

## 1. What this is

WhatToEat solves the daily office dilemma of deciding where to eat lunch with your team. Teammates submit ranked preferences over curated dishes, and the application calculates the consensus winner using the Borda Count algorithm, explains why that dish won, locates top-rated restaurants nearby in Ho Chi Minh City, Hanoi, and Da Nang, and preserves an in-memory audit trail of every vote and decision.

## 2. Running it

### Prerequisites
- Node.js 20+ (tested on Node.js v22.16.0)
- npm 10+

### Setup & Launch
```bash
# 1. Clone repository & install dependencies
git clone <repo-url>
cd WhatToEat
npm install

# 2. Run local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Click the **"Bầu chọn nhóm"** button in the header to run group voting.

## 3. Running the tests

The project uses Node.js's built-in native test runner with zero third-party testing bloat:

```bash
npm test
```

### Healthy Result
```text
TAP version 13
# Subtest: test_REQ_001_record_and_query_entry
ok 1 - test_REQ_001_record_and_query_entry
# Subtest: test_REQ_002_reject_invalid_entries
ok 2 - test_REQ_002_reject_invalid_entries
# Subtest: test_REQ_003_query_by_actor_most_recent_first_and_stable_tiebreak
ok 3 - test_REQ_003_query_by_actor_most_recent_first_and_stable_tiebreak
# Subtest: test_REQ_004_redact_sensitive_metadata_irreversibly
ok 4 - test_REQ_004_redact_sensitive_metadata_irreversibly
# Subtest: test_REQ_005_query_by_time_range_inclusive
ok 5 - test_REQ_005_query_by_time_range_inclusive
# Subtest: test_REQ_006_query_with_no_matches_returns_empty_array
ok 6 - test_REQ_006_query_with_no_matches_returns_empty_array
# Subtest: test_REQ_007_time_is_supplied_via_injected_clock
ok 7 - test_REQ_007_time_is_supplied_via_injected_clock
# Subtest: test_VOTE_001_borda_count_winner_selection
ok 8 - test_VOTE_001_borda_count_winner_selection
# Subtest: test_VOTE_002_tie_breaking_by_first_place_votes
ok 9 - test_VOTE_002_tie_breaking_by_first_place_votes
# Subtest: test_VOTE_003_human_readable_explanation_produced
ok 10 - test_VOTE_003_human_readable_explanation_produced
1..10
# tests 10
# suites 0
# pass 10
# fail 0
```

## 4. How it's built

The application is structured in four core modules:
- **`lib/activity-log/index.ts`**: Implements the mandatory in-memory event ledger (`REQ-001` through `REQ-007`) with clock injection, monotonic sequence ID tie-breaking, irreversible metadata redaction, and bounded time querying.
- **`lib/voting/index.ts`**: Ranked-choice voting engine computing Borda count scores, resolving ties via first-choice counts and submission order, and generating natural language outcome explanations.
- **`components/TeamVotingModal.tsx`**: Interactive Next.js modal connecting real Vietnamese dishes (`lib/data/dishes.ts`), teammate ballots, winner computation, restaurant suggestions (`lib/data/quans.ts`), and a live audit log viewer.
- **`specs/001-where-are-we-eating/`**: Spec-Driven Development artifacts (`spec.md`, `plan.md`, `tasks.md`) scaffolded and maintained via GitHub Spec Kit.

## 5. Decisions

The specification left four key ambiguity points open under `[NEEDS CLARIFICATION]`. Here is what the team resolved:

| ID | Decision | Why |
| --- | --- | --- |
| **REQ-003** | Break ties on identical timestamps using insertion sequence in descending order (newest first). | Guarantees deterministic, stable ordering across repeated queries even when clock resolution is coarse. |
| **REQ-004** | Redact metadata keys matching `password`, `token`, `secret`, `credit_card`, `api_key` replacing them with `"[REDACTED]"`. Redaction is irreversible. | Secures credentials and sensitive customer data from in-memory audit logs, removing decryption risk vectors. |
| **REQ-005** | Time range queries are inclusive on both boundaries (`start <= timestamp <= end`). | Matches user intuition when querying point-in-time events and closed business windows. |
| **REQ-006** | Return an empty collection `[]` when queries match no entries, treating unknown actors and zero actions identically. | The log is an event ledger rather than an actor directory; prevents unnecessary error branches in calling code. |
