# 06 — Task Breakdown and Task-Level Technical Specifications (draft v2)

Status: **DRAFT v2 for G3 — not approved; no implementation before G3.** Shared specifications live in `02-technical-specification.md` (referenced as `§n`); this file does not repeat them. Each task is one GitHub issue: single responsibility, independently estimable and verifiable, owned by one feature; each acceptance scenario is owned by exactly one task (`AC` column); test cases are the generated `05-test-case-matrix.md`. **Numeric size caps are a project setting** (`project/check-docs.config.json → taskLimits`, currently likely ≤ 16 h / pessimistic ≤ 22 h for the traditional baseline) and are not a rule of the method; for the AI-assisted plan the split rule is the qualitative one above plus review size (a task whose diff a human cannot review in one sitting is split).

**Estimates (Traditional Development Baseline — kept for the final comparison):** hours of focused engineering for one experienced developer **without AI assistance**, including the unit/integration tests written with the task, excluding QA execution, bug-fix, retest and release (separate rows). Three-point values (O/M/P); `node tools/plan-calc.js` computes PERT means and paths. They are **planning estimates, not measurements**. The AI-assisted plan is a separate document (`08-ai-assisted-delivery-plan.md`) built on the same tasks, types and dependencies.

**Dependencies are of two kinds:** *Code deps* — what must exist before the code of this task can be written (schemas, contracts, services it calls); *Completion deps* — what must be finished before the task's feature/AC can be integrated, tested and declared done (e.g. a picker needs real tiles to be done, but not to be coded). `plan-calc` reports the **build path** (code deps only) and the **completion path** (all deps plus bug-fix and retest). **Types:** A routine API/CRUD/scaffold · B UI screen from the agreed design · C complex logic (spatial, concurrency, security, pipelines) · D study/measurement · E review/QA execution · F documentation/packaging. Release tasks may not start before all QA tasks, bug-fix and retest (`plan-calc` enforces it).

