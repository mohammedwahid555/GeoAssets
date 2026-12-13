---
name: requirements-engineering
description: Write and review requirements, business rules, acceptance criteria and design traceability for a phase-gated project. Use when drafting or changing BA/design documents, before submitting a phase for approval, or when asked to review requirements for completeness, ambiguity or traceability. Reads project facts from project/PROJECT.md.
---

# Requirements Engineering (generic)

Read `project/PROJECT.md` first (ID areas, language policy, paths, scope). Never hard-code project facts here.

## Write
1. Every requirement: ID, atomic "shall" statement, actor, **source** (brief / client answer / decision), priority, acceptance criteria.
2. Acceptance criteria as Given/When/Then, one scenario per outcome; cover **success, failure/validation, exception/edge**; derive boundaries (limit, limit+1), empty/whitespace, permissions (each role), soft-state data (deleted/inactive), concurrency, performance numbers with the measuring environment.
3. Technology-neutral in BA/Design. Anything unsourced becomes an Open Item with a proposed default — never a silent requirement.
4. Follow the project's language policy (parity of IDs/content across language files if dual).
5. Map every requirement to a Feature and every FR/BR to ≥ 1 acceptance scenario.

## Review (report PASS / ISSUE with file + ID)
Coverage of brief and client answers · source for every ID · ambiguity words ("fast", "etc.", "appropriate") · contradictions between rules · scope leakage (future items present as requirements) · technology leakage · role/permission consistency · missing negative paths · language parity · numbers that are proposed vs approved.

## Automate first
Run the project's checker (`node tools/check-docs.js`) before reviewing by hand; spend judgement only on what tools cannot check (meaning, business sense). Do not silently change client-owned decisions; raise them.
