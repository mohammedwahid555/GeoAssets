# 03 — Performance, Test and Delivery Plan (draft)

Status: **DRAFT — not approved.**

## 1. Performance plan (NFR-PERF-01…04; targets: page ≤3 s incl. map, search/filter ≤2 s, proximity ≤1 s proposed)
| Item | Plan |
|---|---|
| Environment (to be recorded with every result) | Docker Compose on one VM; document CPU/RAM/disk, PostgreSQL version, region |
| Data | 10,000 assets (DEC-27 dataset, F-17) plus a 100,000-asset run for the scalability study |
| Client profile | Mid-range phone and desktop; throttled "fast 4G" and wired profiles |
| Concurrency | 50 simulated sessions (not a ceiling) |
| Method | Repeated runs (median and 95th percentile), warm and cold cache; tools chosen at G4 (free: k6 / browser trace) |
| Design levers | Server-side pagination; compact map payload with clustering; GiST index; normalized columns indexed; gzip/brotli; tile file cached |
| Scalability study | Measure 10k → 100k; document what breaks first and the next step (e.g., server-side clustering, trigram index) — no claim before measured |
Targets are **not proven** until the report exists (state: Not tested).

## 2. Test strategy
- **Derivation:** one test case per acceptance scenario (130 now), owned by one feature; shared scenarios (e.g. AC-PRX owned by F-10) referenced, not duplicated (PROJECT-TRACKING §8).
- **Levels:** unit (rules, normalization, validation — prototype tests are the seed), API integration with a real PostGIS database (the proximity, boundary, soft-delete, category-FK and last-admin rules need real SQL), UI end-to-end for critical flows in AR/RTL and EN/LTR and a phone viewport, security checks (authz matrix per role/route, upload abuse, session behaviour), performance (§1), accessibility spot-checks.
- **Result rule:** a mandatory test that is skipped, blocked or failed is not a pass. Regression scope by change impact R0–R3.
- **Bugs:** linked to task, fix and retest evidence; closed manually after independent verification.

## 3. Test data (NFR-DATA-02, F-17)
Generator script (seeded, deterministic) producing 10,000 assets around Saudi cities, mixed AR/EN names, all statuses and categories, near-duplicate pairs at 9.9/10/10.1 m, soft-deleted rows, one category used only by deleted assets, boundary points near the KSA border.

## 4. Delivery plan (proposed milestones, each ends at a G4 review)
| Milestone | Features | Exit evidence |
|---|---|---|
| M0 Foundations | repo skeleton, CI (GitHub Actions), DB migrations, i18n shell, first-admin seed | CI green; migrations apply on empty DB |
| M1 Access | F-01, F-02, F-15 (authz base) | AC-AUTH, AC-USR, AC-SEC pass |
| M2 Catalogue | F-03, F-04, F-05, F-07, F-09 | AC-CAT, AC-AST, AC-EDT, AC-DEL, AC-LOC |
| M3 Discovery | F-08, F-11, F-12, F-13, F-10, F-06 | AC-LST, AC-MAP, AC-DTL, AC-DSH, AC-PRX, AC-IMG |
| M4 Quality | F-14, F-16, F-17 | AC-I18N, AC-PRF with recorded environment, AC-DAT |
Tasks are derived per feature as GitHub issues (one owner feature per task; links to AC and test cases). `docs/00-workflow/PROJECT-TRACKING.md` governs states.

## 5. GitHub setup (proposed; needs `gh` or owner action)
Labels, milestones M0–M4, one issue per feature F-01…F-17, a gate issue per gate, PR template (Closes for tasks, Refs for bugs), Project board, Actions workflow running `node tools/check-docs.js` and the test suites. Bootstrap script is planned (dry-run first) and not yet written.
