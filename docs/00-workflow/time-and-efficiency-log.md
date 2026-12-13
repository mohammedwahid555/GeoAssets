# Time & Efficiency Log / سجل الوقت والكفاءة

## 1. Measurement method / طريقة القياس
| What | How | Limit |
|---|---|---|
| Wall-clock AI work time | `tools/worklog.js start/stop` → `worklog.csv`; fallback: git commit timestamps | Client/owner review time is excluded and recorded separately |
| Tokens & cost | `/cost` (Claude Code) read at the end of each round and written to the log by the owner | The assistant cannot read its own token usage, so tokens are **not measured yet** |
| Output volume | files/lines changed per round (`git diff --stat`) | — |
| Quality | review findings per round, rework items, reopen rate, automated-check failures | — |
| Efficiency KPIs | tokens per requirement/feature, minutes per gate, rework rate, % checks automated | Baselines set from round 3 |

## 2. Recorded timeline (BA phase) / الجدول الزمني المسجَّل
Source: git commit timestamps (UTC+2 on 2026-12-13). The exact start of the session was not captured; the first recorded point is the first commit.

| Round | Work | Recorded time | Notes |
|---|---|---|---|
| 0 | Business analysis chat + planning + questions to the client | start not captured | included a ~44 min wait for the owner's answers to 3 questions |
| 1 | Full BA package (22 AR/EN docs), workflow, 4 skills, templates | committed 15:40 | `fe428fc` |
| 2 | Client decisions DEC-14…20, 6-phase workflow | committed 15:58 (≈ 18 min after round 1) | `eecb044` |
| 2b | Adopt defaults (DEC-21), push to GitHub | committed 16:24 (≈ 26 min after round 2) | `baa8806` |
| — | Waiting for client review | 16:24 → 17:31 (≈ 67 min, not AI time) | excluded from efficiency figures |
| 3 | Client answers OI-05…18 + new BA items, Feature Inventory, Acceptance Criteria, tracking & AI methodology, workflow correction, automated checks | started 17:31 — end/commit time recorded in the entry below | to be completed at commit |

## 3. Round 3 entry (filled at the end of the round)
| Item | Value |
|---|---|
| Start | 2026-12-13 17:31 (+02:00) |
| End (commit) | ~17:38 (+02:00) — wall time ≈ 7 min from first action; commit timestamp in `git log` |
| Files added/changed | see `git show --stat` of the round-3 commit |
| Tokens / cost | pending `/cost` reading by the owner |
| Automated checks | `check-docs.js`: clean · self-test 6/6 · skill eval-1: 7/7 seeded defects found (`evals/requirements-review-eval-1.md`; ≈ 50k subagent tokens, 33 s) |

## 4. Reading the efficiency
Efficiency is judged on **output per unit of time/tokens at equal quality**: (a) cost of one iteration (client round) measured in minutes and tokens, (b) share of review work done by automation, (c) rework caused by missed requirements, (d) the documentation-language options in `AI-METHODOLOGY.md` §6 compared on real numbers once tokens are available.
