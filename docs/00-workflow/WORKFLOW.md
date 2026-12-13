# AI-Assisted Delivery Workflow / دورة العمل

Defined by the client: **BA → Design → Engineering Planning → Implementation → QA → Release & Deployment**, with client approval at every phase. / الدورة المعتمدة من العميل، باعتماد العميل عند كل مرحلة.

## Phases and gates
| # | Phase | Main outputs | Gate (client approves) |
|---|---|---|---|
| 1 | **Business Analysis (BA)** | Scope, roles, FR/BR/NFR, flows, glossary, decisions, open items, future enhancements, completeness review, approval package | G1 |
| 2 | **Product Design** | UX flows, information architecture, wireframes/screens (AR-RTL + EN-LTR, desktop + mobile), map UX, status visual language, content/messages, digit-style decision (DEC-19) | G2 |
| 3 | **Engineering Planning & Technical Specification** | Technology comparison + recommendation (maps/geo, boundary check, DB, stack, auth & lockout policy, image storage, hosting), architecture, data model, API outline, security design, performance test plan & scalability study, test strategy, delivery plan | G3 |
| 4 | **Implementation** | Code, seed/test data, automated tests, technical docs | G4 (per milestone) |
| 5 | **QA** | Test plan/results vs acceptance criteria, performance test report (documented environment), defect log | G5 |
| 6 | **Release & Deployment** | Release notes, deployment guide, user guide, demo/test environment handover | G6 |

**Rules**
- A phase starts only after the previous gate is **explicitly approved** and recorded in `phase-status.md`.
- Client answers to questions approve **only the specific decisions** (recorded as `DEC-NN`); they are **not** phase approval.
- No Product Design before G1 · no Engineering Planning before G2 · no Implementation before G3.

## Per-phase loop (AI-assisted)
1. **Ingest** client input → decisions (`DEC-NN`) and open items (`OI-NN`).
2. **Draft** using the matching skill.
3. **Self-review** with `ba-requirements-review` (or the phase's review checklist): completeness, ambiguity, traceability, AR/EN parity.
4. **Gate check** with `phase-gate-check`.
5. **Submit** the approval package → client review → feedback returns to step 1.
6. **Record** approval in `phase-status.md` and tag the repo (`phase-1-approved`, …).

## Roles
Client: answers and approves gates. AI assistant: drafts, reviews, proposes defaults with justification; never self-approves or skips a gate. Repo owner: controls commits/pushes.

## Change control
After a gate is approved, changes to approved documents are logged in `phase-status.md` (what, why, impact, approval).

## Repo conventions
Docs under `docs/<NN-phase>/` (`01-business-analysis`, `02-product-design`, `03-engineering-planning`); AI assets under `.claude/`; templates in `templates/`. Commits: `docs(ba): …`, `docs(design): …`, `chore(ai): …`.