## 1. Task table (machine-read by `tools/plan-calc.js`)
| ID | Feature | MS | Type | Title | O | M | P | Code deps | Completion deps | AC |
|---|---|---|---|---|---|---|---|---|---|---|
| T-00-1 | — | M0 | A | Solution skeleton, build, config, health endpoint | 3 | 4 | 6 | — | — | — |
| T-00-2 | — | M0 | A | Local and CI pipeline (build, tests with PostGIS, docs checks) | 4 | 6 | 10 | T-00-1 | — | — |
| T-00-3 | — | M0 | A | Database foundation: PostGIS image, migrations, schema §3 | 5 | 8 | 12 | T-00-1 | — | — |
| T-00-4 | F-09 | M0 | C | KSA boundary loader and validity check (§5.5) | 3 | 5 | 8 | T-00-3 | — | — |
| T-00-5 | F-01 | M1 | A | First-Admin bootstrap command | 2 | 3 | 5 | T-01-1 | — | — |
| T-00-6 | F-14 | M0 | B | Frontend shell, i18n catalogs, RTL/LTR, API client, filter-state module | 6 | 9 | 14 | T-00-1 | — | — |
| T-01-1 | F-01 | M1 | C | Sessions, login/logout API, hashing, rate limiting | 8 | 12 | 18 | T-00-3 | — | AC-AUTH-01…09 |
| T-01-2 | F-15 | M1 | C | Authorization policies, per-request user reload, security log | 5 | 8 | 12 | T-01-1 | — | — |
| T-01-3 | F-01 | M1 | B | Login screen and route guards (S-01, S-13) | 4 | 6 | 9 | T-00-6, T-01-1 | T-01-2 | — |
| T-01-4 | F-02 | M1 | C | Users API: create, edit, role, activate, reset password | 8 | 12 | 18 | T-01-2 | T-01-1 | AC-USR-01…12 |
| T-01-5 | F-02 | M1 | B | Users screens (S-11, S-12) | 6 | 9 | 14 | T-01-3, T-01-4 | — | — |
| T-01-6 | F-15 | M1 | C | Route × role authorization matrix tests | 3 | 5 | 8 | T-01-2 | — | — |
| T-02-1 | F-03 | M2 | A | Categories API with category key and FK RESTRICT | 5 | 8 | 12 | T-01-2 | — | AC-CAT-01…09 |
| T-02-2 | F-03 | M2 | B | Categories screens (S-09, S-10) | 4 | 6 | 9 | T-02-1, T-01-3 | — | — |
| T-02-3 | F-04 | M2 | C | Asset core: validation, number, create/update with OCC, soft-delete filter | 8 | 12 | 18 | T-02-1, T-02-4 | — | AC-AST-01…11 |
| T-02-4 | F-09 | M2 | C | Location validation service and GPS/manual contract | 3 | 5 | 8 | T-00-4 | — | AC-LOC-01…09 |
| T-02-5 | F-04 | M2 | B | Asset form UI without map (S-05) | 8 | 12 | 18 | T-02-3, T-00-6 | T-02-1 | — |
| T-02-6 | F-09 | M2 | B | Location picker component and map adapter | 8 | 12 | 18 | T-02-4, T-02-5 | T-03-7 | — |
| T-02-7 | F-05 | M2 | B | Edit flow and version-conflict handling (UI + API) | 5 | 8 | 12 | T-02-5 | — | AC-EDT-01…05 |
| T-02-8 | F-07 | M2 | A | Soft delete API + confirm dialog; hidden-everywhere tests | 4 | 6 | 9 | T-02-3 | — | AC-DEL-01…07 |
| T-03-1 | F-08 | M3 | C | Search normalization module, `name_search`, shared filter query builder | 6 | 9 | 14 | T-02-3 | — | — |
| T-03-2 | F-08 | M3 | A | List API: pagination, ordering, date range | 4 | 6 | 9 | T-03-1 | — | AC-LST-01…15 |
| T-03-3 | F-08 | M3 | B | List screen with shared URL filter state (S-02) | 7 | 10 | 15 | T-03-2, T-00-6 | — | — |
| T-03-4 | F-10 | M2 | C | Proximity service and contract (§5.4) | 5 | 8 | 12 | T-00-3 | — | — |
| T-03-5 | F-10 | M2 | B | Proximity dialog integrated in create/edit (S-06) | 4 | 6 | 9 | T-03-4, T-02-6 | T-02-3, T-02-7 | AC-PRX-01…10 |
| T-03-6 | F-11 | M3 | A | Map data API (same filters, compact, gzip) | 4 | 6 | 10 | T-03-1 | — | — |
| T-03-7 | F-11 | M1 | D | Self-hosted vector tiles: extract, glyphs, style, attribution (study + packaging) | 6 | 10 | 20 | T-00-1 | — | — |
| T-03-8 | F-11 | M3 | B | Map screen: clusters, status markers, legend, selection (S-03) | 10 | 14 | 22 | T-02-6, T-03-6, T-03-3 | T-03-7 | AC-MAP-01…07 |
| T-03-9 | F-12 | M3 | B | Asset details API + screen (S-04) | 3 | 5 | 8 | T-02-3 | — | AC-DTL-01…03 |
| T-03-10 | F-13 | M3 | A | Dashboard API + screen (S-08) | 5 | 8 | 12 | T-02-8 | — | AC-DSH-01…06 |
| T-03-11 | F-06 | M3 | C | Image service: pipeline, staging protocol, reconciler | 10 | 14 | 22 | T-02-3, T-00-3 | T-02-8 | AC-IMG-01…08 |
| T-03-12 | F-06 | M3 | B | Image UI and authenticated serving in form/details | 4 | 6 | 9 | T-03-11, T-02-5 | T-03-9 | — |
| T-04-1 | F-17 | M4 | C | Deterministic 10,000-asset generator incl. boundary cases | 5 | 8 | 12 | T-02-3, T-00-4 | T-02-8, T-02-1 | AC-DAT-01…03 |
| T-04-2 | F-16 | M4 | D | Performance harness and report on the documented environment | 8 | 12 | 18 | T-04-1 | T-03-8, T-03-2, T-03-5 | AC-PRF-01…04 |
| T-04-3 | F-16 | M4 | D | Scalability study (100,000 assets; study, not acceptance) | 4 | 6 | 10 | T-04-2 | — | — |
| T-04-4 | F-16 | M4 | D | Concurrency study: parallel sessions, admin races | 4 | 6 | 10 | T-01-4, T-02-7 | — | — |
| T-04-5 | F-14 | M4 | E | AR/EN, RTL/LTR, phone and accessibility review and fixes | 8 | 12 | 18 | T-00-6 | T-03-8, T-03-12, T-03-10, T-03-3, T-01-5, T-02-2 | AC-I18N-01…06 |
| T-04-6 | F-15 | M4 | C | Security test pass: authz, uploads, sessions | 6 | 9 | 14 | T-01-6 | T-01-4, T-02-1, T-02-3, T-02-8, T-03-2, T-03-6, T-03-9, T-03-10, T-03-11 | AC-SEC-01…06 |
| T-05-1 | — | QA | E | QA execution, functional test cases (95: AUTH, USR, CAT, AST, EDT, DEL, IMG, LST, LOC, PRX) | 10 | 14 | 20 | — | T-03-12, T-03-5, T-02-7, T-02-8, T-03-2, T-01-4, T-02-1, T-02-4, T-04-1, T-00-2, T-00-5 | — |
| T-05-2 | — | QA | E | QA execution, cross-cutting test cases (35: MAP, DTL, DSH, I18N, SEC, PRF, DAT) | 9 | 12 | 18 | — | T-04-2, T-04-5, T-04-6, T-03-8, T-03-10, T-03-9, T-04-3, T-04-4 | — |
| T-06-1 | — | Release | F | Packaging (Compose), runbook, seed, release notes, G6 evidence | 6 | 9 | 14 | T-05-1, T-05-2 | — | — |
| T-06-2 | — | Release | F | Minimal operator and user guide (AR/EN) | 4 | 6 | 10 | T-05-1, T-05-2 | — | — |

