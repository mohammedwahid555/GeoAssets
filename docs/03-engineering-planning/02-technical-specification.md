# 02 — Technical Specification (shared specifications)

Status: **DRAFT v3 for final G3 review — not approved; no implementation before G3.** Source language: English. Task-level specifications are in `06-task-breakdown.md` and **reference sections of this file** (`§n`) instead of repeating them. The stack (ASP.NET Core + React + PostgreSQL/PostGIS + MapLibre) was approved in direction by the client in round 6; the rest are recommendations from `01-technology-study.md` pending G3.

## 1. Stack summary (recommended; see 01 for alternatives)
ASP.NET Core (current LTS, pinned in M0) API · React + TypeScript (Vite) SPA · PostgreSQL + PostGIS · MapLibre GL JS with self-hosted vector tiles (study in T-03-7) · Docker Compose for demo/test. All components are free/open source; no paid service.

## 2. Architecture
### 2.1 Backend (one deployable, layered by dependency direction: Api → Application → Domain ← Infrastructure)
| Layer | Responsibility | Rule |
|---|---|---|
| Api | HTTP endpoints, DTOs, auth policies, ProblemDetails mapping, request-id | No business rule; maps exceptions to the error model (§4.2) |
| Application | Use-case services (UserService, CategoryService, AssetService, ImageService, DashboardService, AuthService), transaction boundary, validation | One transaction per use case; calls Domain rules, Infrastructure ports |
| Domain | Entities, value objects, **pure rules**: search normalization, category key, asset validation, role rules | No I/O; unit-tested with the vectors from `13-acceptance-criteria.md` |
| Infrastructure | EF Core + Npgsql/NetTopologySuite (PostGIS), file store, password hasher, clock, logging | Implements ports; SQL for spatial queries lives here |
Folder layout: `src/Api`, `src/Application`, `src/Domain`, `src/Infrastructure`, `tests/Unit`, `tests/Integration` (real PostGIS), `tests/E2E`. Cross-cutting: global query filter hides soft-deleted assets (§5.1); the only code that bypasses it is the category-in-use check (§5.2).

### 2.2 Frontend
`src/features/{auth,users,categories,assets,map,dashboard}` (screens S-01…S-12 of `screens.md`), `src/shared/{api,i18n,filters,ui,map,format}`. Conventions: typed API client returning `{data}|{error:{code,fields}}`; error codes map to AR/EN messages in the catalogs (no server text shown); `dir/lang` on `<html>`; CSS tokens/logical properties from `design-system.md`; role-based hiding is cosmetic, the server enforces (D-08). The map is behind an adapter (`shared/map`) exposing `render points`, `pick`, `fit`, so the library/provider can change without touching screens (this is also the seam for an Esri-based map if the client later approves one).

## 3. Data model
Conventions: `uuid`/`bigint` ids as noted, `timestamptz` UTC, `version int not null default 1` on mutable aggregates, soft delete via `deleted_at`.
| Table | Columns (type) | Constraints / indexes |
|---|---|---|
| users | id bigint PK, username text, username_key text, display_name text, password_hash text, role text (`admin`/`viewer`), active bool, version int, created_at | UNIQUE(username_key) where key = lower-invariant(username) (BR-19); CHECK role; no DELETE path |
| sessions | id (random 256-bit, stored hashed), user_id FK, created_at, last_seen_at, expires_at, ip | idx(user_id); deleted on logout, deactivation, password reset |
| login_attempts | key (username_key + ip), failures int, first_failure_at, locked_until | PK(key) |
| categories | id bigint PK, name_ar, name_en, name_ar_key, name_en_key, version | UNIQUE(name_ar_key), UNIQUE(name_en_key) (§5.1 — **not** the search normalization) |
| assets | id bigint PK, number bigint (sequence, starts 100000), number_text, name, name_search, notes, notes_search?, category_id FK **RESTRICT**, status text, location geography(Point,4326), image_id uuid null, created_at, deleted_at, version | UNIQUE(number); CHECK char_length(name) 1–100 (by code points), notes ≤ 1000; GiST(location); partial idx on (category_id) where deleted_at is null; trigram GIN on name_search and number_text (added when the 100k study justifies it) |
| images | id uuid PK, asset_id FK UNIQUE-active, mime, bytes, sha256, state (`active`/`pending_delete`), created_at | file path derived from id; never user-supplied |
| ksa_boundary | id, source, licence, source_version, sha256, geom geometry(MultiPolygon,4326) | GiST(geom); validated with ST_IsValid at load |
| security_event_log | ts, request_id, actor_id, action, target_type, target_id, ip, outcome | **No before/after values, no secrets**; retention configurable (default 90 days, proposed); no UI (BR-12) |
`notes` is not searched (BR-20: name and asset number only), so there is no `notes_search`. Coordinates are rounded to 7 decimals (≈1.1 cm) **before** storing, and every distance is computed on stored values.

