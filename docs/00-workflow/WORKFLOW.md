# AI-Assisted Delivery Workflow / دورة العمل

> Proposed by the AI assistant; adjustable by the client. / مقترحة وقابلة للتعديل.

## Phases and gates
| # | Phase | Main outputs | Gate (who approves) |
|---|---|---|---|
| 1 | **Business Analysis** | Scope, roles, FR/BR/NFR, flows, glossary, open items, future enhancements, completeness review, approval package | G1 — client approves final specs |
| 2 | **Engineering Planning & Solution Design** | Tech comparison + recommendation (maps, DB, stack, hosting, image storage), architecture, data model, API outline, security design, test strategy, delivery plan | G2 — client approves architecture & plan |
| 3 | **Implementation** | Code, seed data, automated tests, docs | G3 — client accepts per milestone |
| 4 | **QA & Release** | Test report vs acceptance criteria, deployment notes, user guide | G4 — client final acceptance |

Rule: a phase starts only after the previous gate is **explicitly approved** and recorded in `phase-status.md`. Client clarifications ≠ approval.

## Per-phase loop (AI-assisted)
1. **Ingest** client input → log in decisions (`DEC-NN`) and open items (`OI-NN`).
2. **Draft** using the matching skill (`ba-spec-writer`, `engineering-planning-study`).
3. **Self-review** using `ba-requirements-review` (completeness, ambiguity, traceability, AR/EN parity).
4. **Gate check** using `phase-gate-check` → produces a checklist result.
5. **Submit** approval package → client reviews → feedback loops back to step 1.
6. **Record** approval in `phase-status.md`, tag the repo (`phase-1-approved`, ...).

## Roles
- **Client**: answers questions, approves gates.
- **AI assistant**: drafts, reviews, proposes defaults, never self-approves, never skips a gate.
- **Human owner (repo owner)**: final control on commits/pushes.

## Change control
After a gate is approved, changes to approved docs go through a change entry in `phase-status.md` (what, why, impact, approval).

## Repo conventions
- Docs under `docs/<phase>/`; AI assets under `.claude/`; templates under `templates/`.
- One commit per logical step; commit messages: `docs(ba): ...`, `chore(ai): ...`.
- Branch `main` for now; PRs when implementation begins.