**Allowances (assumptions, calibrated with actuals):** bug-fix = 25 % of implementation hours; retest = 30 % of bug-fix hours; inserted by `plan-calc` as tasks `T-05-F` and `T-05-R` between QA and Release. Bugs follow `PROJECT-TRACKING` §4 (no auto-close).

## 2. Task specifications
Fields: **Approach · Components · Data · Rules · Security · Exceptions · Tests · Done**. "n/a" needs a reason.

### T-00-1 — Solution skeleton
- **Approach:** create the layers of §2.1/§2.2, one solution + one SPA, config from environment, `/health`.
- **Components:** Api/Application/Domain/Infrastructure projects, Vite app, `.editorconfig`, `.env.example`.
- **Data:** n/a (no persistence yet).
- **Rules:** n/a (scaffold only).
- **Security:** no secrets in repo; `.env` ignored; HTTPS/HSTS configuration in the proxy stage.
- **Exceptions:** global exception handler → error model §4.2.
- **Tests:** build passes; `/health` smoke.
- **Done:** repo builds from clean checkout using documented commands.

### T-00-2 — Local and CI pipeline
- **Approach:** one script runs build, unit, integration (real PostGIS container), `node tools/check-docs.js`, `gen-test-matrix --check`; the same script runs locally and in CI.
- **Components:** script, optional GitHub Actions workflow (free minutes to be confirmed before enabling, NFR-COST-01).
- **Data:** disposable test database per run.
- **Rules:** a failing or skipped mandatory test fails the pipeline (not a pass).
- **Security:** CI secrets only from the platform store.
- **Exceptions:** container start failure is a hard error, not a skip.
- **Tests:** pipeline self-test with a deliberately failing test.
- **Done:** green run on `main` and a red run proven for a broken change.

### T-00-3 — Database foundation
- **Approach:** implement §3 as migrations; PostGIS image pinned; extensions created by migration.
- **Components:** EF Core migrations, `assets_number_seq`, GiST/unique indexes, CHECK constraints.
- **Data:** all tables of §3; coordinates rounded to 7 decimals in the domain, not in SQL.
- **Rules:** FK RESTRICT on assets.category_id; unique keys per §5.1; username key unique.
- **Security:** least-privilege DB role for the app (no superuser).
- **Exceptions:** migration is idempotent and re-runnable on an empty database.
- **Tests:** integration: constraints reject duplicate keys, orphan category, bad role/status.
- **Done:** empty DB → schema in one command; constraint tests green.

### T-00-4 — KSA boundary loader
- **Approach:** import the selected dataset (DEC-ENG-03) into `ksa_boundary`, store source/licence/version/sha256, run `ST_IsValid`/`ST_MakeValid` check, record result.
- **Components:** loader command, attribution text file.
- **Data:** `ksa_boundary` single multipolygon.
- **Rules:** `ST_Covers`, no buffer (§5.5).
- **Security:** checksum verified before load; file from a pinned URL/version.
- **Exceptions:** invalid geometry → load fails loudly; re-run replaces the row atomically.
- **Tests:** 20 known inside / 12 known outside places (list in `evals/boundary-source/compare.js`) assert correctly.
- **Done:** loader reproducible; tests green; licence/attribution recorded.

