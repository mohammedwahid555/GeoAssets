---
name: engineering-planning-study
description: Produce a technology/architecture comparison with recommendation for GeoAssets (maps provider, geospatial/boundary approach, stack, database, auth policy, image storage, hosting). Use only in Phase 3 (Engineering Planning & Technical Specification), after Gate G2 is approved.
---

# Engineering Planning Study

Precondition: `docs/00-workflow/phase-status.md` shows G1 **and** G2 approved. Otherwise stop.

For each decision area (maps/tiles for Saudi Arabia, geospatial proximity query, KSA boundary check, backend, frontend with i18n/RTL, database, auth & lockout policy, image storage/protection, hosting for demo/test):
1. List criteria from the NFRs (Arabic/RTL, mobile, 10,000 assets & 50 accounts as a starting size, page load ≤ 3 s, search ≤ 2 s, security, cost/licensing, simplicity, maintainability).
2. Compare ≥ 3 realistic alternatives with pros/cons, cost, licensing, risks; verify facts from official sources and cite them.
3. Score with weights; give a clear **recommendation** and why alternatives were rejected.
4. Flag any paid option → needs explicit client approval.
5. Record as `DEC-ENG-NN` in `docs/03-engineering-planning/`; include justification for password/lockout values and a scalability study with documented performance-test conditions.
Prefer the simplest solution that meets the NFRs.
