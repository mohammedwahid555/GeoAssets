# Phase 3 — Engineering Planning & Technical Specification (DRAFT in progress; G3 not approved)

Start condition: G1 approved ✔ (2026-12-13) **and** Product Design submitted; runs in parallel with the visual review (DEC-36). Implementation requires explicit approval of this phase (G3, hard).

## Expected outputs
1. Technology study with comparison + recommendation (skill `solution-study`): maps/geo provider for Saudi Arabia (no paid service without approval), KSA boundary source & verification (DEC-18), stack, database (spatial support for the 10 m proximity query), image storage/protection/processing, hosting for demo/test.
2. Authentication: password strength, failed-login handling, lockout, session policy with justification (DEC-15); "effective on next protected request" mechanism (DEC-16); secure creation of the first Admin (DEC-24).
3. Concurrent-edit handling study with recommendation (DEC-24) — not a pre-approved business requirement.
4. Architecture, data model, API outline, security design (server-side RBAC, technical/security logging), i18n/RTL and date handling.
5. Performance plan: page load ≤ 3 s, search/filter ≤ 2 s; **documented test environment and conditions**; scalability study beyond 10,000 assets (DEC-20).
6. Test strategy (test cases derived from `13-acceptance-criteria.md`), test-data plan (10,000 assets, DEC-27), tasks per feature, delivery plan, GitHub setup (Projects, Actions).

## Delivered drafts (2026-12-13, G3 not approved)
`01` technology study · `02` technical specification · `03` performance/test/delivery plan · `04` open items · `05` test-case matrix (generated: `node tools/gen-test-matrix.js`, freshness: `--check`) · `06` task breakdown · `07` Arabic approval package. Checks: `node tools/check-docs.js` now also verifies every FR/NFR is mapped in `02` and every feature has a task in `06`.
- `09-implementation-tracker.md` — Epic → Feature → Task → Subtask checklist (generated; unticked until Implementation).
