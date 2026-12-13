# Phase 3 — Engineering Planning & Technical Specification (NOT STARTED)

Blocked until Gate G2 (Product Design approval) is recorded in `../00-workflow/phase-status.md`.

## Expected outputs
1. Technology study with comparison + recommendation (skill `engineering-planning-study`):
   - Map provider & geo tech for Saudi Arabia (coverage, licensing, cost, Arabic labels, clustering); **no paid service without prior approval**.
   - Geographic boundary source and verification method for "inside KSA only" (DEC-18).
   - Backend/frontend stack, database (spatial support for the 10 m proximity query), image storage/protection/processing (JPG/PNG ≤ 5 MB), hosting for a demo/test environment.
   - Authentication: password strength, failed-login handling, lockout, session policy — with justification (DEC-15); "effective on next protected request" mechanism (DEC-16).
2. Architecture, data model, API outline, security design (server-side RBAC, technical/security logging).
3. i18n/RTL and date handling (DD/MM/YYYY, Asia/Riyadh).
4. Performance plan: targets page load ≤ 3 s, search/filter ≤ 2 s; documented test environment/conditions; scalability study beyond 10,000 assets / 50 accounts (DEC-20).
5. Test strategy, seed-data plan, delivery plan and milestones.
6. Resolution of open items tagged Engineering in BA `08`.
