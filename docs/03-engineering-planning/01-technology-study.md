# 01 — Technology Study (DEC-ENG-01…13), v2

Status: **DRAFT v2 for G3 — recommendations only; nothing adopted until the client approves G3.** Source language: English (DEC-35). Method: skill `solution-study`. Scores (1–5) are reasoned judgements against weighted criteria, **not measurements**. Facts quoted from sources were checked on 2026-12-13 and are linked; anything else is marked as reasoning or *to verify in M0*.

## 0. Client answers received (round 5) and how they are applied
| OI | Client answer | Effect |
|---|---|---|
| OI-ENG-01 | Deliverable runs locally or on an available VM; no paid hosting without prior approval | DEC-ENG-08 |
| OI-ENG-02 | Study self-hosted vector tiles: licence, data size, resources, Arabic label quality, operability, maintenance; nothing paid without approval | DEC-ENG-02, task T-03-7 |
| OI-ENG-03 | Do not assume an official boundary file; study available sources and choose by accuracy, coverage, licence; KSA scope unchanged; **no new tolerance margin** | DEC-ENG-03 (evidence in `evals/boundary-source/`) |
| OI-ENG-04 | No imposed technology; complete the comparison with the company stack (.NET, Oracle, Esri); keep current choices only if the study confirms them | DEC-ENG-05 (choice changed, see there) |
| OI-ENG-05 | Optimistic concurrency approved: second save rejected, clear message, keep user input, show latest data, retry; check-and-write atomic | DEC-ENG-09, `02` §5.2 |
| OI-ENG-06 | Server sessions and password hashing acceptable as a start; complete the security justification, lock-out and abuse handling, secure first Admin | DEC-ENG-06 |
| OI-ENG-07 | Measure in a documented environment with the approved data; 50 is an account count, not a mandated concurrency; 100,000 assets is a future-scale **study**, not an acceptance criterion | `03` §1 |

Weighted criteria (v2): cost/licence 20 · team alignment, reuse and maintainability 20 · fit to scale/performance 15 · simplicity 15 · security 15 · integration with the company GIS (Esri) 10 · Arabic/RTL 5.

## DEC-ENG-01 Map rendering library
MapLibre GL JS: 3-Clause BSD, free ([licence](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt)); vector tiles, clustering, handles 10k points (client-side clustering was not yet measured; planned in T-04-2). Leaflet: simpler, raster-first. Esri ArcGIS Maps SDK for JavaScript: Esri's documentation says no extra purchase is needed with an API key, but production custom web apps must be licensed through ArcGIS Enterprise, ArcGIS Online or ArcGIS Location Platform (pay-as-you-go beyond a free tier) ([Esri licensing](https://developers.arcgis.com/javascript/latest/licensing/)) — **a paid-service decision for the client**, not adopted. **Recommend MapLibre behind a map adapter** (`02` §2.2) so an Esri map can be integrated later if the client approves it.

