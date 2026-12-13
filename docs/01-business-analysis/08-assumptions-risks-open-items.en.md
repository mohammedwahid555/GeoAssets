# 08 — Decisions, Assumptions, Risks & Open Items

## Decisions log (client clarifications; not a phase approval)
| ID | Decision | Q# |
|---|---|---|
| DEC-01 | Username/password login; admin-managed accounts; no self-registration; no SSO. | 1 |
| DEC-02 | Asset number auto-generated, unique, immutable, no format. | 2 |
| DEC-03 | Soft delete; hidden everywhere; no restore UI. | 3 |
| DEC-04 | Current status only; history = future; business history ≠ technical logs. | 4 |
| DEC-05 | Proximity ≤ 10 m, same category, active assets, warning only, no justification. | 5 |
| DEC-06 | Category in use (even by soft-deleted) cannot be deleted; no auto-reassign. | 6 |
| DEC-07 | One optional image; JPG/PNG; ≤ 5 MB; storage decided in engineering. | 7 |
| DEC-08 | No offline work. | 8 |
| DEC-09 | No import/export; seed/test data prepared. | 9 |
| DEC-10 | KSA scope; map provider in engineering; no paid services without approval. | 10 |
| DEC-11 | No extra reports/export. | 11 |
| DEC-12 | No address/city/region fields. | 12 |
| DEC-13 | Field data-entry role = future; no production env/compliance certs; 50/10,000 is starting volume; proposed tech not approved; BA not yet approved. | General |
| DEC-14 | Dashboard available to Admin and Viewer (read-only for Viewer). | OI-09 |
| DEC-15 | Case-sensitive password; Admin creates accounts and resets passwords; no self-service change, no forced first-login change, no email/phone recovery; strength, failed-login and lockout rules decided in the engineering study with justification. | OI-01 |
| DEC-16 | Admin creates/edits users and roles, activates/deactivates; no permanent deletion; multiple Admins; ≥ 1 active Admin always; no self-deactivation/self-role-change; deactivated user cannot log in; changes apply from next protected request. | OI-02 |
| DEC-17 | Proximity check on create, location change and category change; ≤ 10 m, same category, active only, excluding the asset itself; warning only. | OI-03 |
| DEC-18 | Location must be inside Saudi Arabia borders; saving outside is rejected; boundary source/verification in the Technical Specification. | OI-04 |
| DEC-19 | Gregorian, DD/MM/YYYY, Asia/Riyadh; Arabic default, switchable to English; digit style in Product Design. | OI-16 |
| DEC-20 | Performance approved: page load ≤ 3 s; search/filter ≤ 2 s; 50 accounts / 10,000 assets initial (not a maximum; not 50 concurrent); document test environment; scalability study in engineering. | NFR |
| DEC-21 | Search by asset name and asset number only (notes are not searched); filters: category, status, registration-date range; the same search and filters apply to list and map. | OI-05 |
| DEC-22 | Category names in Arabic and English mandatory and unique per language; asset name and notes are single fields accepting any language without auto-translation; mandatory on create: name, category, status, location (image, notes optional); image of a soft-deleted asset is retained but not exposed to users. | OI-06, 07, 08, 12, 13 |
| DEC-23 | Support the latest stable versions of Chrome, Edge, Safari and Firefox. | OI-10 |
| DEC-24 | Concurrent-edit handling and secure creation of the first Admin are studied in Engineering Planning with a recommendation; no extra behavior is an approved business requirement in advance. | OI-11, 14 |
| DEC-25 | Assets listed newest to oldest with pagination; display details decided in Product Design. | OI-15 |
| DEC-26 | Using the device GPS location is optional; the asset location can be selected and adjusted on the map without the user being physically at the location. | OI-17 |
| DEC-27 | Test data covers the initial target volume of 10,000 assets. | OI-18 |
| DEC-28 | Asset name ≤ 100 characters; notes ≤ 1,000 characters. | Round 3 |
| DEC-29 | Username is case-insensitive and cannot be duplicated regardless of letter case (password stays case-sensitive). | Round 3 |
| DEC-30 | Arabic search is supported with documented normalization rules (BR-20). | Round 3 |
| DEC-31 | Workflow transitions: BA approval is mandatory before Product Design; Engineering Planning may start from Product Design without waiting for design approval; Engineering Planning & Technical Specification approval is mandatory before Implementation. Document-review success, business-decision completeness and actual human approval are three distinct states. | Round 3 |
| DEC-32 | No separate human approval per feature before implementation. The agreed design is preserved and substantial deviations are presented for review, without extra recurring approval procedures. | OI-19 |
| DEC-33 | Core Arabic search normalization approved: unify alef forms, ya/alef-maqsura and ta-marbuta/ha; ignore diacritics and tatweel for matching only, without changing stored data. Digit normalization and multi-word matching are search-behavior enhancements to be studied, not mandatory scope. | OI-20 |
| DEC-34 | Registration-date range: inclusive of both ends, Gregorian calendar, Asia/Riyadh time zone, either bound optional, range validated. | OI-21 |
| DEC-35 | Single Source of Truth: each document has one reference source; translation is produced when needed for review or approval; dual full copies are not required; language is chosen by the nature of the output and its audience. | OI-22 |
| DEC-36 | Business Analysis (G1) approved by the client on 2026-12-13 after recording DEC-32…DEC-35 and updating affected documents. Product Design may start; after Product Design is submitted, Engineering Planning may proceed in parallel with the visual review; Implementation only after explicit approval of Engineering Planning & Technical Specification. | G1 |

