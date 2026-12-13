# 01 — Technology Study (DEC-ENG-01…09)

Status: **DRAFT for client review — recommendations only, nothing adopted (G3 not approved).** Source language: English (DEC-35). Method: skill `solution-study`. Scores are 1–5 against weighted criteria from the approved NFRs; they are reasoned judgements, **not measurements** — items marked *(spike)* must be verified by a short experiment before G4.

Criteria and weights (from BA): cost/licence (NFR-COST-01) 25 · fit to scale and performance (NFR-PERF) 20 · simplicity/maintainability 20 · security (NFR-SEC) 15 · Arabic/RTL support (NFR-I18N) 10 · team/ecosystem 10.

Facts verified from official/primary sources on 2026-12-13 are cited; everything else is stated as reasoning.

## DEC-ENG-01 Map rendering library
| Option | Licence/cost | Notes | Score |
|---|---|---|---|
| **MapLibre GL JS** | 3-Clause BSD, free ([repo licence](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt)) | Vector tiles, clustering via GeoJSON source, RTL text plugin for Arabic labels *(spike)*, handles 10k points client-side | 4.5 |
| Leaflet + plugins | BSD, free | Simpler; 10k markers needs clustering plugin; raster tiles only by default | 3.8 |
| Google Maps / Mapbox GL (current licence) | Paid / key + billing | Needs explicit client approval (NFR-COST-01) | 2.5 |
**Recommend MapLibre GL JS.** Rejected: paid SDKs (cost), Leaflet (weaker at 10k+ points and vector Arabic labels).