### T-00-5 — First-Admin bootstrap
- **Approach:** CLI command per §5.9.
- **Components:** `bootstrap-admin` command using AuthService hasher.
- **Data:** inserts one active Admin.
- **Rules:** refuses when any Admin exists; username rules same as UI.
- **Security:** password from prompt/stdin/one-time env var or generated and printed once; never logged; strength rules apply.
- **Exceptions:** concurrent double-run: unique key makes the second fail.
- **Tests:** first run ok, second refused, password absent from logs.
- **Done:** documented in runbook (T-06-1).

### T-00-6 — Frontend shell
- **Approach:** §2.2 conventions; AR default RTL, EN LTR, switch on all screens including login; tokens from `design-system.md`.
- **Components:** router, `t()` catalogs, API client, `shared/filters` (parse/validate/serialize), UI primitives (button, field, dialog, toast).
- **Data:** language preference in `localStorage`.
- **Rules:** BR-21 range validation in `shared/filters`; digits are Western (D-02).
- **Security:** no tokens in `localStorage`; no HTML injection (React escaping only).
- **Exceptions:** API error code without catalog entry → generic message plus request id.
- **Tests:** unit for filters and catalog completeness (every code has AR and EN).
- **Done:** shell renders both directions; filter unit tests green.

### T-01-1 — Sessions and login API
- **Approach:** §5.9.
- **Components:** AuthService, PasswordHasher (argon2id, versioned), SessionStore, LoginAttempts, endpoints `/auth/*`, `/me`.
- **Data:** users, sessions, login_attempts.
- **Rules:** username case-insensitive, password case-sensitive; same generic error for unknown/wrong/deactivated; 5 consecutive failures per (username, IP) → 15 min lock; counters reset on success.
- **Security:** timing-equalized check for unknown users; session id rotation; cookie flags; CSRF token.
- **Exceptions:** lock expiry, clock skew tolerant; expired/idle sessions → 401.
- **Tests:** AC-AUTH-01…09, lockout, session expiry, unknown-user timing equalization smoke.
- **Done:** AC-AUTH-01…09 pass against real DB.

### T-01-2 — Authorization and security log
- **Approach:** deny-by-default policies; middleware loads user row each request.
- **Components:** policies `AdminOnly`, `Authenticated`; `SecurityEventLog` writer.
- **Data:** security_event_log (§5.7).
- **Rules:** deactivated/role-changed users get the new state on the next request (FR-USR-07).
- **Security:** no endpoint without an explicit policy (startup test fails otherwise).
- **Exceptions:** log write failure must not block the request but is surfaced in app logs.
- **Tests:** startup test enumerates endpoints; log excludes secrets (assert on sample).
- **Done:** all existing endpoints mapped to a policy.

### T-01-3 — Login screen and guards
- **Approach:** S-01/S-13 from the prototype behaviour.
- **Components:** login form, route guard, 401 interceptor, language switch.
- **Data:** `/me` cached in memory.
- **Rules:** generic error text; deactivated user redirected with message (D-15).
- **Security:** no credentials stored; autocomplete attributes correct.
- **Exceptions:** network error vs 401 vs 429 distinguished.
- **Tests:** E2E login success/fail/lockout in AR and EN.
- **Done:** E2E green in both directions.

### T-01-4 — Users API
- **Approach:** §5.2 (advisory lock + OCC), §5.9.
- **Components:** UserService, endpoints `/users*`.
- **Data:** users; sessions deleted on deactivate/reset.
- **Rules:** username key unique; self-change rejected; last Admin protected; no delete path.
- **Security:** Admin-only; password policy; no hash ever returned.
- **Exceptions:** concurrent demotions → exactly one succeeds, the other `last_admin`; version conflicts → 409.
- **Tests:** AC-USR-01…12 plus a 2-thread race test on last-Admin.
- **Done:** race test stable over 100 repetitions.

### T-01-5 — Users screens
- **Approach:** S-11/S-12.
- **Components:** list, create dialog, role select, activate/deactivate, reset-password dialog.
- **Data:** none beyond API.
- **Rules:** refusal messages for self-change/last Admin mapped from codes.
- **Security:** role-gated route, password field `autocomplete=new-password`.
- **Exceptions:** 409 shows latest data and keeps input (OI-ENG-05 pattern).
- **Tests:** E2E for create, duplicate username case variants, last-Admin refusal.
- **Done:** E2E green; reviewed against prototype.

