---
name: phase-gate-check
description: Verify exit criteria of the current GeoAssets phase (BA, Product Design, Engineering Planning, Implementation, QA, Release) before asking the client for approval, and ensure no work from a later phase has started. Use at the end of any phase or before a push.
---

# Phase Gate Check

Lifecycle: BA (G1) → Product Design (G2) → Engineering Planning & Technical Specification (G3) → Implementation (G4) → QA (G5) → Release & Deployment (G6). See `docs/00-workflow/WORKFLOW.md`.

## G1 — Business Analysis
- [ ] Docs 01–11 exist in `.ar.md` and `.en.md` with identical IDs.
- [ ] Traceability complete, zero orphans; every client answer recorded as DEC-NN.
- [ ] Open items have owner (Client / Engineering / Product Design) and a proposed default; resolved ones point to their DEC.
- [ ] Future enhancements separated from scope; no tech decisions; no application code.
- [ ] Approval package has a sign-off checklist; `phase-status.md` says pending until explicit approval.

## G2 — Product Design
- [ ] Every FR maps to at least one screen/flow; every screen maps to FR IDs.
- [ ] AR (RTL, default) and EN (LTR) versions; desktop and mobile layouts.
- [ ] Status visual language not color-only; digit style decided; dates DD/MM/YYYY.
- [ ] No stack/provider decisions.

## G3 — Engineering Planning & Technical Specification
- [ ] Comparison tables with criteria, scoring, recommendation, rejected alternatives for each major choice (cited facts).
- [ ] Costs/licensing stated; zero paid services without approval.
- [ ] Architecture, data model, API, security (RBAC, lockout/password policy justified), boundary check, performance plan with documented test environment, scalability study.
- [ ] Every FR/NFR mapped to a design element; test strategy defined.

## G4–G6 (outline)
Implementation: milestone scope met, tests pass, no scope creep. QA: results traced to acceptance criteria, performance report with environment. Release: deployment guide, release notes, user guide.

## Rules
Never mark a gate approved yourself. Client answers ≠ phase approval. If any box fails, list failures and stop.
