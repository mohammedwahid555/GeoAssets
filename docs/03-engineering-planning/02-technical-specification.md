# 02 — Technical Specification (draft, depends on 01 recommendations)

Status: **DRAFT — not approved.** No implementation code exists or may be written before G3. All items trace to FR/NFR IDs in `docs/01-business-analysis/`.

## 1. Architecture (logical)
Browser SPA (React) → HTTPS reverse proxy → API (Fastify) → PostgreSQL/PostGIS; image volume; static tile file. Stateless API except the session table. Server enforces every rule; the SPA is a convenience (NFR-SEC-02).

## 2. Data model (conceptual → physical outline)
| Table | Key columns | Constraints |
|---|---|---|
| users | id, username_ci (citext, unique), display_name, password_hash, role, active, version | ≥1 active admin enforced in transaction (FR-USR-05); no DELETE path (FR-USR-03) |
| sessions | id, user_id, created_at, last_seen_at, expires_at | deleted on logout/expiry |
| categories | id, name_ar, name_en, version | unique(name_ar_normalized), unique(name_en_ci) (FR-CAT-04) |
| assets | id, number (sequence, unique, immutable), name, name_norm, notes, notes_norm, category_id FK RESTRICT, status enum, location geography(Point,4326) + GiST index, image_id, created_at (timestamptz), deleted_at, version | name 1–100, notes ≤1000 (FR-AST-10); category FK RESTRICT covers soft-deleted rows (FR-CAT-03) |
| images | id, asset_id, path, mime, bytes | one per asset |
| audit_log | ts, actor, action, target, ip | no secrets (NFR-SEC-07) |
Dates stored UTC, displayed Gregorian DD/MM/YYYY in Asia/Riyadh (BR-21). Soft-deleted rows filtered by a single repository-level predicate, covering list, map, search, dashboard and direct URL (FR-AST-05, FR-DSH-04).

## 3. Rules → implementation
| Rule | Implementation |
|---|---|
| BR-20 Arabic normalization (alef forms, ya/alef-maqsura, ta-marbuta/ha, diacritics, tatweel; matching only) | Shared pure function (port of `prototype/logic.js`) producing `*_norm` columns at write time; query normalizes the input and matches `ILIKE` on the norm columns; stored data unchanged |
| Search fields | name and asset number only (BR-20) |
| Date range | inclusive both ends, Asia/Riyadh day boundaries, either bound optional, validated (BR-21) |
| Proximity ≤10 m | `ST_DWithin(location, :p::geography, 10)` same category, not deleted, excluding self; run on create, location change, category change (FR-MAP-06) — returns list; the client may proceed, no reason |
| KSA boundary | `ST_Covers(boundary, point)` server-side, error `outsideKsa` (FR-MAP-08) |
| Last admin / self-change | transactional check in the user service (FR-USR-05/06) |
| Effective next request | session middleware reloads user row each request (FR-USR-07) |
| Category delete | block if any asset row (any deleted state) references it; generic message (AC-CAT-07) |

## 4. API outline (REST, JSON, all authenticated except login)
`POST /auth/login, /auth/logout` · `GET /me` · `GET/POST/PATCH /users`, `POST /users/:id/reset-password` · `GET/POST/PATCH/DELETE /categories` · `GET /assets?text&category&status&from&to&page` (page size 20) · `GET /assets/map?…same filters` (compact points, bounding-box and cluster endpoint *(spike)*) · `GET/POST/PATCH/DELETE /assets/:id` · `POST /assets/check-nearby` · `PUT/DELETE /assets/:id/image` · `GET /assets/:id/image` · `GET /dashboard`. Admin-only routes return 403 for Viewer; list and map share one filter implementation (AC-LST-14).

## 5. Security design (OWASP ASVS mapping, level 1 as baseline)
Authn/sessions: DEC-ENG-06 (ASVS V2/V3) · access control: deny by default, role check middleware per route (V4) · validation/encoding: schema validation on every input, parameterized SQL, output escaping in the SPA (V5) · files: DEC-ENG-07 (V12) · transport: HTTPS, HSTS (V9) · logging: audit_log + error log without passwords/tokens (V7) · config: secrets from environment, none in repo (V14). Basic security practices only — no certification (NFR-ENV-01).

## 6. i18n / RTL / dates
UI strings in two catalogs; `dir`/`lang` set on the document; CSS logical properties (as in the prototype); Western digits (D-02); category names rendered from `name_ar`/`name_en` by UI language (FR-CAT-02); user data never translated (NFR-I18N-02); language preference stored on the device.

## 7. FR/NFR → design element (summary)
| Requirement group | Element |
|---|---|
| FR-AUTH-01…04, NFR-SEC-01, NFR-SEC-03 | §3, DEC-ENG-06, sessions table |
| FR-USR-01…07 | users service, transactional rules |
| FR-CAT-01…04 | categories service, unique indexes, FK RESTRICT |
| FR-AST-01…10 | assets service, number sequence, validation module |
| FR-AST-08, NFR-SEC-04, NFR-SEC-06 | image service DEC-ENG-07 |
| FR-MAP-01…09, NFR-GEO-01 | MapLibre client; boundary + proximity in PostGIS; GPS via browser API with manual fallback |
| FR-DSH-01…04 | aggregate query on non-deleted assets |
| NFR-I18N-01…03, NFR-UX-01…03 | §6 and design system |
| NFR-PERF-01…04 | `03-test-and-delivery-plan.md` §1 |
| NFR-SEC-02, NFR-SEC-05, NFR-SEC-07 | §5 |
| NFR-DATA-01, NFR-DATA-02 | constraints; test-data plan |
| NFR-COST-01, NFR-ENV-01, NFR-BRW-01 | DEC-ENG-01…08 (free components), latest Chrome/Edge/Safari/Firefox |
