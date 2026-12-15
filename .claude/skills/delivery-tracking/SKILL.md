---
name: delivery-tracking
description: Manage features, tasks, test cases, bugs, traceability, change impact, progress measurement and release for a phase-gated project using GitHub. Use when creating or updating the feature inventory, deriving tasks/test cases, triaging or reopening bugs, analysing a change request, reporting progress, or preparing a release.
---

# Delivery Tracking (generic)

Rules live in `docs/00-workflow/PROJECT-TRACKING.md`; project facts in `project/PROJECT.md`. Follow them; do not restate.

## Procedures
- **Feature inventory:** split by user goal; one verifiable outcome; shared rules → cross-cutting features. Each feature lists FR/BR/NFR, acceptance scenarios, dependencies, completion conditions, per-stage status.
- **Derive work:** tasks from design/technical elements (each linked to a feature and Definition of Ready); one test case per acceptance scenario (`TC-<AC id>`), using boundary/equivalence design.
- **Bug triage:** reproduce → classify (implementation / design / requirement defect) → severity S1–S4 → link feature + failing AC/TC. Requirement defects go to a Change Request, not a silent fix.
- **Reopen & verify:** a confirmed bug breaking an AC or S1/S2 reopens its feature; close only after the regression test fails-then-passes, all feature TCs and dependent smoke tests pass, verified by someone other than the fixer, with evidence attached.
- **Change impact:** search the changed ID across docs/issues/tests/code, list affected items, estimate effort/tokens, route approval (client for business scope, owner for technical), update baseline docs first, demote affected stages to Needs-Review, log in `phase-status.md`.
- **Progress:** weighted stage completion per feature from exit-rule evidence only (never self-reported); report features × stages plus bug, reopen, coverage, and time/token metrics.
- **Release:** Semantic Versioning tag, release notes from closed issues grouped by feature/bugfix, delivery checklist (guide, environment, known issues).

## Evidence rule
Every "Done" cites evidence (PR link, test run, review). No evidence → not done.

## Implementation loop (evidence from M0–M1 of GeoAssets; revise when contradicted)
1. Implement from the task spec; write the tests the spec names *before* declaring done; run the pipeline command, not ad-hoc commands.
2. Prefer **invariant tests over everything** (endpoint audit, role×route matrix, N-times race) to point examples — they found every product defect that mattered; give each harness a self-test that proves it can fail.
3. Anything database- or concurrency-dependent is verified on the real database (CI service container or local); a database test that did not run is reported INCOMPLETE, never PASS.
4. Record evidence per task with one command (`node tools/issue-evidence.js <issue> "<evidence>"`): ticks everything except the human-review subtask, labels `status:awaiting-review`, never closes. Close only after the human review.
5. Measure from commit timestamps and `usage-report.js`; per-task timers are optional and approximate when tasks share a commit.
