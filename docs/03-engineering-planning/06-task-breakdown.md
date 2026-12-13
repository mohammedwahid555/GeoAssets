# 06 — Task Breakdown (draft)

Status: **DRAFT — not approved; no implementation before G3.** One task = one GitHub issue, owned by one feature (the feature column); tasks never duplicate shared acceptance scenarios (PROJECT-TRACKING §8). Test cases come from `05-test-case-matrix.md` (130, generated). Sizes: S ≤ ½ day, M ≈ 1–2 days, L ≈ 3–5 days (planning estimates, **not measured**; re-baselined after M0). Milestones as in `03-test-and-delivery-plan.md` §4.

| Task | Feature | Milestone | Scope | Size | Depends on | AC owned |
|---|---|---|---|---|---|---|
| T-00-1 | — | M0 | Repo skeleton, lint/format, env config (no secrets in repo) | S | — | — |
| T-00-2 | — | M0 | CI (GitHub Actions): `check-docs`, test-matrix freshness, unit + API tests | M | T-00-1 | — |
| T-00-3 | — | M0 | DB migrations framework + PostGIS image; boundary polygon loader (DEC-ENG-03) | M | T-00-1 | — |
| T-00-4 | F-14 | M0 | i18n catalogs, RTL/LTR shell, logical-CSS tokens from `design-system.md` | M | T-00-1 | — |
| T-00-5 | F-01 | M0 | First-Admin seed command (secret via environment, idempotent) | S | T-00-3 | — |
| T-01-1 | F-01 | M1 | Login/logout, argon2id, server-side sessions, lockout, generic errors | L | T-00-3 | AC-AUTH-01…09 |
| T-01-2 | F-15 | M1 | Role middleware (deny by default), per-route authz matrix, audit log | M | T-01-1 | AC-SEC-01…06 |
| T-01-3 | F-02 | M1 | Users API + UI (create/edit/role/deactivate/reset), last-admin and self-change rules, effective on next request | L | T-01-2 | AC-USR-01…12 |
| T-02-1 | F-03 | M2 | Categories API + UI, unique per language, FK RESTRICT, generic blocked-delete | M | T-01-2 | AC-CAT-01…09 |
| T-02-2 | F-09 | M2 | Location picker, GPS with manual fallback, server-side KSA check | M | T-00-3 | AC-LOC-01…09 |
| T-02-3 | F-04 | M2 | Asset create: validation, number sequence, registration date, one-screen form | L | T-02-1, T-02-2 | AC-AST-01…11 |
| T-02-4 | F-05 | M2 | Asset edit with optimistic concurrency (409) | M | T-02-3 | AC-EDT-01…05 |
| T-02-5 | F-07 | M2 | Soft delete + single repository filter applied everywhere | M | T-02-3 | AC-DEL-01…07 |
| T-03-1 | F-08 | M3 | List + search (shared normalization module, `*_norm` columns) + filters + pagination 20 + date range | L | T-02-3 | AC-LST-01…15 |
| T-03-2 | F-10 | M3 | Proximity API (≤10 m, same category, rounding rule) + warning dialog | M | T-02-3 | AC-PRX-01…10 |
| T-03-3 | F-11 | M3 | Map: tiles, clustering, status markers + legend, shared filters | L | T-03-1 | AC-MAP-01…07 |
| T-03-4 | F-12 | M3 | Details screen | S | T-02-3 | AC-DTL-01…03 |
| T-03-5 | F-13 | M3 | Dashboard aggregate API + UI | M | T-02-5 | AC-DSH-01…06 |
| T-03-6 | F-06 | M3 | Image upload: magic-byte check, re-encode, authenticated serving | L | T-02-3 | AC-IMG-01…08 |
| T-04-1 | F-17 | M4 | Seeded generator for the 10,000-asset dataset incl. near-duplicate and deleted cases | M | T-02-5 | AC-DAT-01…03 |
| T-04-2 | F-16 | M4 | Performance run + report (environment recorded), 100k scalability study | L | T-04-1, T-03-3 | AC-PRF-01…04 |
| T-04-3 | F-14 | M4 | AR/EN and desktop/phone review, accessibility spot-check | M | all UI | AC-I18N-01…06 |

Totals: 21 tasks (planning sizes only). Critical path: T-00-3 → T-02-2/T-02-1 → T-02-3 → T-03-1 → T-03-3 → T-04-2.