## Open items — all resolved by client decisions (none open)
| ID | Item | Proposed default | Owner |
|---|---|---|---|
| OI-01 | Password policy, lockout, session timeout, self password change. | **Resolved → DEC-15 (values: engineering study)** | Engineering |
| OI-02 | Users: deactivate vs delete; last-admin protection. | **Resolved → DEC-16** | — |
| OI-03 | Proximity check when editing/moving an asset. | **Resolved → DEC-17** | — |
| OI-04 | Coordinates outside Saudi Arabia. | **Resolved → DEC-18 (boundary method: Technical Specification)** | Engineering |
| OI-05 | Search fields and behavior. | **Resolved → DEC-21** | — |
| OI-06 | Category names language. | **Resolved → DEC-22** | — |
| OI-07 | Language of asset names/notes. | **Resolved → DEC-22** | — |
| OI-08 | Mandatory fields. | **Resolved → DEC-22** | — |
| OI-09 | Viewer access to dashboard. | **Resolved → DEC-14** | — |
| OI-10 | Supported browsers. | **Resolved → DEC-23** | — |
| OI-11 | Concurrent edits of same asset. | **Resolved → DEC-24 (study in Engineering Planning)** | — |
| OI-12 | Category name uniqueness. | **Resolved → DEC-22** | — |
| OI-13 | Image of a soft-deleted asset. | **Resolved → DEC-22** | — |
| OI-14 | First Admin bootstrap. | **Resolved → DEC-24 (secure method in Engineering Planning)** | — |
| OI-15 | List sorting/pagination. | **Resolved → DEC-25** | — |
| OI-16 | Dates/digits format. | **Resolved → DEC-19** | Product Design (digits) |
| OI-17 | "Use my current location" button on mobile. | **Resolved → DEC-26** | — |
| OI-18 | Seed data volume and content. | **Resolved → DEC-27** | — |
| OI-19 | Design approval before implementing a feature. | **Resolved → DEC-32** | — |
| OI-20 | Arabic search normalization details. | **Resolved → DEC-33** | — |
| OI-21 | Registration-date range semantics. | **Resolved → DEC-34** | — |
| OI-22 | Documentation language policy. | **Resolved → DEC-35** | — |

## Risks
| ID | Risk | Mitigation |
|---|---|---|
| R-01 | 10 m threshold vs GPS accuracy → false positives/negatives. | Warning only; show distances; allow manual pin adjustment. |
| R-02 | Map performance at 10k+ assets on mobile. | Clustering / viewport loading (Phase 3). |
| R-03 | Map provider cost/licensing. | Comparison + approval before any paid service. |
| R-04 | RTL/i18n defects. | Bilingual from day one; test both. |
| R-05 | Accidental deletion with no restore UI. | Confirmation dialog; data retained (restore later = FE-03). |
| R-06 | Scope creep. | Future-enhancements list; change control. |
| R-07 | Weak authentication practices. | OI-01 policy, server-side RBAC, security logging. |
