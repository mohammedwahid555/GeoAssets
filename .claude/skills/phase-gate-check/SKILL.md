---
name: phase-gate-check
description: Verify exit criteria of the current GeoAssets phase before asking the client for approval, and ensure no work from a later phase has started. Use at the end of any phase or before a push.
---

# Phase Gate Check

## Gate G1 — Business Analysis exit criteria
- [ ] Docs 01–11 exist in both `.ar.md` and `.en.md`.
- [ ] Traceability matrix complete, zero orphans.
- [ ] All client Q&A answers recorded as DEC-NN.
- [ ] Open items listed with owner (Client / Engineering) and proposed default.
- [ ] Future enhancements separated from scope.
- [ ] No technology decisions, no application code in repo.
- [ ] Approval package has a sign-off checklist; `phase-status.md` says "pending" until the client approves explicitly.

## Gate G2 — Engineering Planning exit criteria
- [ ] Comparison table with criteria, scoring, recommendation and rejected alternatives for each major choice.
- [ ] Costs/licensing stated; zero paid services without approval.
- [ ] Architecture, data model, security, i18n, performance approach documented.
- [ ] Every FR/NFR mapped to a design element; test strategy defined.

## Rules
Never mark a gate approved yourself. If any box fails, list the failures and stop.