## DEC-ENG-02 Basemap tiles
| Option | Cost/licence | Risk |
|---|---|---|
| OSM public tile server | Free, but the [official policy](https://operations.osmfoundation.org/policies/tiles/) limits it to light, donation-funded use, requires attribution and an identifying User-Agent, bans bulk/offline use, and allows blocking without notice; for production use, the policy points to own tile server or third-party | Acceptable only for developer testing |
| **Self-hosted static vector tiles (e.g. PMTiles extract of OSM for Saudi Arabia)** | Free software; data ODbL with attribution; hosting cost = static file storage | Needs a *(spike)*: Arabic label quality, file size, style |
| Commercial tile provider (free tier or paid) | Free tier limits or paid | **Requires client approval**; terms/limits must be reviewed |
**Recommend self-hosted static vector tiles** for demo/test; OSM public tiles for local development only; no commercial provider unless the client approves (OI-ENG-02).

## DEC-ENG-03 KSA boundary validation (FR-MAP-08, DEC-18)
| Option | Licence | Fit |
|---|---|---|
| **Natural Earth admin-0 (10 m)** | Public domain ([terms](https://www.naturalearthdata.com/about/terms-of-use/)); draws de-facto borders | Free; accuracy is generalized (coarse near borders) |
| geoBoundaries SAU ADM0 | Per-file licence; a 2025 issue reported share-alike (ODbL/CC BY-SA) terms on some Saudi layers ([issue](https://github.com/wmgeolab/geoBoundaries/issues/4237)) — check each file's metadata | Licence review needed |
| Client-supplied official boundary | Depends on source | Best fidelity |
**Recommend:** validate server-side with point-in-polygon in PostGIS against one boundary polygon (`ST_Covers`), using Natural Earth for demo and **asking the client whether an official boundary file exists** (OI-ENG-03). Define the tolerance explicitly: points within the generalization error of the border may be accepted/rejected inconsistently — documented as a known limit, not hidden. Client UI never decides; the server does.

## DEC-ENG-04 Database and 10 m proximity (FR-MAP-06, NFR-PERF-03)
| Option | Fit | Score |
|---|---|---|
| **PostgreSQL + PostGIS** | `ST_DWithin` on `geography` takes metres and uses a spatial index ([PostGIS docs](http://postgis.net/workshops/postgis-intro/geography.html)); point-in-polygon, soft delete and constraints are native; free/open source | 4.7 |
| PostgreSQL without PostGIS (haversine + bounding box) | Works at 10k–100k rows, more code, no real spatial index | 3.5 |
| SQLite/SpatiaLite or document DB | Weaker concurrency/constraint story for multi-user | 3.0 |
**Recommend PostgreSQL + PostGIS.** Consequence: hosting must allow the PostGIS extension (checked in DEC-ENG-08).

## DEC-ENG-05 Application stack
| Option | Pros | Cons | Score |
|---|---|---|---|
| **TypeScript end to end: Node.js (Fastify) API + React (Vite) SPA** | One language, shared validation (limits from FR-AST-10, BR-20 normalization written once, already prototyped in `prototype/logic.js`), huge ecosystem, free | Two deployables | 4.4 |
| Python (Django/DRF) + React | Django admin/ORM/GeoDjango mature | Two languages, validation duplicated | 4.0 |
| Server-rendered monolith (e.g. Django/Rails templates) | Fewest moving parts | Interactive map/picker still needs JS app; RTL/i18n via templates is fine | 3.8 |
**Recommend TypeScript (Fastify + React/Vite).** Justification is validation reuse and one language for a small team; the alternatives are viable (Django + GeoDjango is the credible runner-up) — the client may prefer a different team skill set (OI-ENG-04).

## DEC-ENG-06 Authentication, sessions and policy (NFR-SEC-01/03, DEC-15, DEC-16, DEC-24)
Proposed defaults (client approves, per DEC-15 these need justification):
- Password hashing **argon2id** (OWASP recommendation); no plaintext, no reversible storage.
- **Server-side sessions** in PostgreSQL with an HttpOnly, Secure, SameSite=Lax cookie. Chosen over stateless JWT because role change/deactivation must apply on the **next protected request** (FR-USR-07): the session middleware loads the user row each request.
- Password policy: minimum 10 characters, not equal to username; no composition rules or forced rotation (consistent with NIST SP 800-63B direction) *(proposed)*.
- Failed logins: 5 consecutive failures per username+IP → 15-minute delay, generic message (AC-AUTH-02), logged. Session: 30 min idle, 12 h absolute *(proposed)*.
- First Admin: created by an idempotent seed command run by the operator using an environment-provided one-time password (never committed); disabled once an Admin exists.
- CSRF: SameSite cookie + per-session token on state-changing requests.

## DEC-ENG-07 Images (FR-AST-08, NFR-SEC-04/06)
Store files **outside the web root** (local volume for demo; S3-compatible object storage is a later option) under random IDs; serve only through an authenticated endpoint (`GET /assets/:id/image`); validate by **magic bytes**, size ≤ 5 MB, and **re-encode** with an image library to strip metadata/polyglots; strip EXIF GPS by design. Soft-deleted asset images are retained but unreachable. No public URLs.

## DEC-ENG-08 Hosting for demo/test (NFR-ENV-01, NFR-COST-01)
Package as **Docker Compose** (API, static SPA behind a reverse proxy, PostgreSQL+PostGIS image, tile file). Runs on any Linux VM. Whether to use a cloud VM is a **cost decision for the client** (OI-ENG-01); options: client-provided VM, low-cost VPS, or a local/demo laptop. No paid host is selected by default. HTTPS via a free certificate authority.

## DEC-ENG-09 Concurrent editing (DEC-24, not a pre-approved business rule)
Optimistic concurrency: each asset/user has a `version` integer; update must send the version it loaded; mismatch → HTTP 409 and a UI message ("changed by someone else — reload"). Chosen over pessimistic locks (stale-lock risk) and silent last-write-wins (lost updates). Requires client confirmation as a behaviour (OI-ENG-05).

## Rejected / deferred
Offline-first, import/export, SSO (all out of scope, `09`); microservices (unjustified at this scale); dedicated search engine (PostgreSQL `unaccent`-style normalization plus a normalized column suffices at 10k — revisit in the scalability study).
