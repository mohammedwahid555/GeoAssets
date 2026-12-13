# GeoAssets — AI Project Instructions

Web app for managing geographic field assets (Saudi Arabia). Admin + Viewer roles, interactive map, dashboard, AR (default) / EN.

## Lifecycle (client-defined)
**BA → Product Design → Engineering Planning & Technical Specification → Implementation → QA → Release & Deployment**, with explicit client approval at each gate (G1–G6). Details: `docs/00-workflow/WORKFLOW.md`. Current status: `docs/00-workflow/phase-status.md`.

## Current phase
**Phase 1 — Business Analysis (round 2 submitted, pending client approval).**

## Hard rules
1. **Never start a phase before the previous gate is approved**: no Product Design before G1, no Engineering Planning before G2, no Implementation before G3 (Engineering Planning & Technical Specification).
2. **Client answers approve only the specific decisions** (recorded as `DEC-NN`). They are NOT phase approval. Only an explicit approval recorded in `phase-status.md` opens the next phase. Never self-approve.
3. **Technology and architecture are not decided in BA/Design.** They are chosen in Engineering Planning through a documented comparison + recommendation with justification (maps provider, boundary check, DB, stack, auth/lockout policy, image storage, hosting).
4. **No paid services** without prior explicit client approval.
5. **Do not invent requirements.** Anything not in the brief or client answers is an Open Item (`08-assumptions-risks-open-items`) with a proposed default.
6. **Bilingual docs:** every BA doc exists as `*.ar.md` and `*.en.md` with identical IDs and content; technical terms stay in English inside Arabic text.
7. **Traceability:** every FR-/BR-/NFR- cites its source (Brief, Q#, DEC-NN). No orphans.
8. **Scope discipline:** items in `09-future-enhancements` are out of scope.
9. Separate **business history** (status history — future) from **technical/security logs** (in scope).
10. Document the performance-test environment and conditions; targets: page load ≤ 3 s, search/filter ≤ 2 s; 50 accounts / 10,000 assets are a starting size, not a maximum, and not 50 concurrent users.
11. Never commit secrets. Push to `main` only after user confirmation.

## ID conventions
`FR-<AREA>-NN` · `BR-NN` · `NFR-<AREA>-NN` · `OI-NN` · `DEC-NN` · `FE-NN` · `DEC-ENG-NN`. Areas: AUTH, USR, AST, CAT, MAP, DSH.

## Skills (`.claude/skills/`)
`ba-spec-writer` · `ba-requirements-review` · `phase-gate-check` · `engineering-planning-study`.

## Working agreement
Read the relevant skill before editing docs; run `phase-gate-check` after; keep AR/EN in sync in the same commit.