### T-01-6 — Authorization matrix tests
- **Approach:** generate the route × role × expected-status matrix from the endpoint table (§4.1).
- **Components:** integration test project.
- **Data:** one Admin, one Viewer, one anonymous client.
- **Rules:** Viewer cannot call any write endpoint (BR-07, BR-12).
- **Security:** also verifies unauthenticated access yields no data (AC-AUTH-08).
- **Exceptions:** new endpoint without an entry fails the test.
- **Tests:** harness self-tests (an endpoint without an entry fails).
- **Done:** harness runs in the pipeline; the scenarios AC-SEC-01…06 are owned and completed by T-04-6 once all API tasks exist.

### T-02-1 — Categories API
- **Approach:** §5.1 category key, §5.2 delete.
- **Components:** CategoryService, endpoints.
- **Data:** categories with keys and unique indexes.
- **Rules:** names mandatory AR+EN; unique per language; delete blocked if any asset (any state) references it; generic message.
- **Security:** Admin-only writes; message leaks no counts.
- **Exceptions:** concurrent create of same name → unique violation → 409 `name_taken`; delete race → FK violation → 409.
- **Tests:** AC-CAT-01…09 including soft-deleted-only usage and مدرسة/مدرسه distinctness.
- **Done:** AC-CAT-01…09 pass.

### T-02-2 — Categories screens
- **Approach:** S-09/S-10.
- **Components:** table, form dialog, blocked-delete dialog.
- **Data:** none.
- **Rules:** name displayed by current UI language wherever shown (FR-CAT-02).
- **Security:** route gated; Viewer sees no controls.
- **Exceptions:** `name_taken` shown on the right field.
- **Tests:** E2E add/rename/blocked delete in both languages.
- **Done:** E2E green.

### T-02-3 — Asset core
- **Approach:** AssetService with one transaction per use case; global filter for soft delete; calls LocationValidator (T-02-4) before saving; the proximity check and acknowledgement flow are wired in T-03-5 using the service of T-03-4 (so this task completes functionally before proximity, and `POST/PATCH` accept `acknowledgedNearby` from the start).
- **Components:** Domain `AssetValidator`, `AssetService`, endpoints create/update/get.
- **Data:** assets, number sequence, `name_search`.
- **Rules:** name 1–100 and notes ≤ 1000 counted in code points after trim; status enum; category required; registration date server-set; number immutable; server re-checks KSA (calls T-02-4).
- **Security:** Admin-only writes; mass-assignment prevented by explicit DTOs.
- **Exceptions:** version conflict 409; unknown category 400; sequence gaps accepted.
- **Tests:** AC-AST-01…11 incl. 100/101 and 1,000/1,001 boundaries.
- **Done:** AC-AST-01…11 pass.

### T-02-4 — Location validation service
- **Approach:** `ST_Covers` against `ksa_boundary` (§5.5); input rounding to 7 decimals. Depends only on the boundary data (T-00-4), not on the asset core, so the core can call it.
- **Components:** LocationValidator.
- **Data:** ksa_boundary.
- **Rules:** latitude/longitude ranges; outside → 422 `outside_ksa`; GPS and manual produce the same payload.
- **Security:** coordinates validated server-side regardless of client.
- **Exceptions:** missing boundary row → startup health failure (not "everything allowed").
- **Tests:** AC-LOC-01…09 plus the 32 known places.
- **Done:** AC-LOC-01…09 pass.

### T-02-5 — Asset form UI
- **Approach:** one screen per D-04; location field is a slot filled by T-02-6.
- **Components:** form, counters, inline errors, status/category selects.
- **Data:** draft state in memory; unsaved-changes guard.
- **Rules:** same limits as server; messages from codes.
- **Security:** no HTML rendering of user text.
- **Exceptions:** 400 field errors mapped; network error keeps input.
- **Tests:** component tests for limits; E2E create happy path (map stubbed).
- **Done:** matches prototype behaviour; tests green.

### T-02-6 — Location picker and map adapter
- **Approach:** MapLibre behind `shared/map` adapter; pick mode, 10 m ring, same-category nearby markers (D-12).
- **Components:** `MapAdapter`, `LocationPicker`, GPS helper.
- **Data:** none persisted.
- **Rules:** GPS denied → message + manual pick; outside-KSA message from server code.
- **Security:** tile URL from config; no external calls beyond tile host.
- **Exceptions:** tile load failure shows a fallback notice, picking still works on a blank map.
- **Tests:** E2E with stubbed tiles; unit for adapter contract.
- **Done:** picker works on desktop and phone viewport.

