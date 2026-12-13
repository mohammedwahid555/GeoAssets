# Eval 1 — `requirements-engineering` skill, seeded-defect review

**Date:** 2026-12-13 · **Reviewer:** fresh subagent (Haiku, no prior context), given only the skill and `project/PROJECT.md` · **Input:** copy of `03-functional-requirements.en.md` with 7 seeded defects · **Tools forbidden:** the repo checker.

| # | Seeded defect | Found? |
|---|---|---|
| 1 | Ambiguous wording ("fast" list) in FR-AST-06 | ✔ |
| 2 | Empty acceptance criteria in FR-USR-05 | ✔ |
| 3 | Reference to undefined rule BR-99 in FR-MAP-06 | ✔ |
| 4 | Actor contradiction (FR-DSH-02 Admin-only vs DEC-14) | ✔ |
| 5 | Technology leakage (Leaflet/PostgreSQL) in FR-MAP-01 | ✔ |
| 6 | Out-of-scope requirement (Excel export, FR-AST-11) | ✔ |
| 7 | Unsourced requirement contradicting DEC-15 (email recovery) | ✔ |

**Result:** recall 7/7 (100%, threshold ≥ 80%); verdict DO NOT APPROVE (correct); 0 false approvals. Extra findings (9) were about the real document: valid ones were fixed (FR-USR-02 wording vs BR-16, FR-AUTH-01 username case rule, FR-AST-08 vs BR-05, FR-CAT-02 wording); others judged by-design (e.g., FR-AUTH-03/04 have no actor) or covered by `13-acceptance-criteria.md` (boundary/negative cases).
**Limits:** single run, single model, one document; not yet compared with a no-skill baseline (layer C) — planned. Re-run after any change to the skill.
