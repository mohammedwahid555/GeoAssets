# GeoAssets — AI Project Instructions

Web app for managing geographic field assets (Saudi Arabia). Admin + Viewer roles, interactive map, dashboard, AR/EN.

## Current phase
**Phase 1 — Business Analysis (pending client approval).** See `docs/00-workflow/WORKFLOW.md`.

## Hard rules
1. **No implementation code before the Engineering Planning & Solution Design phase is approved.** Do not scaffold apps, pick a stack as a decision, or write application code while the current phase is not "Implementation".
2. **Phase gates are client decisions.** Client answers/clarifications are NOT approval. Only an explicit approval recorded in `docs/00-workflow/phase-status.md` opens the next phase.
3. **Technology and architecture are not decided in BA.** They are chosen in Engineering Planning via a documented comparison + recommendation (maps provider, DB, stack, hosting, image storage), then approved.
4. **No paid services** (maps, hosting, APIs) without prior explicit client approval.
5. **Do not invent requirements.** Anything not in the client brief or Q&A must be an *Open Item* (`08-assumptions-risks-open-items`) with a proposed default, not a silent requirement.
6. **Bilingual docs:** every BA document exists as `*.ar.md` and `*.en.md` with identical IDs and content. Technical terms stay in English inside Arabic text.
7. **Traceability:** every requirement ID (FR-/BR-/NFR-) cites its source (Brief or Q&A#). No orphans.
8. **Scope discipline:** items listed in `09-future-enhancements` are out of scope; do not design them in.
9. Separate **business history** (e.g. status history — future) from **technical/security logs** (in scope as NFR).
10. Never commit secrets. Push to `main` only after user confirmation.

## ID conventions
`FR-<AREA>-NN` functional · `BR-NN` business rule · `NFR-<AREA>-NN` non-functional · `OI-NN` open item · `DEC-NN` decision · `FE-NN` future enhancement. Areas: AUTH, USR, AST, CAT, MAP, DSH.

## Skills (`.claude/skills/`)
- `ba-spec-writer` — write/update bilingual requirements.
- `ba-requirements-review` — completeness/ambiguity/traceability review.
- `phase-gate-check` — verify exit criteria before requesting approval.
- `engineering-planning-study` — technology comparison template (next phase).

## Working agreement
Before editing docs: read the relevant skill. After editing: run `phase-gate-check`. Keep AR/EN in sync in the same commit.