### T-02-7 — Edit and conflict handling
- **Approach:** form reused with prefilled values and `version`.
- **Components:** edit route, conflict panel (your values vs latest, re-apply, retry).
- **Data:** version carried in the form.
- **Rules:** proximity re-check only when location or category changed (via T-03-5).
- **Security:** Admin-only route.
- **Exceptions:** 409 keeps user input, shows latest, retry works (OI-ENG-05).
- **Tests:** AC-EDT-01…05 plus a two-browser conflict E2E.
- **Done:** conflict scenario passes without data loss.

### T-02-8 — Soft delete
- **Approach:** set `deleted_at`; global filter hides everywhere.
- **Components:** endpoint, confirm dialog (S-07).
- **Data:** assets.deleted_at; image retained but unreachable.
- **Rules:** hidden in list, map, search, dashboard, direct URL (404).
- **Security:** Admin-only; version check.
- **Exceptions:** double delete → 404/409 handled idempotently.
- **Tests:** AC-DEL-01…07.
- **Done:** hidden-everywhere tests green.

### T-03-1 — Search normalization and query builder
- **Approach:** §5.1 search key in Domain; one `AssetFilter` + builder (§5.6).
- **Components:** `SearchNormalizer`, `AssetQuery.Apply`.
- **Data:** `name_search` populated on write; backfill migration.
- **Rules:** BR-20 (name and number only, substring, literal specials), BR-21 range.
- **Security:** parameterized; LIKE wildcards escaped.
- **Exceptions:** empty query = no text filter.
- **Tests:** unit vectors from AC-LST-05 and prototype `logic.test.js`.
- **Done:** vectors pass; builder used by list and map.

### T-03-2 — List API
- **Approach:** §4.1 `/assets`, newest first, fixed page size 20.
- **Components:** endpoint, DTO.
- **Data:** assets join categories.
- **Rules:** inclusive Riyadh-day date range (§5.8); invalid range → 400.
- **Security:** read for all roles; no deleted rows.
- **Exceptions:** page beyond last → last page.
- **Tests:** AC-LST-01…15.
- **Done:** AC-LST-01…15 pass.

### T-03-3 — List screen and filter state
- **Approach:** S-02; URL query ↔ filters via `shared/filters`.
- **Components:** list/cards, filter bar, pager.
- **Data:** state in URL only.
- **Rules:** invalid range blocks request; page resets on filter change.
- **Security:** none beyond escaping.
- **Exceptions:** empty and error states.
- **Tests:** E2E: search `مدرسه`, filters, reload keeps state.
- **Done:** list↔map link preserves filters.

### T-03-4 — Proximity service
- **Approach:** §5.4 two-step query as a standalone service over the schema (fixtures inserted directly in tests); it does not depend on the asset service, which calls it in T-03-5.
- **Components:** `ProximityService`, `POST` behaviour via `acknowledgedNearby`.
- **Data:** assets GiST index.
- **Rules:** ≤ 10 m exact, same category, active only, exclude self; triggers: create, location change, category change.
- **Security:** no data about deleted assets exposed.
- **Exceptions:** acknowledged retry must re-check server-side (not trust the flag blindly for different coordinates).
- **Tests:** service-level integration tests with ±1 cm fixtures on the real DB image (acceptance scenarios are owned and run end-to-end by T-03-5).
- **Done:** boundary-distance tests pass on the real DB image; query plan uses the spatial index.

### T-03-5 — Proximity dialog
- **Approach:** S-06 on 409 `nearby_assets`.
- **Components:** dialog listing assets with distance; Cancel/Continue.
- **Data:** none.
- **Rules:** no reason field (D-05).
- **Security:** n/a (no new data).
- **Exceptions:** list changed between check and continue → server re-validates.
- **Tests:** AC-PRX-01…10 end to end: create near a duplicate, edit-move, category change, acknowledgement, no reason field.
- **Done:** AC-PRX-01…10 pass; edit and create flows both verified.

### T-03-6 — Map data API
- **Approach:** `/assets/map` with the same builder; compact `{id,lat,lon,status}`.
- **Components:** endpoint with response compression.
- **Data:** assets.
- **Rules:** same filters and result set as list (AC-LST-14).
- **Security:** same as list.
- **Exceptions:** large result still bounded (≤ 100,000 points hard cap, documented).
- **Tests:** set equality with list for random filters.
- **Done:** equality test green.

