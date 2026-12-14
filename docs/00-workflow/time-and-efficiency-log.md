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

## 5. Measured usage (main session, `tools/usage-report.js`, generated 2026-12-13)
Source: Claude Code session transcript; calls deduplicated by message id; gaps >10 min counted as waiting (not AI time). **Cost is not computed** — no prices are assumed; supply `--rates` to get dollars. Sub-agent runs (evals) are reported separately by the harness and are not in these totals.

| Window | API calls | Active min | Waiting min | Output tokens | Cache write | Cache read |
|---|---|---|---|---|---|---|
| to `fe428fc` (round 1) | 11 | 7 | 77 | 44,650 | 69,046 | 589,620 |
| to `eecb044` (round 2) | 10 | 2 | 15 | 37,709 | 67,885 | 1,238,858 |
| to `baa8806` | 2 | 0 | 27 | 2,866 | 433 | 319,326 |
| to `7112545` (round 3) | 20 | 7 | 66 | 82,939 | 236,198 | 4,212,716 |
| to `6c7b419` (BA approval) | 8 | 2 | 46 | 25,857 | 33,196 | 2,187,375 |
| `6c7b419` → design submission | 20 | 9 | 0 | 70,929 | 117,565 | 4,398,875 |
| **Total** | **71** | | **158 waiting** | **264,950** (summed) | 524,323 | 12,946,770 |

Round 4 (Product Design + methodology + experiments): active ≈ 9 min by transcript timestamps, 20 API calls up to this entry. Session start 14:16 local.

## 6. Skill experiments (sub-agent tokens, one run per arm — **not statistically meaningful**)
| Experiment | Result | Tokens | Time |
|---|---|---|---|
| Eval 1: skill review of seeded defects | 7/7 found | ≈ 50k | 33 s |
| Eval 2 A/B, with skill | 6/6 | 48,029 | 24.8 s |
| Eval 2 A/B, without skill | 5/6 (missed one) | 46,356 | 20.3 s |
| Eval 2 reuse on another project (LibraryLoans) | checker passed with config override only | 61,183 | 72 s |

Reading: the skill bought one extra defect for about +3.6% tokens and +22% time in a single run. Repeat runs are needed before claiming an effect. Friction found in reuse: checker defaults are GeoAssets-shaped (now configurable); tracking doc is Arabic and GitHub-specific.

## 7. Not yet proven
- Dollar cost (owner must provide rates or `/cost`).
- GitHub linkage in practice (issues, PRs, labels): `gh` is not installed here; the methodology is documented but not exercised.
- Whether automated checks reduce client rework (needs more rounds).

## 8. Round 5 entry (Engineering Planning completion, 2026-12-13 → 2026-12-14)
| Item | Value |
|---|---|
| Output | stack study v2, shared spec v2, 42 task specs, `tools/plan-calc.js`, `tools/gen-test-matrix.js`, boundary-source evidence, skills updated, G3 package v2 |
| Real measurements | `node tools/usage-report.js` after the commit (tokens; cost still needs owner rates) |
| Note | one long boundary-grid comparison run exceeded the tool timeout and was stopped; its grid was coarsened (0.25°) — a limitation stated in DEC-ENG-03 |
| Not claimed | no time/token saving is claimed from the new skill sections; no A/B has been run on them yet |

## 9. Round 6 entry (G3 finalization, 2026-12-14)
| Item | Value |
|---|---|
| Output | dependency review (code vs completion), release-after-QA rule, AI-assisted delivery plan with calibration rule, CI workflow, boundary licence clarification and corrected evidence, skills/method updates |
| Correction made | boundary comparison reported absolute areas from a crude formula that contradicted the dataset's metadata; removed and the script re-run |
| Not claimed | no saving from AI assistance: the AI plan is a hypothesis; baseline 469 h vs AI plan are not compared until calibrated with actuals |
| Measurements | `node tools/usage-report.js` (tokens), `tools/worklog.js` for time — cost still needs owner rates |
