# Delivery Workflow / دورة العمل

Client-defined: **BA → Product Design → Engineering Planning & Technical Specification → Implementation → QA → Release & Deployment**. Gate configuration (hard/soft) lives in `project/PROJECT.md`; tracking rules in `PROJECT-TRACKING.md`; AI method in `AI-METHODOLOGY.md`.

## Transition rules (corrected, DEC-31)
| From → To | Rule |
|---|---|
| BA → Product Design | **Mandatory** human approval of BA (G1). |
| Product Design → Engineering Planning | **Not blocked by design approval**: Engineering Planning may start once the design is submitted and runs in parallel with the visual review. The agreed design is preserved; substantial deviations are presented for review (DEC-32) — no separate per-feature human approval. |
| Engineering Planning → Implementation | **Mandatory** human approval of Engineering Planning & Technical Specification (G3). |
| Implementation → QA → Release | Gates G4 (per milestone), G5, G6 — each needs explicit approval. |

## Phases
| # | Phase | Main outputs |
|---|---|---|
| 1 | Business Analysis | Scope, roles, FR/BR/NFR, decisions, open items, feature inventory, acceptance criteria, completeness review, approval package |
| 2 | Product Design | UX flows, screens (AR-RTL/EN-LTR, desktop/mobile), map UX, status visual language, content, digit style; traceable to features/AC |
| 3 | Engineering Planning & Technical Specification | Technology comparison + recommendation, architecture, data model, API, security (incl. password/lockout policy, KSA boundary check), performance plan + documented test environment, scalability study, test strategy, tasks, delivery plan |
| 4 | Implementation | Code, test data (10,000 assets), automated tests |
| 5 | QA | Test results vs acceptance criteria, performance report, defects |
| 6 | Release & Deployment | Release notes, deployment & user guides, environment handover |

## The three distinct states of every phase
1. **Document review** — automated checks (`tools/check-docs.js`) + review findings.
2. **Business-decision completeness** — no open item awaiting the client.
3. **Human approval** — explicit, recorded in `phase-status.md` by a human.
A PASS in (1) or completeness in (2) never implies (3). Client answers to questions approve only those decisions (`DEC-NN`).

## Per-phase loop
Ingest client input → draft (skills) → automated checks → review → submit approval package → feedback loop → human approval recorded → baseline tag (`phase-N-approved`).

## Roles
Client approves gates, changes of business scope and feature acceptance. Owner controls merges/pushes and closes gate issues. AI drafts, reviews, analyses impact, measures; never self-approves.

## Change control
After approval, any change = Change Request with impact analysis (`PROJECT-TRACKING.md` §6), logged in `phase-status.md`.
