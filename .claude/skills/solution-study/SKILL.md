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
