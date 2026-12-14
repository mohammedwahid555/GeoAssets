# 04 — Engineering Open Items and Decisions

Status: **G3 NOT approved** (package: `07-g3-approval-package.ar.md`). Client answers of rounds 5 and 6 are recorded below; "Resolved" means the client answered, not that G3 is approved.

| ID | Question | Client answer / status | Engineering consequence |
|---|---|---|---|
| OI-ENG-01 | Hosting | **Resolved**: local or an available VM; no paid hosting without approval | DEC-ENG-08 |
| OI-ENG-02 | Basemap source | **Resolved** (direction): study self-hosted vector tiles against listed criteria; nothing paid without approval | T-03-7 evaluation |
| OI-ENG-03 | KSA boundary | **Resolved**: no official file assumed; choose by accuracy/coverage/licence; scope unchanged; no new tolerance | DEC-ENG-03, no buffer |
| OI-ENG-04 | Stack | **Resolved (round 6)**: .NET skills exist; ASP.NET Core + React + PostgreSQL/PostGIS + MapLibre approved in direction; PostgreSQL and MapLibre unchanged | DEC-ENG-05 |
| OI-ENG-05 | Concurrent edits | **Resolved**: optimistic concurrency approved with the stated UX | `02` §5.2 |
| OI-ENG-06 | Auth policy | **Resolved (round 6)**: direction approved, 15-character minimum approved; keep usability, repeated-login protection, avoid lock-out abuse | DEC-ENG-06, `02` §5.9 |
| OI-ENG-07 | Performance conditions | **Resolved**: documented environment; 50 = accounts; 100k = study | `03` §1 |
| OI-ENG-08 | Category uniqueness | **Resolved (round 6)**: search normalization stays separate; مدرسة ≠ مدرسه | `02` §5.1 |
| OI-ENG-09 | Assets on water | **Resolved (round 6)**: no new business rule; scope unchanged; no margin; choose a data source without new exclusion | DEC-ENG-03 |
| OI-ENG-10 | Boundary licence | **Resolved (round 6)**: use the supported source after verifying licence/version; state the actual licence; no official file required | DEC-ENG-03 (ODbL 1.0 for the selected layer) |
| OI-ENG-11 | GitHub Actions | **Resolved (round 6)**: free resources allowed; local pipeline acceptable if re-runnable | workflow added |

## Experiments status
No spikes have been executed (stopped by the owner's instruction). Evidence produced instead: the boundary-source comparison (`evals/boundary-source/`, re-run 2026-12-14 after correcting its output). Still **unverified** until M0/M3: Arabic tile labels and tile size (T-03-7), map and query performance, exact-threshold behaviour of the proximity query on the real database image (T-03-4, T-04-2).

## Three states (never merged)
| State | Status |
|---|---|
| Document review | Automated checks pass: requirement→design element, feature→task, complete task spec blocks, acceptance-scenario ownership, acyclic dependencies split into code/completion, Release after QA, test matrix fresh. These prove structure, not engineering soundness |
| Business-decision completeness | All OI-ENG-01…11 answered by the client; **remaining open items for the client: none** (engineering items still to verify in M0–M3 are listed under Experiments status) |
| Human approval (G3) | Not recorded |