### T-03-7 — Self-hosted vector tiles
- **Approach:** evaluate and package per OI-ENG-02 criteria: licence/attribution, file size, Arabic label quality, resources, operability; produce a tile file for the Kingdom, glyphs, style; fallback = request client approval for a provider.
- **Components:** extraction script, style, glyph set, attribution text, runbook entry.
- **Data:** static tile file served with range requests.
- **Rules:** labels `ar`/`en` by UI language where available.
- **Security:** static files only; tile host in CSP.
- **Exceptions:** if criteria fail → stop and raise OI (no paid provider without approval).
- **Tests:** visual evidence (screenshots Riyadh/Jeddah), recorded file size and build time.
- **Done:** evidence file committed; decision recorded as DEC-ENG.

### T-03-8 — Map screen
- **Approach:** S-03; clustering per D-11; markers shape+glyph (D-03).
- **Components:** map view, legend, selection card, shared filter bar.
- **Data:** `/assets/map`.
- **Rules:** same filters as list; soft-deleted never shown.
- **Security:** none new.
- **Exceptions:** empty result state; tile failure notice.
- **Tests:** AC-MAP-01…07 (AC-MAP-06 measured in T-04-2).
- **Done:** E2E green on desktop and phone viewport.

### T-03-9 — Details
- **Approach:** S-04.
- **Components:** endpoint + screen.
- **Data:** asset + category + image URL.
- **Rules:** deleted/unknown → not found page.
- **Security:** Viewer sees no action buttons; API still enforces.
- **Exceptions:** missing image placeholder.
- **Tests:** AC-DTL-01…03.
- **Done:** AC-DTL-01…03 pass.

### T-03-10 — Dashboard
- **Approach:** one aggregate query per breakdown on non-deleted assets.
- **Components:** endpoint, tiles, bars.
- **Data:** assets, categories.
- **Rules:** FR-DSH-04 exclude soft-deleted; zero rows shown as 0.
- **Security:** read-only.
- **Exceptions:** category with only deleted assets shows 0.
- **Tests:** AC-DSH-01…06.
- **Done:** AC-DSH-01…06 pass.

### T-03-11 — Image service
- **Approach:** §5.3 pipeline and reconciler.
- **Components:** ImageService, FileStore, Reconciler hosted service.
- **Data:** images, files under random ids.
- **Rules:** JPG/PNG by real content, ≤ 5 MB, one per asset, replace/remove, soft-deleted → unreachable.
- **Security:** magic bytes, pixel cap, re-encode, authenticated serving, no path from user input.
- **Exceptions:** fail-injection tests at each step (disk full, DB failure, crash between steps) leave the old image valid and no permanent orphans after reconcile.
- **Tests:** AC-IMG-01…08 plus renamed non-image file and fault injection.
- **Done:** fault-injection tests green.

### T-03-12 — Image UI
- **Approach:** upload control in form, preview, remove, details view.
- **Components:** file input with client pre-check, error messages.
- **Data:** none.
- **Rules:** client check is advisory; server decides.
- **Security:** image served via authenticated URL; no `data:` persistence.
- **Exceptions:** asset saved but image failed → "retry upload" state.
- **Tests:** E2E upload, replace, remove, wrong type, too large.
- **Done:** E2E green.

### T-04-1 — Dataset generator
- **Approach:** seeded generator; deterministic output.
- **Components:** CLI generator, documented parameters.
- **Data:** 10,000 assets; near-duplicate pairs ±1 cm around 10 m; soft-deleted rows; category used only by deleted assets; mixed AR/EN names; border-adjacent points.
- **Rules:** valid against all rules (passes the same validator).
- **Security:** synthetic data only.
- **Exceptions:** re-run replaces the previous synthetic set.
- **Tests:** AC-DAT-01…03.
- **Done:** dataset loads in a documented time.

### T-04-2 — Performance harness and report
- **Approach:** `03-test-and-delivery-plan.md` §1: repeated runs, median/p95, cold/warm, phone and desktop profiles.
- **Components:** harness scripts, report template with environment.
- **Data:** 10,000 dataset.
- **Rules:** targets from NFR-PERF-02/03 (+ proximity ≤ 1 s proposed).
- **Security:** n/a (measurement).
- **Exceptions:** a target miss is reported as a miss.
- **Tests:** AC-PRF-01…04.
- **Done:** report with recorded environment committed.