## 4. API contracts
### 4.1 Endpoints (JSON; all require a session except login; Viewer = read endpoints only)
| Method + path | Role | Request | Success | Errors |
|---|---|---|---|---|
| POST /auth/login | public | {username, password} | 204 + cookie | 401 `invalid_credentials` (same for unknown/wrong/deactivated), 429 `too_many_attempts` (with `Retry-After`; the failure that reaches the threshold already returns 429) |
| POST /auth/logout | any | — | 204 | — |
| GET /me | any | — | {id, username, displayName, role, **csrfToken**} (engineering change T-01-1: the client needs the per-session CSRF token; sent back as `X-CSRF-Token` on every state-changing request, otherwise 403 `csrf`) | 401 |
| GET /users · POST /users | A | {username, displayName, password, role} | list / 201 | 400 `validation`, 409 `username_taken` |
| PATCH /users/{id} | A | {displayName?, role?, active?, version} | 200 user | 409 `version_conflict`, 409 `last_admin`, 403 `self_change` |
| POST /users/{id}/password | A | {password, version?} | 204 | 400 `weak_password` |
| GET /categories · POST · PATCH /{id} · DELETE /{id} | read all / write A | {nameAr, nameEn, version} | | 409 `name_taken` (field), 409 `category_in_use`, 409 `version_conflict` |
| GET /assets | any | `q,category,status,from,to,page` (page size 20 fixed) | {items,total,page,pages} newest first | 400 `invalid_range` |
| GET /assets/map | any | same filters, no page | {items:[{id,lat,lon,status}]} (gzip) | 400 `invalid_range` |
| GET /assets/{id} | any | — | asset (no `deleted`) | 404 `not_found` (also for soft-deleted) |
| POST /assets | A | {name,notes,categoryId,status,lat,lon, acknowledgedNearby?} | 201 asset | 400 `validation` (fields), 422 `outside_ksa`, 409 `nearby_assets` (list; resubmit with acknowledgedNearby=true) |
| PATCH /assets/{id} | A | same + version | 200 | + 409 `version_conflict` (payload: latest asset) |
| DELETE /assets/{id} | A | version | 204 | 409 `version_conflict` |
| PUT/DELETE /assets/{id}/image | A | multipart image + version | 200 | 400 `image_type`, 413 `image_size`, 409 `version_conflict` |
| GET /assets/{id}/image | any | — | bytes | 404 |
| GET /dashboard | any | — | {total, byCategory[], byStatus[]} | — |
### 4.2 Error model
`{code, message?, fields?:{name:code}, latest?}` with the status codes above; `code` is stable and translated by the client. Unknown/unexpected errors → 500 `internal` with a request id only (no stack, no SQL).

