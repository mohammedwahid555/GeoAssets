# GeoAssets — AI Project Instructions

Project facts, phases, gates and language policy: **`project/PROJECT.md`** (read it first). Generic method: `docs/00-workflow/{WORKFLOW,PROJECT-TRACKING,AI-METHODOLOGY}.md`. Status: `docs/00-workflow/phase-status.md`.

## Current phase
Phase 4 — Implementation (G1 approved 2026-12-13, G3 approved 2026-12-14). Work per `docs/03-engineering-planning/06-task-breakdown.md`; live tracking in GitHub issues (Epic #1). Measure actuals per task (`docs/00-workflow/time-and-efficiency-log.md`), checkpoints after M0 and M1. Engineering changes are documented with reason and impact; business-scope or approved-decision changes go back to the client; no Quality Gate is bypassed.

## Hard rules
1. Respect the transition rules in `project/PROJECT.md` (BA approval mandatory before Design; Engineering Planning may start from submitted Design; Engineering Planning & Technical Specification approval mandatory before Implementation).
2. Keep the **three states** separate: document review ≠ business-decision completeness ≠ human approval. Never self-approve; client answers approve only specific decisions.
3. No technology/architecture decisions before Engineering Planning; no paid services without client approval; no implementation code before G3.
4. No invented requirements: unsourced items become Open Items with a proposed default.
5. Every requirement traces to its source, a feature, and acceptance scenarios; run `node tools/check-docs.js` before any commit that touches `docs/01-business-analysis` (must pass).
6. Single Source of Truth (DEC-35): one reference source per document; translate only for review/approval; language per output type and audience (see `project/PROJECT.md`).
7. "Done" needs evidence. Never commit secrets. Push only for outputs the project brief asks to record in the repository; ask before anything else outward-facing.
8. Log time per round (`tools/worklog.js`; tokens from `/cost` by the owner).

## Skills (`.claude/skills/`, generic)
`requirements-engineering` · `delivery-tracking` · `phase-gate` · `solution-study`.
