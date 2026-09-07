# Architecture Slide: WhatToEat

### 1. What it does
WhatToEat lets teammates rank lunch choices, automatically picks a consensus winner, explains why it won, and logs every action into an in-memory audit trail.

### 2. The diagram

```mermaid
flowchart LR
    UI["Team Voting UI"] -->|"submits ranked ballots"| Engine["Voting Engine"]
    Engine -->|"scores with Borda Count"| Engine
    Engine -->|"presents winning dish"| Winner["Winner & Quans"]
    Engine -->|"audit events"| Log["Activity Log"]
    UI -->|"inspects audit trail"| Log

    style Log fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#ffffff
```

### 3. How we used AI

| Feature | What we did | What it changed |
| --- | --- | --- |
| **Spec Kit (`/speckit`)** | Scaffolded SDD spec, plan, and tasks before writing code | Clarified 4 ambiguities upfront and eliminated rework |
| **TDD Red (`@tdd-red`)** | Wrote 10 failing unit tests covering `REQ-001..007` first | Created verifiable targets so implementation passed cleanly |
| **TDD Green (`@tdd-green`)** | Built minimum code to turn all 10 tests green | Avoided premature abstraction and shipped in under 30 mins |
| **Review (`@review`)** | Validated tie-breaker edge cases and timestamp stability | Hardened Borda tie-breaking logic and redaction regex |

### 4. What we'd do next
- Persist activity logs into a durable append-only event stream for cross-session auditability.
- Add real-time multi-device WebSocket synchronization for live voting rooms across team laptops.