## 5. Cross-cutting specifications
### 5.1 Search normalization vs category uniqueness (two separate functions)
- **Search key** (BR-20, matching only, never stored in display fields): NFC → strip U+064B–U+0652 and tatweel → unify أ إ آ ٱ→ا, ى→ي, ة→ه → Latin lower-case → trim, collapse spaces. Applied to query and to `name_search` (written in the same transaction as the asset). Query escapes `\ % _` so special characters are literal; match = substring.
- **Category key** (FR-CAT-04, uniqueness per language): NFC → trim → collapse spaces → case-fold for English only. **Alef/ya/ta-marbuta are not unified**, so "مدرسة" and "مدرسه" are two different categories. Enforced by UNIQUE indexes, not by application checks alone. The client confirmed (OI-ENG-08) that search normalization must not decide category uniqueness.
### 5.2 Transactions, concurrency and atomicity
- **Optimistic concurrency:** every update is `UPDATE … SET …, version = version+1 WHERE id=@id AND version=@v`; zero rows → 409 `version_conflict` with the latest representation. Check and write are one statement (atomic). UI keeps the user's input, shows the latest values next to it, and lets the user re-apply and retry (OI-ENG-05).
- **Last active Admin (FR-USR-05) under concurrency:** any user change that could remove an active Admin (deactivate, role→Viewer) runs in a transaction that first takes `pg_advisory_xact_lock(<admin-set constant>)`, then counts active Admins **excluding the target**; if the count would reach 0 → 409 `last_admin`. The lock serializes concurrent requests, so two Admins cannot remove each other. Self-change is rejected first (FR-USR-06).
- **Category delete (FR-CAT-03):** in one transaction `DELETE FROM categories WHERE id=@id` with FK RESTRICT (covers soft-deleted rows because the FK ignores the soft-delete flag); an FK violation (**PostgreSQL SQLSTATE `23001` restrict_violation for ON DELETE RESTRICT — measured in CI on PostGIS 18-3.7, T-00-3; `23503` is for inserts/NO ACTION**) → 409 `category_in_use` (generic message). No check-then-delete race.
- **Asset create/edit:** one transaction writes asset, `name_search`, number (sequence; gaps allowed), and re-validates the KSA rule server-side.
### 5.3 Images — database/file consistency (FR-AST-08, NFR-SEC-04/06)
Pipeline: stream with a hard 5 MB limit → magic-byte check (JPEG/PNG) → decode with pixel cap (e.g. ≤ 40 MP, rejects decompression bombs) → re-encode (drops metadata/EXIF) → write to temp → atomic move to `images/{uuid}` (random, never user-supplied) → **DB transaction**: insert new `images` row, point asset to it (version check), mark old row `pending_delete` → commit → best-effort delete of the old file and row. Failure rules: before commit nothing referenced changes (old image stays valid); if the DB step fails the new file is deleted; a crash between steps leaves an unreferenced file or a `pending_delete` row, removed by the **reconciler** (startup + daily; deletes unreferenced files older than 1 h and `pending_delete` rows). Create-with-image is two calls (asset then image); if the image step fails the asset exists and the UI offers "retry upload" (stated explicitly, not hidden). Served only through the authenticated endpoint; soft-deleted asset → 404; files outside the web root.
### 5.4 Proximity — exact threshold (FR-MAP-06, BR-03)
No rounding of the approved limit. Query: candidates with `ST_DWithin(location, p, 10.5)` (index pre-filter; **a wider net only**) then the decision `ST_Distance(location, p, use_spheroid => true) <= 10.0` on stored 7-decimal coordinates. Same category, not deleted, excluding the asset itself; runs on create, on location change, on category change. Test fixtures place candidates ±1 cm around 10 m (9.99/10.01) computed with the same function; "exactly 10.000 m" is not a reachable state at 7-decimal precision and is not asserted. Behaviour at the boundary is verified in M0 against the real database image (it is not yet measured).
### 5.5 KSA boundary (FR-MAP-08, DEC-18)
Source selection and evidence: `01-technology-study.md` DEC-ENG-03 and `evals/boundary-source/`. Server-side `ST_Covers(boundary, point)`; points on the line count as inside; **no tolerance buffer and no exclusion rule** (the approved scope is unchanged; the client rejected new geographic business rules, OI-ENG-09). Licence of the data and attribution duties: `01` DEC-ENG-03. The boundary is a data load with recorded source, licence, version and checksum (T-00-4); the client never decides validity.
### 5.6 Shared search & filter state (list and map)
URL query string is the single source of state (`q, category, status, from, to` + `page` for the list). One TypeScript module (`shared/filters`) parses, validates (range rule BR-21) and serializes; list→map and map→list links are built with it, so state survives navigation and reload. The map ignores `page`. On the server, one `AssetFilter` + one query builder serves `/assets`, `/assets/map` (AC-LST-14: identical result set). Invalid range: shown inline and no request is sent; the server also returns 400.
### 5.7 Technical/security logging vs business history (BR-12)
`security_event_log` and application logs exist for operations/security only: login success/failure, logout, user/category/asset create-update-delete events (who, what id, when, outcome), authorization denials, version conflicts. They never store field values, passwords, tokens or session ids. **There is no business audit history** (no status history, no before/after, no UI) — it stays a future enhancement (FE list).
### 5.8 Dates and time
Stored UTC; displayed Gregorian DD/MM/YYYY in Asia/Riyadh (UTC+3, no DST). Date filter: `from` = start of that Riyadh day, `to` = start of next day (exclusive) → both ends inclusive; either bound optional.
### 5.9 Authentication and sessions (justification in 01, DEC-ENG-06)
Server-side session in PostgreSQL; id is 256-bit random, stored hashed; cookie HttpOnly + Secure + SameSite=Lax; rotation on login; idle 30 min, absolute 12 h; user row reloaded on **every** protected request (role change/deactivation effective on the next request, FR-USR-07) and all sessions of a user deleted on deactivation or password reset. CSRF: SameSite plus a per-session token header on state-changing requests. Passwords: argon2id (versioned hash string so parameters can be raised), minimum 15 characters, maximum ≥ 64, any Unicode accepted, no composition rules, rejected if equal to the username or on a built-in list of common passwords (no external service).
First Admin: `bootstrap-admin` command; refuses if any Admin exists; takes the password from a prompt/stdin/one-time environment variable or generates one printed once to the operator's terminal; never written to logs, repo or compose files; `.env.example` holds placeholders only.

