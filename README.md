# GeoAssets — نظام إدارة الأصول الجغرافية / Geographic Asset Management

Bilingual (AR/EN) web app to inventory field assets (street lights, trees, signage…), pin them on a map, track their condition, and view a simple dashboard. Target: Saudi Arabia; initial volume 50 users / 10,000 assets.

نظام ويب ثنائي اللغة لحصر الأصول الميدانية وتسجيل مواقعها على الخريطة ومتابعة حالتها مع لوحة مؤشرات بسيطة.

## Project status / حالة المشروع
| Phase | Status |
|---|---|
| 1. Business Analysis | **Approved by the client (G1) — 2026-12-13** |
| 2. Product Design | In progress |
| 3. Engineering Planning & Technical Specification | Not started |
| 4. Implementation | Not started |
| 5. QA | Not started |
| 6. Release & Deployment | Not started |

> No application code and no technology decisions yet, by design. / لا كود ولا قرارات تقنية حتى اعتماد المراحل السابقة.

## Index / الفهرس
- Workflow & gates: [docs/00-workflow/WORKFLOW.md](docs/00-workflow/WORKFLOW.md) · [phase-status](docs/00-workflow/phase-status.md)
- Business Analysis (`.en.md` / `.ar.md`): [docs/01-business-analysis/](docs/01-business-analysis/)
  - 01 Overview · 02 Roles · 03 Functional reqs · 04 Business rules · 05 NFR · 06 Stories & flows · 07 Data glossary · 08 Decisions/Risks/Open items · 09 Future enhancements · 10 Completeness review · **11 Approval package**
- Method: [WORKFLOW](docs/00-workflow/WORKFLOW.md) · [PROJECT-TRACKING](docs/00-workflow/PROJECT-TRACKING.md) · [AI-METHODOLOGY](docs/00-workflow/AI-METHODOLOGY.md) · [time & efficiency log](docs/00-workflow/time-and-efficiency-log.md)
- Features & acceptance: [12-feature-inventory](docs/01-business-analysis/12-feature-inventory.md) · [13-acceptance-criteria](docs/01-business-analysis/13-acceptance-criteria.md)
- Checks: `node tools/check-docs.js` (+ `--selftest`)
- Product Design placeholder: [docs/02-product-design/](docs/02-product-design/README.md)
- Engineering Planning placeholder: [docs/03-engineering-planning/](docs/03-engineering-planning/README.md)
- AI assets: [CLAUDE.md](CLAUDE.md) · [project/PROJECT.md](project/PROJECT.md) · [.claude/skills/](.claude/skills/) · [templates/](templates/)

## Start here / ابدأ من هنا
Read **[11-ba-approval-package.ar.md](docs/01-business-analysis/11-ba-approval-package.ar.md)** (or `.en.md`).

## Build, test, run (Implementation) / البناء والاختبار
Prerequisites: .NET SDK 10 (pinned in `global.json`), Node 22, and for database tests a PostgreSQL 18 + PostGIS 3.7 (pinned image `postgis/postgis:18-3.7`).
```
dotnet build -warnaserror                      # backend (src/Api, Application, Domain, Infrastructure, Cli; tests/)
cd web && npm ci && npm run build && npm test  # frontend (React + TypeScript, Vite)
node tools/ci.js                               # the whole pipeline (same command locally and in GitHub Actions)
```
Database tests need `GEOASSETS_TEST_DB` (an admin connection string to a PostGIS server, e.g. `Host=localhost;Username=postgres;Password=...;Database=postgres`). Without it the pipeline reports **INCOMPLETE** (exit 3) — a database test that did not run is never counted as a pass. Operator commands: `dotnet run --project src/Cli -- migrate` and `-- load-boundary` (`ConnectionStrings__Default` required; see `.env.example`). Data attribution: `NOTICE-DATA.md`.