### T-04-3 — Scalability study
- **Approach:** repeat T-04-2 at 100,000 assets; find the first bottleneck; propose next step.
- **Components:** same harness.
- **Data:** generated 100,000.
- **Rules:** study only; not an acceptance criterion (client decision).
- **Security:** n/a — measurement on synthetic data only.
- **Exceptions:** n/a (study).
- **Tests:** n/a — output is a report.
- **Done:** report committed.

### T-04-4 — Concurrency study
- **Approach:** scripted parallel sessions (including 50) mixing reads and writes; race tests for last-Admin and OCC.
- **Components:** harness.
- **Data:** seeded users/assets.
- **Rules:** 50 is an account count, not a required concurrency (client decision).
- **Security:** n/a — measurement on test accounts only.
- **Exceptions:** observed conflicts counted, none may corrupt data.
- **Tests:** n/a — output is a report with invariants checked.
- **Done:** report committed.

### T-04-5 — i18n, responsive and accessibility review
- **Approach:** checklist per screen in AR/RTL, EN/LTR, desktop and phone; keyboard and contrast checks.
- **Components:** review notes, fixes.
- **Data:** n/a — review of existing screens uses the seeded dataset.
- **Rules:** NFR-I18N, NFR-UX, D-03, D-09.
- **Security:** n/a — covered by T-04-6.
- **Exceptions:** defects logged as bugs with evidence.
- **Tests:** AC-I18N-01…06.
- **Done:** checklist complete with screenshots.

### T-04-6 — Security test pass
- **Approach:** execute the matrix, upload abuse set, session tests, header checks.
- **Components:** test suites.
- **Data:** test accounts.
- **Rules:** §6 ASVS L1 mapping and the authorization matrix of T-01-6.
- **Security:** this is the task.
- **Exceptions:** findings become bugs.
- **Tests:** AC-SEC-01…06 against the full set of endpoints (harness from T-01-6 plus upload abuse and session tests).
- **Done:** report with all mandatory checks run (none skipped).

### T-05-1 — QA execution, functional
- **Approach:** execute the 95 functional test cases from the generated matrix against the delivered build, record result and evidence per case.
- **Components:** matrix results, bug issues linked to task, fix and retest.
- **Data:** the 10,000 dataset and the seeded boundary/near-duplicate cases.
- **Rules:** a mandatory test not run or failed is not a pass; bugs closed only after independent retest.
- **Security:** n/a — functional execution; security checks run in T-04-6/T-05-2.
- **Exceptions:** blocked tests reported as blocked, never as passed.
- **Tests:** TC-AUTH, TC-USR, TC-CAT, TC-AST, TC-EDT, TC-DEL, TC-IMG, TC-LST, TC-LOC, TC-PRX.
- **Done:** all 95 executed with evidence; open bugs listed.

### T-05-2 — QA execution, cross-cutting
- **Approach:** execute the 35 map/details/dashboard/i18n/security/performance/data test cases.
- **Components:** same matrix, performance and security reports as evidence.
- **Data:** the 10,000 dataset.
- **Rules:** same result rules; performance results always quote the recorded environment.
- **Security:** n/a — executes the security cases prepared in T-04-6; no new security design.
- **Exceptions:** performance miss reported as a miss, not re-labelled.
- **Tests:** TC-MAP, TC-DTL, TC-DSH, TC-I18N, TC-SEC, TC-PRF, TC-DAT.
- **Done:** all 35 executed with evidence.

### T-06-1 — Release packaging
- **Approach:** Compose bundle, seed/bootstrap, runbook, release notes, rollback note.
- **Components:** compose files, runbook.
- **Data:** none production.
- **Rules:** separate implemented / accepted / delivered states.
- **Security:** no secrets in the bundle.
- **Exceptions:** clean-machine install tested.
- **Tests:** install from scratch following the runbook.
- **Done:** G6 evidence assembled.

### T-06-2 — Guides
- **Approach:** short AR/EN operator and user guide from the screens.
- **Components:** two documents.
- **Data:** n/a — documentation only.
- **Rules:** only features delivered.
- **Security:** n/a — documentation only; must not contain real credentials.
- **Exceptions:** n/a — documentation only; unclear steps are reported as review findings.
- **Tests:** a reviewer follows the guide once.
- **Done:** reviewed.
