# 04 — Engineering Open Items and Decisions

Status: **G3 NOT approved** (package: `07-g3-approval-package.ar.md`). Client answers of round 5 are recorded below; "Resolved" means the client answered, not that G3 is approved.

| ID | Question | Client answer / status | Engineering consequence |
|---|---|---|---|
| OI-ENG-01 | Hosting | **Resolved**: local or an available VM; no paid hosting without approval | DEC-ENG-08 |
| OI-ENG-02 | Basemap source | **Resolved** (direction): study self-hosted vector tiles against listed criteria; nothing paid without approval | T-03-7 evaluation |
| OI-ENG-03 | KSA boundary | **Resolved**: no official file assumed; choose by accuracy/coverage/licence; scope unchanged; no new tolerance | DEC-ENG-03, no buffer |
| OI-ENG-04 | Stack | **Answered**: no imposed stack; compare with .NET/Oracle/Esri | Recommendation changed to ASP.NET Core; **needs client confirmation of .NET team availability** |
| OI-ENG-05 | Concurrent edits | **Resolved**: optimistic concurrency approved with the stated UX | `02` §5.2 |
| OI-ENG-06 | Auth policy | **Partly resolved**: direction accepted; justification completed | Password minimum raised to 15 characters per NIST — **client to accept or adjust** |
| OI-ENG-07 | Performance conditions | **Resolved**: documented environment; 50 = accounts; 100k = study | `03` §1 |
| OI-ENG-08 | Category uniqueness: treat Arabic spelling variants (مدرسة/مدرسه) as duplicates? | **Open**; proposed default: no, only exact after trim/collapse (case-fold for English) | `02` §5.1 |
| OI-ENG-09 | Assets on water/outside the dataset's land polygons (piers, platforms)? | **Open**; proposed default: out of scope (rejected as outside KSA) | DEC-ENG-03 risk 3 |
| OI-ENG-10 | ODbL attribution/share-alike acceptable for the boundary data (internal validation use)? | **Open** (client legal view); proposed default: use with attribution, unmodified | T-00-4 |
| OI-ENG-11 | Enable GitHub Actions for the private repository (minutes may be limited)? | **Open**; proposed default: local pipeline script only | T-00-2 |

## Experiments status
No spikes have been executed (stopped by the owner's instruction). Evidence produced instead: the boundary-source comparison (`evals/boundary-source/`). Still **unverified** until M0/M3: Arabic tile labels and tile size (T-03-7), map and query performance, exact-threshold behaviour of the proximity query on the real database image (T-03-4, T-04-2).

## Three states (never merged)
| State | Status |
|---|---|
| Document review | Automated checks pass: requirement→design element, feature→task, every task has a complete technical spec block and a bounded estimate, every acceptance scenario has exactly one owner task, test matrix fresh |
| Business-decision completeness | OI-ENG-04 (confirm), OI-ENG-06 (accept), OI-ENG-08…11 open |
| Human approval (G3) | Not recorded |
