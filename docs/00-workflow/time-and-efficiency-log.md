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

## 10. M0 checkpoint (Implementation, 2026-12-14) — measured vs planned
| Item | Value |
|---|---|
| Tasks delivered (machine evidence) | T-00-1, T-00-2, T-00-3, T-00-4, T-00-6 (T-00-5 belongs to M1 by plan) |
| Wall-clock, session worklog | **29 min** (17:35 → 18:04 UTC, includes CI waits and 4 CI runs) — `tools/worklog.js` |
| Main-session tokens in the M0 window | **≈ 63,300 output tokens, 63 API calls** (`tools/usage-report.js`, windows 6504b7b→e5bdb3f; the first window also contains the GitHub-issue creation). Cost not computed (no owner rates) |
| Human intervention | 1 instruction (G3 approval + "start M0"). **Human review time: 0 so far** — the code has not been reviewed by a human; "Code review by a human" subtasks stay unticked until G4 |
| Plan comparison | Traditional baseline for these 5 tasks: 32 h (PERT 4+6+8+5+9). AI plan hypothesis (likely): 9 h AI + 4.25 h human. Observed: 0.5 h AI wall-clock, human 0 h (unreviewed). **Not a valid saving claim**: scaffold-type tasks with a complete spec, no human review yet, no per-task timing, one session |
| Rework / defects found by CI | 4 red CI runs: (1) two DB-test defects (EF change-tracker misuse in a test; raw-SQL composition), (2) wrong SQLSTATE expectation — **PostgreSQL raises 23001 (not 23503) for ON DELETE RESTRICT; spec §5.2 corrected**, (3) test-role creation race between parallel fixtures. Also: EF Core version conflict (Design 10.0.16 vs Npgsql 10.0.15) and a vitest failure caused by lower-case drive letters on Windows (pipeline now normalises the path) |
| Quality evidence | CI green on `main`: 4 unit/integration + 15 real-PostGIS tests (constraints, least-privilege role, 20 inside/12 outside places on the real boundary file, checksum refusal, atomic reload, invalid geometry refused), 18 frontend tests, typecheck, production build, docs checks. Not done: no browser/visual check of the shell, no human review, CLI `migrate` not executed standalone |
| What helped (observed) | the task specs (every field was usable as written); **real PostGIS in CI found 3 defects and 1 spec error that no local check could**; `ci.js` selftest proves red/incomplete/green |
| What cost time | no local PostgreSQL/Docker: each database fix needed a push and a 2–3 min CI round trip (4 round trips). A local PostGIS would remove most of that waiting — **proposed to the owner** |
| Method change now | per-task start/stop timing via `tools/worklog.js` from T-01-1 (M0 had only an aggregate, so no per-type calibration is possible yet) |
| Calibration decision | **No numbers in `08` changed**: one aggregate window of five scaffold tasks cannot calibrate types A/B/C. Re-calibrate per type at the M1 checkpoint with per-task data |
| Open from M0 | whether a maritime dataset should be combined into the boundary (data question in T-00-4) was **not studied**; Arabic tile quality is T-03-7 (M1) |

## 11. M1 checkpoint — interim (2026-12-15): 7 of 8 M1 tasks done; T-03-7 (tiles study) blocked on Docker
| Item | Value |
|---|---|
| Tasks delivered (machine evidence, CI green) | T-00-5 (A), T-01-1 (C), T-01-2 (C), T-01-3 (B), T-01-4 (C), T-01-5 (B), T-01-6 (C). **Not done:** T-03-7 (D) — needs a tile build toolchain; Docker was reported installed by the owner but is not present on this machine (no `docker`, no Docker folder, no WSL on 2026-12-15) |
| Wall-clock (commit timestamps eb9cc6a → 78857a4) | **27.6 min** for 7 tasks ≈ 4 min/task, including 9 CI round trips. `tools/worklog.js` per-task timers were started late/overlapped (T-01-3 and T-01-5 share a commit) — **commit windows are the reliable measure; per-task times are approximate** |
| Main-session tokens (same windows) | **≈ 116,000 output tokens, 53 API calls** (`tools/usage-report.js`); cost not computed (no rates) |
| Human intervention | 1 message ("review done, Docker installed, next step"). **Human review of M1 code: not yet** (review subtasks unticked) |
| Plan comparison (not a saving claim) | Traditional baseline for these 7 tasks: 55 h (sum of M). AI-plan hypothesis (likely): 21 h AI + 10 h human. Observed: 0.46 h elapsed AI, human review unmeasured. The tasks had complete specs, reused M0 patterns and ran on a fast machine; M2/M3 tasks (assets, spatial, images, map UI) are harder |
| Run-rate projection for the rest of implementation | 27 remaining implementation tasks × (4 / 15 / 40 min) = **1.8 / 6.8 / 18 h** elapsed, excluding human review, QA execution, bug-fix and retest. Wide on purpose: only 7 data points, all from the easiest milestone |
| Defects found by tests (real PostGIS in CI) | **Product defects (4):** login blocked by CSRF when a stale session cookie exists; session "touch" threw a concurrency exception → HTTP 500 when another request deleted the session (found only by the 100× last-Admin race test, failed at iteration 6); (M0) RESTRICT SQLSTATE; EF/Design version conflict. **Test/harness defects (8):** wrong idle step in the 12 h test, disposed-tracker misuse, group-root route normalisation, logout ending shared sessions in the matrix, race in role creation, etc. Rework per task ≈ 1 CI round (≈ 1.3 failures/task) |
| Quality evidence | 43 unit tests, 69 database/API tests on real PostGIS (AC-AUTH-01…09, AC-USR-01…12, lockout, expiry, CSRF, matrix, race ×100), 29 frontend tests (jsdom). **Not covered:** real-browser rendering, phone layout, accessibility audit, end-to-end browser→API→DB test |
| Which levers worked (observed) | (1) task specs were complete enough to implement from; (2) **tests that assert an invariant over everything** (endpoint audit, route×role matrix, 100× race) found the defects point examples would not; (3) real database in CI; (4) `tools/issue-evidence.js` cut the per-task bookkeeping to one command |
| What cost time | no local PostgreSQL/Docker: every database-dependent defect cost a push + 2–4 min CI wait (9 round trips ≈ 25 of the 28 minutes were mostly waiting or fixing after waiting) |
| Method improvements made | `tools/issue-evidence.js`; the "implementation loop" notes added to the delivery-tracking skill (below); pipeline flags INCOMPLETE rather than pass when DB tests did not run |
| Calibration decision | `08` table **not changed**; instead the run-rate projection above is recorded and will be replaced by a per-type table after M2 (needs ≥ 3 tasks of types C/B with real complexity). A/B/C numbers in `08` are visibly too high for M0/M1-type work and probably too low for spatial/image tasks — to be tested, not assumed |
