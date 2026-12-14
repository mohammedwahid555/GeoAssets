---
name: solution-study
description: Produce a justified technology/architecture comparison with a recommendation (stack, database, maps/geo, auth policy, storage, hosting, concurrency approach, test and performance strategy). Use only in the engineering-planning phase, after its start conditions in project/PROJECT.md are met.
---

# Solution Study (generic)

1. Check start conditions with the `phase-gate` skill. Read NFRs, constraints (cost/licensing/paid-service rules) and scale targets from the project docs.
2. For each decision area: list weighted criteria from the NFRs; compare ≥ 3 realistic alternatives (include "build vs buy" and the simplest option); verify facts from official sources and cite them; state cost and licensing.
3. Score, recommend, and record rejected alternatives and risks as `DEC-ENG-NN` (ADR style: context, options, decision, consequences).
4. Flag every paid or externally-dependent option for explicit client approval; adopt nothing paid by default.
5. Include a performance-test plan (documented environment, data volume, device/network profile), a scalability study beyond the initial size, security approach (e.g., OWASP ASVS mapping), and a test strategy derived from the acceptance scenarios.
6. Map every FR/NFR to a design element; unresolved items go back as Open Items.
Prefer the least complex solution that meets the NFRs.

## Engineering readiness (added after the G3 review round)
A technology study is not enough for Engineering Planning. Before submitting for approval, also produce and verify:
7. **Task-level readiness:** every task is small enough to estimate (likely ≤ 16 h, pessimistic ≤ 22 h) and has a technical specification block with: approach, components, data, rules, security, exceptions/concurrency, tests, done-when. Shared concerns (architecture, data model, API contracts, transactions, concurrency, file/DB consistency, filter state, logging) are specified **once** and referenced by section — never copied into every task, and no per-task document.
8. **Estimates:** three-point hours per task, dependencies, critical path, plus separate allowances for QA execution, bug-fix, retest and release; label allowances as assumptions and state how they will be calibrated. Never present estimates as measurements.
9. **Company/stack fit:** when the client names its own technologies, compare them explicitly (cost/licence, team reuse, maintenance, integration) and change the recommendation if the evidence says so; state the assumption about the client's team that the study cannot verify.
10. **Evidence over opinion:** where a choice depends on data quality (e.g. a boundary source), run a small reproducible comparison, keep the script and its output in `evals/`, and state its limits.
Automated check: `node tools/plan-calc.js` (readiness + math) and `node tools/check-docs.js` (task/AC/feature/requirement coverage).
