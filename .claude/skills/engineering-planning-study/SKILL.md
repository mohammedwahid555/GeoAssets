---
name: engineering-planning-study
description: Produce a technology/architecture comparison with recommendation for GeoAssets (maps provider, geospatial approach, stack, database, image storage, hosting). Use only in Phase 2, after Gate G1 is approved.
---

# Engineering Planning Study

Precondition: `phase-status.md` shows G1 approved. Otherwise stop.

For each decision area (maps/tiles & geocoding for Saudi Arabia, geospatial query & proximity, backend, frontend/i18n-RTL, database, auth/session, image storage & protection, hosting for demo):
1. List criteria from NFRs (Arabic/RTL, mobile, 10k assets & 50 users as starting volume, security, cost/licensing, team skills, maintainability, simplicity).
2. Compare ≥3 realistic alternatives: pros/cons, cost, licensing, risks (verify current facts from official sources; cite them).
3. Score with weights; give a clear **recommendation** and why alternatives were rejected.
4. Flag any paid option → requires explicit client approval.
5. Record as `DEC-ENG-NN` in `docs/02-engineering-planning/`.
Keep it simple: prefer the least complex solution that meets the NFRs.
