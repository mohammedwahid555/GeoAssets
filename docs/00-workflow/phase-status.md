# Phase Status / حالة المراحل

Three states are tracked separately (DEC-31). Only a human changes "Human approval".

| # | Phase | Document review | Business decisions | Human approval |
|---|---|---|---|---|
| 1 | Business Analysis | **PASS** | **Complete** (OI-19…OI-22 resolved, DEC-32…35) | **APPROVED by the client — 2026-12-13 (DEC-36)**; baseline tag `phase-1-approved` |
| 2 | Product Design | in progress (started after G1) | — | — |
| 3 | Engineering Planning & Technical Specification | **PASS** (automated checks; AI-assisted review) | **Complete** (OI-ENG-01…11 answered) | **APPROVED by the client — 2026-12-14 (G3)**, message "موافق على اعتماد Engineering Planning & Technical Specifications — G3" |
| 4 | Implementation | in progress — **started 2026-12-14** (M0) | — | G4 per milestone (not yet) |
| 5 | QA | not started | — | — |
| 6 | Release & Deployment | not started | — | — |

Client-approved specific decisions so far: DEC-01…DEC-36. Phase approvals recorded: G1 only.

## Change log (post-approval changes)
_None._

## Engineering Planning (2026-12-13)
Started in parallel with the design visual review (DEC-36). Drafts: `docs/03-engineering-planning/01…04`. Document review: drafted; automated checks pass (requirement→design element, feature→task, test matrix 130/130). Decisions: OI-ENG-01…07 open. Human approval (G3): **not requested**. Implementation: **not started**.

## Engineering Planning — round 5 update (2026-12-14)
Client answers to OI-ENG-01…07 recorded (`03-engineering-planning/04`). Drafts v2: stack comparison incl. .NET/Oracle/Esri (recommendation changed to ASP.NET Core, pending client confirmation), shared technical specification, 42 task-level specs with three-point estimates and critical path, boundary-source evidence. Document review: automated checks pass (incl. task readiness). Business-decision completeness: OI-ENG-04 (confirm), 06, 08–11 open. Human approval (G3): **not recorded**. Implementation: **not started**.

## Engineering Planning — round 6 update (2026-12-14)
Client answers to OI-ENG-04/06/08/09/10/11 recorded; stack direction approved (ASP.NET Core + React + PostgreSQL/PostGIS + MapLibre). Dependencies reviewed (code vs completion, Release after QA/bug-fix/retest enforced by tooling), Traditional Development Baseline kept, AI-Assisted Delivery Plan added (`08`, hypothesis to calibrate after M0 tasks T-00-1…T-00-6). Document review: automated structural checks pass. Business-decision completeness: no open client items in this phase. Human approval (G3): **not recorded — requested via `07-g3-approval-package.ar.md`**. Implementation: **not started**.

## Tracking hierarchy prepared (2026-12-14, client request)
- Stack unchanged by client decision (ASP.NET Core + React + PostgreSQL/PostGIS + MapLibre).
- `tools/github-bootstrap.js` now builds Epic → Feature → Task → Subtask (1 epic, 17 features, 42 tasks, 4 gates, 364 subtask checkboxes); dry-run verified. **GitHub issues are NOT created yet:** `gh` is not installed/authenticated on this machine (owner action; no stored credentials are used).
- Offline copy committed: `docs/03-engineering-planning/09-implementation-tracker.md` (all boxes unticked; G3 not approved, Implementation not started).

## G3 approved — Implementation started (2026-12-14)
Client approved G3, the technology choices (ASP.NET Core, React, PostgreSQL/PostGIS, MapLibre), the AI-Assisted Delivery approach and selective parallel execution. Conditions recorded: measure actuals from the first task; **checkpoints after M0 and after M1 with re-calibration**; improve the method itself, not only the estimates; document any engineering change with reason and impact; business-scope or approved-decision changes go back to the client; no mandatory test counts as passed without evidence; no Bug closes before retest; no quality gate bypassed; no paid services without approval; boundary data licence/attribution to ship in the delivery package; tiles quality/Arabic labels/performance to be verified (alternative licensed options may be studied only if self-hosting is disproportionate). Live tracking: GitHub Epic #1 (features #2–#18, tasks #19–#60, gates #61–#64).

## M0 checkpoint (2026-12-14)
Delivered with machine evidence (CI green on `main`, real PostGIS): T-00-1, T-00-2, T-00-3, T-00-4, T-00-6. GitHub issues #19–#22 and #24 carry the evidence and the label `status:awaiting-review`; they are **not closed** because the human-review subtask is open (G4 per milestone). T-00-3's "empty DB → schema in one command" evidence is pending (CLI `migrate` not yet run standalone). T-00-5 is in M1 by plan. Measurements and the calibration decision: `time-and-efficiency-log.md` §10. Next: M1 (T-03-7 tiles study first, T-01-1 sessions/login).

## M0 human code review — approved by the client (2026-12-15)
The client reviewed the M0 code and approved it ("راجعت الكود ... واعتمدته"). Recorded on issues #19, #20, #21, #22, #24 (human-review subtask ticked). Closed: #19, #20, #22, #24. **#21 (T-00-3) stays open**: its evidence "empty DB → schema in one command" (standalone `migrate`) is still pending because Docker is not yet usable on the owner's machine (not found on 2026-12-15). Gate G4 (#62) stays open for the remaining milestones.

## M1 interim checkpoint (2026-12-15)
Delivered with machine evidence (CI green, real PostGIS): T-00-5, T-01-1, T-01-2, T-01-3, T-01-4, T-01-5, T-01-6 — issues #23, #25–#30 carry the evidence, label `status:awaiting-review`, human-review subtask open. **Open in M1:** T-03-7 (#45, tiles study) — blocked: no Docker on the build machine; **#21 (T-00-3)** still lacks the standalone `migrate` evidence. Measurements: `time-and-efficiency-log.md` §11. Next by plan: M2 (categories, location validation, asset core/forms, edit, soft delete, proximity); T-03-7 continues when a tile toolchain (Docker) is available.
