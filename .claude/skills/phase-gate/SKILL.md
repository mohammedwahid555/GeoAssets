---
name: phase-gate
description: Check phase exit criteria and transition rules before asking for approval or starting the next phase of a phase-gated project, and record the three distinct states (document review, business-decision completeness, human approval). Use at the end of any phase, before starting a phase, or before a push.
---

# Phase Gate (generic)

Phases, gates, hard/soft transition rules and per-phase exit criteria are defined in `project/PROJECT.md` and `docs/00-workflow/WORKFLOW.md`. Read them; never assume.

## Procedure
1. Identify the current phase and the requested action (start phase X / submit gate / push).
2. **Start check:** verify the start conditions of the target phase exactly as configured (hard gate = explicit human approval recorded; soft gate = deliverable submitted, approval tracked separately). If not satisfied → stop and say which condition fails.
3. **Exit check:** evaluate every exit criterion with evidence (run `node tools/check-docs.js`; list failures with file and ID).
4. **Report three separate states**, never merged:
   - Document review: PASS / FAIL (automated + review findings)
   - Business decisions: complete / open items listed with owner
   - Human approval: not requested / pending / approved (by whom, when)
5. Only a human records approval in `docs/00-workflow/phase-status.md`. Client answers approve specific decisions only. Never mark a gate approved yourself; never skip a hard gate.

## Engineering Planning readiness (added after the G3 review round)
Before reporting "document review: pass" for Engineering Planning, confirm — with evidence, not impression — that: every requirement maps to a design element; every feature has tasks; every acceptance scenario has exactly one owner task; every task has a complete technical-spec block and a valid three-point estimate (a size cap applies only if the project configured one); dependencies resolve, are acyclic and distinguish code from completion needs; Release follows all QA, bug-fix and retest; the generated test matrix is fresh; recommended choices cite checked sources and unverified items are labelled. Run `node tools/check-docs.js` and `node tools/plan-calc.js`. A passing check proves structure, not engineering soundness: still record what was not verified.
