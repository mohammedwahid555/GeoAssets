# Project Profile — GeoAssets (project layer; the only place with project-specific facts)

| Item | Value |
|---|---|
| Name | GeoAssets — geographic asset management web app (Saudi Arabia) |
| Client approval model | Explicit human approval per gate; client answers approve only the specific decisions (`DEC-NN`) |
| Languages | Arabic (default, RTL) and English (LTR) |
| Documentation language policy | **Single Source of Truth** (DEC-35): one reference source per document, language chosen by output type and audience; translation produced only when needed for review/approval. BA baseline (G1) keeps its AR/EN pairs as a frozen snapshot — English is the source for future edits; Arabic is regenerated on demand. Design: English source docs + bilingual UI strings; client-facing summaries in Arabic. |
| ID areas | AUTH, USR, AST, CAT, MAP, DSH (FR) · I18N, UX, PERF, SEC, DATA, GEO, COST, ENV, BRW (NFR) |
| Constraints | No paid services without prior client approval · no technology decided before Engineering Planning · demo/test environment only |
| Docs | `docs/01-business-analysis`, `docs/02-product-design`, `docs/03-engineering-planning` · status in `docs/00-workflow/phase-status.md` |

## Phases and gates
| # | Phase | Starts when | Gate | Gate type |
|---|---|---|---|---|
| 1 | Business Analysis | project start | G1 | **Hard** — **APPROVED 2026-12-13** (DEC-36) |
| 2 | Product Design | G1 approved ✔ | G2 | **Soft** — design approval tracked; Engineering Planning may start once the design is submitted and runs in parallel with the visual review |
| 3 | Engineering Planning & Technical Specification | G1 approved and Product Design submitted | G3 | **Hard** — human approval required before Implementation |
| 4 | Implementation | G3 approved (explicit approval of Engineering Planning & Technical Specification). No separate per-feature human approval (DEC-32): the agreed design is preserved and substantial deviations are presented for review | G4 per milestone | Hard per milestone |
| 5 | QA | Implementation milestone delivered | G5 | Hard |
| 6 | Release & Deployment | G5 approved | G6 | Hard |

## Three distinct states (never merge them)
1. **Document review** — automated checks + review findings (PASS/FAIL).
2. **Business-decision completeness** — no open item that needs the client.
3. **Human approval** — explicit, recorded in `phase-status.md` by a human.

## Project rules
Features, tracking and change control: `docs/00-workflow/PROJECT-TRACKING.md`. Checks: `node tools/check-docs.js`. Time log: `tools/worklog.js`.