## 6. Security design (OWASP ASVS L1 baseline mapping)
V2/V3 → §5.9 · V4 deny-by-default authorization policy per route + a test that enumerates every route × role (T-01-6) · V5 DTO validation, parameterized SQL only, output encoding in React · V7 §5.7 · V9 HTTPS + HSTS · V12 §5.3 · V14 secrets from environment, none in repo. Basic security practices only; no certification (NFR-ENV-01).

## 7. FR/NFR → design element
| Requirement | Element |
|---|---|
| FR-AUTH-01…04, NFR-SEC-01, NFR-SEC-03 | §5.9, sessions, login_attempts, T-01-1/2/3 |
| FR-USR-01…07 | §5.2 (last Admin, OCC), §5.9 (effective next request), T-01-4/5 |
| FR-CAT-01…04 | §5.1 category key, §5.2 FK RESTRICT, T-02-1/2 |
| FR-AST-01…10 | §3 assets, §5.1, §5.2, T-02-3/5/7/8 |
| FR-AST-08, NFR-SEC-04, NFR-SEC-06 | §5.3, T-03-11/12 |
| FR-MAP-01…09, NFR-GEO-01 | §5.4, §5.5, map adapter §2.2, T-02-4/6, T-03-4…8 |
| FR-DSH-01…04 | GET /dashboard on non-deleted assets, T-03-10 |
| NFR-I18N-01…03, NFR-UX-01…03 | §2.2, §5.1, §5.8, `design-system.md`, T-00-6, T-04-5 |
| NFR-PERF-01…04 | `03-test-and-delivery-plan.md` §1, T-04-2/3 |
| NFR-SEC-02, NFR-SEC-05, NFR-SEC-07 | §6, §5.7, T-01-2/6, T-04-6 |
| NFR-DATA-01, NFR-DATA-02 | §3 constraints, §5.2, T-04-1 |
| NFR-COST-01, NFR-ENV-01, NFR-BRW-01 | §1 (free components), Compose, latest Chrome/Edge/Safari/Firefox |
