# 03 — Performance, Test and Delivery Plan (draft v2)

Status: **DRAFT v3 for final G3 review — not approved.**

## 1. Performance plan (NFR-PERF-01…04)
Targets: page load ≤ 3 s including the map with 10,000 assets; search/filter ≤ 2 s; proximity ≤ 1 s (proposed). **None is proven**; they are measured in task T-04-2 and reported with the environment.
| Item | Plan |
|---|---|
| Environment | Recorded with every result: CPU/RAM/disk, OS, database version, container limits, network profile, browser/device profile |
| Data | The approved 10,000-asset synthetic dataset (T-04-1) |
| Concurrency | The 50 is an **account count**; extra parallel-session tests are an engineering study (T-04-4), not an acceptance condition |
| Method | Repeated runs, median and p95, cold and warm cache, desktop and a throttled phone profile; tools chosen at G4 (free) |
| Scalability | 100,000 assets is a **future-scale study** (T-04-3): find the first bottleneck and propose a step; not a new acceptance criterion |
| Design levers | server pagination, GiST index, one compressed map payload with client clustering, trigram indexes only if the study justifies them |

## 2. Test strategy
- **Derivation:** one test case per acceptance scenario (130, generated in `05-test-case-matrix.md`); each scenario has one owner task (`06`), shared scenarios are referenced, never duplicated.
- **Levels:** unit (pure Domain rules, normalization vectors), integration against a real PostGIS container (proximity, boundary, FK, concurrency, last-Admin race, image fault injection), E2E for UI flows in AR/RTL and EN/LTR and a phone viewport, authorization matrix, performance.
- **Result rule:** a mandatory test that is skipped, blocked, not run or failed is **not a pass**. Regression scope by change impact (R0–R3, `PROJECT-TRACKING` §4).
- **Bugs:** linked to task, fix and retest evidence; closed manually after independent verification; never auto-closed by a PR.
- **Implemented ≠ accepted ≠ delivered:** tracked as separate states per feature.

## 3. Test data (NFR-DATA-02)
Seeded deterministic generator (T-04-1): 10,000 assets around Saudi cities, mixed AR/EN names, all statuses/categories, near-duplicate pairs at ±1 cm around 10 m, soft-deleted rows, one category used only by deleted assets, points next to the border/coast.

## 4. Delivery plan and time estimate for the remaining cycle
**Two plans exist and are not mixed:** this section is the **Traditional Development Baseline** (one developer without AI), kept for the final comparison; the AI-assisted plan is `08-ai-assisted-delivery-plan.md`.
Source: `06-task-breakdown.md` (42 tasks, three-point hours, dependencies). Reproduce with `node tools/plan-calc.js`; the block below is regenerated output.
```
tasks: 42; readiness errors: 0
TRADITIONAL DEVELOPMENT BASELINE (one developer, no AI; PERT mean hours)
by milestone: M0 33.2 · M1 67.7 · M2 85.2 · M3 81.0 · M4 54.8 · QA 26.8 · Release 15.7
implementation 321.8 + QA execution 26.8 + bug-fix allowance 80.5 (25%) + retest 24.1 (30% of fix) + release 15.7 = TOTAL 468.9 h (task-error σ ≈ 8.4 h; allowances are assumptions)
build path (code dependencies only, 93.8 h): T-00-1 → T-00-3 → T-01-1 → T-01-2 → T-02-1 → T-02-3 → T-03-1 → T-03-2 → T-03-3 → T-03-8
completion path (code + integration/test dependencies + bug-fix + retest, 238.9 h): T-00-1 → T-00-3 → T-01-1 → T-01-2 → T-02-1 → T-02-3 → T-03-1 → T-03-2 → T-03-3 → T-03-8 → T-04-2 → T-04-3 → T-05-2 → T-05-F → T-05-R → T-06-1
parallel waves (completion graph): W0[1] W1[4] W2[3] W3[3] W4[4] W5[3] W6[4] W7[7] W8[5] W9[2] W10[2] W11[1] W12[1] W13[2]
≈ 78.2 working days with 1 developer(s) at 6 productive h/day (lower bound)
≈ 39.8 working days with 2 developer(s) at 6 productive h/day (lower bound)
≈ 39.8 working days with 3 developer(s) at 6 productive h/day (lower bound)
```
Reading the numbers:
- Hours are focused engineering hours of one experienced developer-equivalent, including tests written with each task. They are **planning estimates, not measurements**; the σ above covers only random task error, not systematic bias (the allowances and the unverified items below dominate the uncertainty).
- Bug-fix (25 % of implementation) and retest (30 % of bug-fix) are **assumptions** to be replaced by actuals after M0/M1.
- The calendar rows are lower bounds (shared work vs critical path) at 6 productive hours/day; they ignore waiting for client review/approval, which is not engineering time.
- AI-assisted wall-clock and token cost are **not** extrapolated from these hours; they are measured per round with `tools/usage-report.js` and `tools/worklog.js` and compared with the hours here after M0.
- The **completion path** is much longer than the **build path** because testing, bug-fix and retest cannot be skipped; it, not the build path, is the schedule-driving figure.
- Largest risks to the estimate: self-hosted tiles with good Arabic labels (T-03-7, P=20 h, may fail), map screen complexity (T-03-8), image fault-injection (T-03-11), real-DB behaviour of the exact 10 m rule (T-03-4).

| Milestone | Scope | Exit evidence |
|---|---|---|
| M0 Foundations | skeleton, pipeline, DB, boundary, first Admin, frontend shell | pipeline green; migrations on empty DB; boundary tests |
| M1 Access | first Admin, login, authorization, users, tile evaluation (started early because it is the riskiest item) | AC-AUTH, AC-USR |
| M2 Catalogue | categories, asset core/form, location, proximity, edit, delete | AC-CAT, AC-AST, AC-LOC, AC-PRX, AC-EDT, AC-DEL |
| M3 Discovery | search/list, map, details, dashboard, images | AC-LST, AC-MAP, AC-DTL, AC-DSH, AC-IMG |
| M4 Quality | dataset, performance, studies, i18n/accessibility, security pass | AC-DAT, AC-PRF, AC-I18N, AC-SEC + reports |
| QA / Release | 130 test cases, bug-fix, retest, packaging | G5 / G6 evidence |
Dependencies are split into code dependencies (build path) and completion dependencies (integration/test/feature completion); the completion path includes bug-fix and retest, and Release cannot start before all QA, bug-fix and retest (enforced by `plan-calc`). Each milestone ends with a G4 review; per-feature human approval is not required (DEC-32) but substantial deviations from the agreed design are shown for review.

## 5. GitHub setup
Labels, milestones M0–M4, one issue per feature and gate by `node tools/github-bootstrap.js` (dry-run now; `--apply` needs `gh` installed and authenticated by the owner), PR template (Closes for tasks, Refs for bugs). CI: `.github/workflows/docs-and-tests.yml` runs the documentation/matrix/estimate checks and the prototype rule tests on free runners (client approved free GitHub Actions); the same commands run locally, so evidence is re-runnable either way.
