# Project Profile — GeoAssets (project layer; the only place with project-specific facts)

| Item | Value |
|---|---|
| Name | GeoAssets — geographic asset management web app (Saudi Arabia) |
| Client approval model | Explicit human approval per gate; client answers approve only the specific decisions (`DEC-NN`) |
| Languages | Arabic (default, RTL) and English (LTR) |
| Documentation language policy | Dual AR/EN for the sign-off set (`01`–`05`, `08`, `11`); single-source for `12`, `13`, tracking & tooling; final policy pending OI-22 |
| ID areas | AUTH, USR, AST, CAT, MAP, DSH (FR) · I18N, UX, PERF, SEC, DATA, GEO, COST, ENV, BRW (NFR) |
| Constraints | No paid services without prior client approval · no technology decided before Engineering Planning · demo/test environment only |
| Docs | `docs/01-business-analysis`, `docs/02-product-design`, `docs/03-engineering-planning` · status in `docs/00-workflow/phase-status.md` |

## Phases and gates
| # | Phase | Starts when | Gate | Gate type |
|---|---|---|---|---|
| 1 | Business Analysis | project start | G1 | **Hard** — human approval required before Product Design |
| 2 | Product Design | G1 approved | G2 | **Soft** — design approval is tracked, but Engineering Planning may start once the design is submitted |
| 3 | Engineering Planning & Technical Specification | G1 approved and Product Design submitted | G3 | **Hard** — human approval required before Implementation |
| 4 | Implementation | G3 approved (and, per feature, its design approved or accepted with changes — OI-19) | G4 per milestone | Hard per milestone |
| 5 | QA | Implementation milestone delivered | G5 | Hard |
| 6 | Release & Deployment | G5 approved | G6 | Hard |

## Three distinct states (never merge them)
1. **Document review** — automated checks + review findings (PASS/FAIL).
2. **Business-decision completeness** — no open item that needs the client.
3. **Human approval** — explicit, recorded in `phase-status.md` by a human.

## Project rules
Features, tracking and change control: `docs/00-workflow/PROJECT-TRACKING.md`. Checks: `node tools/check-docs.js`. Time log: `tools/worklog.js`.
