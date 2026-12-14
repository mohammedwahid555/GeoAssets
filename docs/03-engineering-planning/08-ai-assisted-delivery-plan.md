# 08 — AI-Assisted Delivery Plan (initial, to be calibrated)

Status: **DRAFT for G3 — a hypothesis to be calibrated, not a promise.** It sits beside the **Traditional Development Baseline** (`06`, 469 h for one developer without AI), which is kept unchanged for the final comparison. No saving percentage is assumed or claimed; the comparison is made only from measured actuals.

## 1. Operating model: one engineer + AI
- **Human engineer (owner):** sets priorities, approves gates, reviews every diff at the task's pull request, decides severity/acceptance, owns credentials and environments, and personally reviews security-critical code (authentication, authorization, image pipeline, SQL/spatial rules) before merge.
- **AI (Claude, driven through the task specs):** implements one task at a time from its spec block and the shared spec sections, writes tests from the generated test cases first, runs the pipeline, produces evidence, drafts bug reports and fixes, keeps traceability (task ↔ AC ↔ TC ↔ PR).
- **Independent verification:** a bug is closed only after a retest by a context that did not write the fix (a fresh AI session run against the test case, plus human sign-off for severity S1/S2). The author never closes its own bug (`PROJECT-TRACKING` §4).

## 2. Work split
| Mostly AI (human reviews the result) | Needs active human involvement |
|---|---|
| scaffolding, migrations, CRUD endpoints, DTOs, UI screens from the agreed design and prototype, test code from the test-case matrix, fixtures/generators, packaging, documentation drafts, first-pass bug diagnosis | gate approvals (G3…G6), acceptance decisions, security-critical review, environment/credential setup (VM, GitHub, tile hosting), visual/Arabic-label judgement, severity and reopen decisions, client communication, any paid-service or scope question |

## 3. How task specifications reduce time and rework
Each task block (`06`) states approach, components, data, rules, security, exceptions, tests and done-when, and points to shared sections (`02`). The AI therefore starts a task with decisions already made (no design discussion per task), writes tests from the acceptance scenarios before code, and a reviewer can compare the diff against a fixed checklist. Rework sources the specs target: wrong abstraction (architecture fixed in `02` §2), concurrency/consistency mistakes (`02` §5.2–5.3), spatial-rule drift (`02` §5.4–5.5), search/category confusion (`02` §5.1). Whether this really reduces rework is measured (see §7), not assumed.

## 4. Skills, automation and reusable parts (nothing new is created without a measured need)
Existing and reused: `check-docs` (traceability and readiness), `gen-test-matrix` (130 test cases), `plan-calc` (estimates, paths, AI plan), `usage-report` and `worklog` (tokens/time), `github-bootstrap` (issues), prototype rule vectors (`logic.test.js` → unit-test vectors), design-system tokens, PR template. Skills `requirements-engineering`, `delivery-tracking`, `phase-gate`, `solution-study` stay as they are. **No new Skill is proposed**; a "task-implementation" skill is considered only if calibration shows the same instructions repeated across many tasks, and only after an A/B on a few tasks.

## 5. Parallel work
Lanes run in separate git worktrees/branches so changes do not collide: **Lane 1 backend/data** (schema, services, endpoints), **Lane 2 frontend** (screens against the API contract of `02` §4 using a mock server), **Lane 3 tests/infrastructure** (pipeline, fixtures, QA harness). Contract-first rule: an endpoint's request/response shape is fixed in `02` §4 before either side codes it. `node tools/plan-calc.js` lists parallel waves of the completion graph; tasks in one wave have no dependency on each other (they may still touch the same files — those are serialized by the human). The planning model uses **2 lanes**; more lanes increase the review load on the single human and are not assumed.

