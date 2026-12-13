# Phase 2 — Product Design (SUBMITTED for visual review, G2 pending client)

Start condition met: G1 approved 2026-12-13 (DEC-36). Design approval (G2) is tracked but does not block Engineering Planning (DEC-31); no per-feature human approval (DEC-32).

## Expected outputs
- UX flows and information architecture for Admin and Viewer (from BA `06`).
- Wireframes/screens: login, asset list, asset form (with map picker and proximity warning), asset details, map (markers by status + legend, search/filter), dashboard, categories, users — in Arabic RTL (default) and English LTR, desktop and mobile.
- Status visual language (color + second cue), accessibility notes.
- Content: labels, messages, validation texts (AR/EN).
- Digit style decision (DEC-19) and date display DD/MM/YYYY.
- Design traceability: every screen mapped to FR IDs.

## Delivered (submitted 2026-12-13, awaiting visual review — not approved)
`screens.md` (S-01…S-13 traceability) · `ux-flows.md` · `design-system.md` · `design-decisions.md` (D-01…D-17) · `design-submission.ar.md` (client summary) · `prototype/` (open `index.html`; `node prototype/logic.test.js` runs 39 rule tests).
Checks: `node tools/check-docs.js` passes with design coverage enabled (`project/check-docs.config.json`).