## DEC-ENG-02 Basemap tiles (OI-ENG-02)
OSM public tile servers are for light, donation-funded use; production use should be on your own tile server or a third-party provider ([policy](https://operations.osmfoundation.org/policies/tiles/)). Options: (a) self-hosted static vector tiles from OSM data (ODbL, attribution; static file hosting); (b) commercial provider/free tier (needs approval); (c) Esri basemaps (licensed, above). **Recommend (a)**, subject to the evaluation in task T-03-7 against the client's criteria: licence and attribution text, tile file size, resources to produce and serve, Arabic label quality (visual evidence in Riyadh and Jeddah), operability and maintenance (rebuild procedure and its cost). **Not yet verified**: Arabic label quality and file size are unmeasured; if T-03-7 fails the criteria the task stops and raises an open item (no paid provider without approval).

## DEC-ENG-03 KSA boundary source (OI-ENG-03)
Evidence: `evals/boundary-source/compare.js` and `result.txt` (inputs downloaded 2026-12-13). Three sources were loaded and tested on 20 places that must be inside (coastal and border towns: Jeddah corniche, Dammam, Jubail, Yanbu, Jazan, Duba, Haql, Al Wajh, Arar, Rafha, Najran, Sharurah, Khafji …) and 12 that must be outside (Manama, Kuwait City, Aqaba, Eilat, Dubai, Doha, Sanaa, mid-sea points …).
| Source | Licence (checked) | Vertices | Known-place check | Notes |
|---|---|---|---|---|
| Natural Earth 10 m admin-0 | Public domain ([terms](https://www.naturalearthdata.com/about/terms-of-use/)) | 2,368 | **2 of 20 inside places rejected (Jubail, Al Wajh)** | Generalized coastline; would reject valid coastal assets → fails the "no new tolerance" condition |
| geoBoundaries gbOpen SAU ADM0 | ODbL 1.0 per its metadata (source: OpenStreetMap via Wambacher, year 2017, build Nov 2026) ([API](https://www.geoboundaries.org/api/current/gbOpen/SAU/ADM0/)) | 78,508 (62 polygons incl. islands) | **32 of 32 correct** | Share-alike/attribution obligations to be confirmed by the client |
| OSM relation 307584 (Nominatim lookup) | ODbL | 1,810 | 32 of 32 correct on these points, but area ≈ 1.65 M km² vs ≈ 1.55 M km² for the others | Differs by ≈ 120,000 km² from geoBoundaries on a coarse 0.25° grid (≈ 28 km cells, so only an order of magnitude); includes areas the other sources do not — not usable without review of what it includes |
Natural Earth vs geoBoundaries: ≈ 16,000 km² differ on the same coarse grid. The grid is coarse (a 28 km cell cannot show metre-scale error), so this shows relative disagreement, **not absolute accuracy**. No official reference was available, so absolute accuracy is **unverified**; the point-in-place test is a sanity check, not proof.
**Recommend geoBoundaries gbOpen SAU ADM0** (best accuracy on the test set, island coverage, per-file licence record), loaded as data with recorded source/licence/version/checksum, `ST_Covers` and **no buffer**. Risks to put to the client: (1) ODbL attribution/share-alike scope (internal validation use with attribution is the expected case; legal confirmation is the client's), (2) the dataset is dated 2017 and reflects OpenStreetMap's delineation, (3) it covers land and islands, **not territorial waters** — assets on water (piers, platforms) would be rejected; confirm scope (OI-ENG-09), (4) re-verify against any official source the client later provides.

## DEC-ENG-04 Database and the 10 m proximity query
PostgreSQL + PostGIS: `ST_DWithin` on `geography` uses metres with a spatial index ([PostGIS docs](http://postgis.net/workshops/postgis-intro/geography.html)); free and open source. Oracle Spatial: included in all editions since the December 2019 licensing change ([Oracle](https://blogs.oracle.com/database/spatial-now-included-with-all-editions-of-oracle-database)), but the database licence/infrastructure itself is a cost and Standard-Edition details should be confirmed in Oracle's licensing manual; Oracle XE limits were **not verified** here. SQL Server geography: viable inside a Microsoft estate; not evaluated further. **Recommend PostgreSQL + PostGIS** for demo/test (free, matches NFR-COST-01); keep data access behind Infrastructure so Oracle Spatial remains possible for a later company deployment (effort is reasoned, not measured: spatial SQL and migrations are the parts that change). Exact threshold handling: `02` §5.4 (no rounding of the approved 10 m).

## DEC-ENG-05 Application stack (OI-ENG-04) — **choice changed**
Options scored (judgement): A TypeScript API (Fastify) + React + PostGIS = **3.75**; B ASP.NET Core API + React + PostGIS = **4.60**; C ASP.NET Core + React + Oracle Spatial = **3.95**; D ASP.NET Core + PostGIS + Esri map SDK/basemaps = **3.85**.
Why the previous recommendation (A) does not survive the new information: its main advantage was writing validation once for server and browser; but the server is the authority regardless, the browser needs only advisory validation, and the pure rules are already specified by acceptance scenarios and tested vectors. The client's company uses .NET, so B scores higher on team alignment, reuse, maintenance and security (built-in policy-based authorization, data protection, mature hosting). B keeps PostGIS (free); Npgsql supports PostGIS through NetTopologySuite including geography ([Npgsql docs](https://www.npgsql.org/doc/types/nts.html); licence shown as the PostgreSQL licence, NetTopologySuite's own licence to be verified in M0). C and D add paid licensing or Oracle/Esri infrastructure for little demo-stage gain; both stay open through the adapter and Infrastructure seams.
**Recommend B**: ASP.NET Core (current LTS) + React/TypeScript (Vite) SPA + PostgreSQL/PostGIS + MapLibre. **Conditional on the client confirming** that .NET skills are available for maintenance (the study cannot see the real team). Impact: no rework — implementation has not started, the prototype is stack-neutral. Dependencies to licence-check in M0: argon2id library, image library (SkiaSharp expected MIT — **to verify**; avoid libraries with paid licence tiers).

## DEC-ENG-06 Authentication, sessions, lock-out, first Admin (OI-ENG-06)
Detailed in `02` §5.9. Justification:
- **Server-side sessions** rather than stateless tokens: revocation and "effective on the next request" (FR-USR-07) are simple and exact.
- **Password rules** follow [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html): for single-factor passwords a minimum of 15 characters (8 only when used with MFA), no composition rules, no forced rotation, check against a blocklist. This changes my earlier proposal of 10 characters to **15**; an Admin-assigned password policy this strict is a usability decision for the client (OI-ENG-06 updated). The prototype password `Pass@123` is demo-only.
- **Rate limiting/lock-out:** NIST caps consecutive failures at 100 per account and suggests increasing waits; we are stricter (5 failures → 15-minute lock) but key the lock on **(username, IP)** so an attacker cannot lock out an Admin from every location (denial-of-service on the Admin account); a per-IP throttle covers spraying. Generic error text and equal timing for unknown users prevent user enumeration.
- **Hashing:** argon2id with a versioned parameter string so cost can be raised; PBKDF2-HMAC-SHA256 is the built-in fallback if a dependency is rejected in M0.
- **First Admin:** operator command, password never in repo/logs/compose; refuses when an Admin exists; rotation through normal Admin password reset (FR-USR-04: no forced change).

## DEC-ENG-07 Images and storage consistency
`02` §5.3: files outside the web root with random ids, authenticated serving, real-content validation, re-encoding, and a commit protocol (new file first, DB transaction, old file after commit) with a reconciler, so a failed upload or replacement never leaves the DB pointing at a missing file or loses the previous image. Object storage (S3-compatible) is a later option behind the same FileStore port.

## DEC-ENG-08 Hosting for demo/test (OI-ENG-01)
Docker Compose (API, SPA behind a reverse proxy, PostgreSQL/PostGIS, static tile file) runnable locally or on any available Linux/Windows VM. No paid hosting. Free certificates for HTTPS on a VM; local runs use a development certificate.

## DEC-ENG-09 Concurrent editing (OI-ENG-05, approved)
Version column + single-statement conditional update (`WHERE id AND version`), 409 with the latest representation, UI keeps input and offers re-apply and retry. `02` §5.2 also covers atomic last-Admin protection (advisory lock) and category delete races (FK RESTRICT).

## DEC-ENG-10 Search normalization vs category uniqueness
Two different functions (`02` §5.1). Reusing the search normalization for category uniqueness (as the *prototype* did, only for demonstration) would merge distinct Arabic words (مدرسة/مدرسه). Uniqueness uses NFC + trim + collapse (+ case-fold for English) enforced by unique indexes. The stricter alternative is OI-ENG-08.

## DEC-ENG-11 Shared filter state
URL query string as the single source, one parser/validator module in the client and one filter+builder on the server (`02` §5.6) — chosen over duplicated component state because it survives reload and list↔map navigation and guarantees identical result sets (AC-LST-14).

## DEC-ENG-12 Logging scope
Technical/security log only (`02` §5.7); business audit history is not built (BR-12) and the log stores no field values.

## DEC-ENG-13 Scalability posture
Initial design: server pagination, indexed queries, client clustering of one compressed payload. The 100,000-asset run (T-04-3) is a study; its findings (e.g. bounding-box API, server clustering, trigram indexes) become proposals, not scope.

## Rejected / deferred
Offline-first, import/export, SSO, microservices, dedicated search engine, any paid provider (maps, hosting, Esri services) without approval.
