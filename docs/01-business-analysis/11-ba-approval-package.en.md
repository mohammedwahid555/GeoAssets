# 11 — Business Analysis Approval Package (Round 3)

**Status: Submitted — pending client approval (Gate G1).** Round 3 applies the client's confirmations and additions. The BA phase as a whole is **not** approved. Three separate states (DEC-31): document review **PASS** · business decisions **complete** except OI-19…OI-22 · human approval **pending**.

## What changed in round 3
- Client answers applied: OI-05…OI-18 resolved (DEC-21…DEC-27). Notably: search by **name and asset number only** (notes are not searched) with category/status/registration-date-range filters, identical on list and map.
- Added: field limits (name ≤ 100, notes ≤ 1,000), case-insensitive unique usernames, Arabic search rules with normalization (BR-20), date-range and ordering rules (BR-21, BR-22), optional GPS (FR-MAP-09), field validation (FR-AST-10).
- New: **Feature Inventory** (`12`, 17 features with FR/BR/NFR/AC mapping, completion conditions, stage tracker) and **Acceptance Criteria** (`13`, 130 Given/When/Then scenarios covering success, failure and exceptions).
- New methodology: `docs/00-workflow/PROJECT-TRACKING.md` (lifecycles, traceability, Definition of Done, reopen/verify, progress, change impact, GitHub usage) and `AI-METHODOLOGY.md` (reusable kit, skill coverage, practical verification, reuse of known practices, automation, dual-language cost analysis) · generic Skills + project profile · time log.
- Workflow corrected: BA approval mandatory before Design; Engineering Planning may start from submitted Design; Engineering Planning & Technical Specification approval mandatory before Implementation.
- Automated checks: `node tools/check-docs.js` (clean; self-test detects 6/6 seeded defects).

## Counts
38 functional requirements · 22 business rules · 23 non-functional requirements · 31 decisions · 17 features · 130 acceptance scenarios · 4 open items · 12 future enhancements.

## Items needing the client's decision
| ID | Question | Proposed default |
|---|---|---|
| OI-19 | Must a feature's UI design be approved (or accepted with changes) before that feature is implemented? | Yes, per feature (Engineering Planning is not blocked) |
| OI-20 | Confirm the Arabic normalization rules in BR-20 (alef forms, ي/ى, ه/ة, diacritics, tatweel, digit forms, all-terms matching) | As written |
| OI-21 | Registration-date range semantics | Inclusive, calendar days in Asia/Riyadh, either bound optional |
| OI-22 | Documentation language policy (dual full copies vs single source + Arabic generated at each gate for the sign-off set) | Keep dual copies for the sign-off set until decided; recommendation and numbers in `AI-METHODOLOGY.md` §6 |

## Sign-off checklist
- [ ] Scope, roles and permissions
- [ ] Functional requirements and business rules (incl. round-3 additions)
- [ ] Non-functional requirements
- [ ] Feature inventory (`12`) and acceptance criteria (`13`)
- [ ] Tracking & AI methodology (`docs/00-workflow`)
- [ ] OI-19…OI-22 answered
- [ ] Future enhancements acknowledged
- [ ] Authorization to start Product Design

Approved by: __________ Date: __________
