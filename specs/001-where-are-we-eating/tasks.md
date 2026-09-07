# Tasks: Where Are We Eating & Activity Log

- [x] **Setup & Spec**:
  - [x] Initialize project with GitHub Spec Kit (`specify-cli`) and AnGiDay Vietnamese food dataset.
  - [x] Resolve 4 `[NEEDS CLARIFICATION]` decisions in `spec/activity-log.md` for Gate 1.
  - [x] Author feature spec (`spec.md`) and plan (`plan.md`).

- [x] **Phase 1: TDD Red (Gate 2 Preparation)**:
  - [x] Define types and stubs in `lib/activity-log/index.ts`.
  - [x] Write failing unit tests in `tests/activity-log.test.ts` covering `REQ-001` through `REQ-007`.
  - [x] Define types and stubs in `lib/voting/index.ts`.
  - [x] Write failing unit tests in `tests/voting.test.ts` covering Borda ranking, tie-breaking, and explanation.
  - [x] Execute `npm test` and verify tests fail cleanly on assertions (Commit `40c8bb6`).

- [x] **Phase 2: TDD Green (Gate 3 Preparation)**:
  - [x] Implement `ActivityLog` in `lib/activity-log/index.ts` to pass all tests.
  - [x] Implement `VotingEngine` in `lib/voting/index.ts` to pass all tests.
  - [x] Execute `npm test` and verify 100% green passing tests (10/10 passing).

- [x] **Phase 3: Integration & UI**:
  - [x] Create `components/TeamVotingModal.tsx` connecting dishes, voting, winner explanation, and live activity log.
  - [x] Mount component on Next.js page via `components/Header.tsx` and `components/HomeExperience.tsx`.
  - [x] Produce application README and architecture slide.
