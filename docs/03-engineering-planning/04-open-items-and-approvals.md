# 04 — Engineering Open Items and Approval Checklist

Status: **G3 NOT approved** (package: `07-g3-approval-package.ar.md`). Implementation must not start. Items below need the client; each has a proposed default that applies only if the client accepts it.

| ID | Question | Proposed default | Blocks |
|---|---|---|---|
| OI-ENG-01 | Hosting for demo/test: client VM, low-cost VPS, or local? Any paid hosting needs approval | Docker Compose on a client-provided or local VM; no paid host | M0 environment |
| OI-ENG-02 | Basemap source; paid provider allowed? | Self-hosted vector tiles from OSM data (free); no paid provider | F-11 |
| OI-ENG-03 | Does the client have an official KSA boundary file? Accepted border tolerance? | Natural Earth admin-0 for demo, tolerance documented | F-09 |
| OI-ENG-04 | Any required/forbidden technology or team skill preference? | TypeScript (Fastify + React) + PostgreSQL/PostGIS | all |
| OI-ENG-05 | Concurrent-edit behaviour: reject with "changed by someone else" message | Optimistic concurrency (409) | F-04, F-05 |
| OI-ENG-06 | Password/lockout/session policy (DEC-15) | min 10 chars; 5 failures → 15 min delay; 30 min idle, 12 h absolute | F-01 |
| OI-ENG-07 | Page-load measurement conditions to agree as acceptance (NFR-PERF-04) | Plan §1 in `03` | F-16 |

## Spikes (not executed)
Three short experiments are still recommended before G4: (1) Arabic labels and tile size with self-hosted vector tiles, (2) 10,000-point map on a mid-range phone, (3) PostGIS 10 m proximity and boundary timings, including an explicit rounding rule at exactly 10.0 m. Nothing is measured yet; all performance targets are unproven.

## Three states (never merged)
| State | Status |
|---|---|
| Document review | Drafted; automated check (`check-docs.js`) covers BA/design traceability only — engineering docs not yet machine-checked |
| Business-decision completeness | OI-ENG-01…07 open |
| Human approval (G3) | Not requested yet |