## 6. Tests, defects and retest with AI
Per task: generate tests from the owner's test cases → implement → run the whole pipeline (unit, integration on real PostGIS, docs checks) → attach evidence to the PR. Milestone: execute the generated matrix (`05`); a test not run or failed is not a pass. Defects: an issue linked to task/fix/retest evidence; the AI proposes the fix in a PR using `Refs` (never `Closes`); regression scope is chosen by change impact (R0–R3); retest by an independent context; closure by a human or documented verification. Quality gates are not reduced to save time.

## 7. Calibration — how the numbers become real
1. Record per task: AI active time and tokens (`tools/usage-report.js` window per commit), human review time (`tools/worklog.js`), defects found at review/test, rework (extra commits after review).
2. After the first group of tasks following G3 approval (**M0 tasks T-00-1…T-00-6**, i.e. the first six tasks), compare actual vs the type table below per type; for any type where actual/estimate falls outside ±30 %, update that row and re-run `plan-calc --ai`.
3. Re-calibrate again after M1 (first security-critical tasks) and then per milestone. Report estimate vs actual by milestone in `time-and-efficiency-log.md`.
4. The final comparison: Traditional Baseline hours vs measured AI-assisted human hours and AI active hours, **plus** quality (defects per feature, rework commits, test results). Savings are stated only from those actuals.

## 8. Initial estimate by task type (hypotheses, hours per task)
AI active = wall-clock the AI spends implementing, testing and fixing the task. Human = review, decisions and manual checks for the task. Values are starting hypotheses reasoned from the nature of each type and from the tracked effort of earlier rounds in this project (document and prototype work), **not** from measured implementation work, which does not exist yet.
| Type | Description | AI low | AI likely | AI high | Human low | Human likely | Human high |
|---|---|---|---|---|---|---|---|
| A | routine API/CRUD/scaffold | 0.5 | 1 | 2 | 0.25 | 0.5 | 1 |
| B | UI screen from the agreed design | 1 | 2 | 4 | 0.5 | 0.75 | 1.5 |
| C | complex logic: spatial, concurrency, security, pipelines | 2 | 4 | 8 | 1 | 2 | 4 |
| D | study / measurement | 2 | 4 | 8 | 0.5 | 1 | 2 |
| E | review / QA execution | 3 | 5 | 9 | 2 | 4 | 8 |
| F | documentation / packaging | 1 | 2 | 3 | 0.5 | 1 | 2 |

## 9. Initial estimate of the remaining cycle (output of `node tools/plan-calc.js --ai docs/03-engineering-planning/08-ai-assisted-delivery-plan.md`)
```
AI-ASSISTED PLAN (HYPOTHESIS TO CALIBRATE; 2 lanes, human 6 h/day)
low   : AI active 76.2 h · human review/decision 37.1 h · critical path 54.1 h · elapsed 56.7–75.3 h ≈ 9.4–12.5 working days
likely: AI active 149.2 h · human review/decision 70.3 h · critical path 105.4 h · elapsed 109.7–144.9 h ≈ 18.3–24.1 working days
high  : AI active 293.0 h · human review/decision 140.6 h · critical path 208.6 h · elapsed 216.8–287.1 h ≈ 36.1–47.8 working days
```
How to read it: low/likely/high apply the type table's columns; bug-fix and retest allowances are the same assumptions as the baseline (25 % and 30 % of fix) applied to both AI and human hours; elapsed is a bracket — the lower figure assumes review overlaps with AI work on the other lane, the upper assumes no overlap — at 6 productive human hours/day and 2 lanes. The human review hours are the binding constraint, which is why parallel lanes help only until the human becomes the bottleneck. **Not included:** waiting for client reviews/approvals, environment access delays, the risk that tile quality fails (T-03-7), and AI token cost (measured, not estimated). The figures will be replaced after the first calibration.

The range is deliberately wide (low to high spans about 5×): it expresses that nothing here is measured yet. Comparing it with the baseline is **not** a claim of saving — the likely column would imply one only if calibration confirms the type table.
