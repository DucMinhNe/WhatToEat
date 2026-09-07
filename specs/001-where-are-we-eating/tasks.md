# Tasks: Where Are We Eating & Activity Log

- [x] **Setup & Spec**:
  - [x] Initialize project with Spec Kit and AnGiDay dataset.
  - [x] Resolve 4 `[NEEDS CLARIFICATION]` decisions in `spec/activity-log.md` for Gate 1.
  - [x] Author feature spec (`spec.md`) and plan (`plan.md`).

- [ ] **Phase 1: TDD Red (Gate 2 Preparation)**:
  - [ ] Define types and stubs in `lib/activity-log/index.ts`.
  - [ ] Write failing unit tests in `tests/activity-log.test.ts` covering `REQ-001` through `REQ-007`.
  - [ ] Define types and stubs in `lib/voting/index.ts`.
  - [ ] Write failing unit tests in `tests/voting.test.ts` covering Borda ranking, tie-breaking, and explanation.
  - [ ] Execute `npm test` and verify tests fail cleanly on assertions.

- [ ] **Phase 2: TDD Green (Gate 3 Preparation)**:
  - [ ] Implement `ActivityLog` in `lib/activity-log/index.ts` to pass all tests.
  - [ ] Implement `VotingEngine` in `lib/voting/index.ts` to pass all tests.
  - [ ] Execute `npm test` and verify 100% green passing tests.

- [ ] **Phase 3: Integration & UI**:
  - [ ] Create `components/WhereEatingVoting.tsx` connecting dishes, voting, winner explanation, and activity log.
  - [ ] Mount component on Next.js page.
  - [ ] Validate with second model (`@review`) and document with `@documenter`.
