# Eval 2 — with vs without the skill, and reuse in a different project

**Date:** 2026-12-13 · all agents: Haiku, fresh context · token/time figures are the harness-reported usage of each sub-agent.

## A. With skill vs without skill (same document, same 6 seeded defects)
Input: copy of `04-business-rules.en.md` with: BR-03 threshold 15 m (≠ 10 m), BR-04 "admin override", BR-13 "permanent deletion of users", BR-18 limit 150 (≠ 100), BR-20 "searches notes" (≠ DEC-21), BR-23 "Google Maps" (technology/paid leakage).

| | With `requirements-engineering` skill | Without skill (generic BA prompt) |
|---|---|---|
| Seeded defects found | **6 / 6** | **5 / 6** (missed "BR-20 searches notes") |
| Verdict | DO NOT APPROVE (correct) | DO NOT APPROVE (correct) |
| Real findings on the live doc | 3 valid (BR-20 mixes mandatory/optional, "proposed" text inside a rule, BR-08 wording) | 2 valid (BR-20 mix, stale `(OI-21)` in BR-21) |
| Tokens (sub-agent) | 48,029 | 46,356 |
| Duration / tool calls | 24.8 s / 9 | 20.3 s / 3 |

**Reading:** the skill cost about +3.6% tokens and +22% time and found one more seeded defect. With one run per arm this is **not statistically meaningful** — it shows the skill does not hurt and may help; it does not prove a benefit. Together with eval 1 (7/7 with skill) the skill-arm recall is 13/13 over two runs. A fair estimate needs ≥ 5 runs per arm on different fixtures (planned for Engineering Planning docs). Real wording issues found by both arms were fixed (BR-20/BR-21, new FE-13).

## B. Reuse in a different project (LibraryLoans, 5-line brief)
Setup: kit copied (4 skills, `tools/check-docs.js`, `PROJECT-TRACKING.md`, `WORKFLOW.md`) + a new `project/PROJECT.md` + `project/check-docs.config.json`. A fresh agent that never saw GeoAssets wrote requirements, rules, feature inventory and acceptance scenarios following the skills.

| Result | Value |
|---|---|
| Output | 9 FR, 6 BR, 8 features, 18 AC; every FR/BR mapped to a feature and a scenario |
| Checker | passed (exit 0) after only a config override — no edits to the tool |
| Cost | 61,183 tokens, 72 s, 12 tool calls |

**Friction found (and what was done):**
1. Checker defaults were GeoAssets-shaped → needed the config file. *Action:* config is the documented entry point; example config added in `project/check-docs.config.example.json`; reuse steps listed in `AI-METHODOLOGY.md` §1.
2. `PROJECT-TRACKING.md` is Arabic and GitHub-specific → hard to apply as-is to an English-only project. *Action:* noted as a limitation; a neutral English core is only worth writing when a second real project exists (avoid speculative documents).
3. The brief had gaps; the agent flagged instead of inventing (correct behaviour), but the kit has no open-items template in `templates/` mapped to the specs folder — already covered by `templates/decision-and-open-item.md`.
4. The checker verifies IDs and traceability, not meaning — a semantic review is still needed (stated in the skills).
