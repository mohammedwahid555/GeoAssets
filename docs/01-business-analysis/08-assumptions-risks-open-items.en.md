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

## Open items (need client confirmation; default applies if no objection)
| ID | Item | Proposed default | Owner |
|---|---|---|---|
| OI-01 | Password policy, lockout, session timeout, self password change. | ≥ 8 chars; temporary lockout after 5 failed attempts; 30 min idle timeout; users can change own password. | Client |
| OI-02 | Users: deactivate vs delete; last-admin protection. | Deactivate only; the last active Admin cannot be deactivated/demoted; Admin cannot deactivate self. | Client |
| OI-03 | Proximity check when editing/moving an asset. | Also on location change, excluding the asset itself. | Client |
| OI-04 | Coordinates outside Saudi Arabia. | Rejected (boundary precision in engineering). | Client |
| OI-05 | Search fields and behavior. | Partial match on name, asset number, notes; filters: category, status. | Client |
| OI-06 | Category names language. | Both AR and EN required. | Client |
| OI-07 | Language of asset names/notes. | Single free text as entered. | Client |
| OI-08 | Mandatory fields. | name, category, status, location. | Client |
| OI-09 | Viewer access to dashboard. | Admin only (brief lists indicators only for Admin). | Client |
| OI-10 | Supported browsers. | Latest two versions of Chrome, Edge, Safari, Firefox. | Client |
| OI-11 | Concurrent edits of same asset. | Detect and warn the second editor (approach in engineering). | Engineering |
| OI-12 | Category name uniqueness. | Unique per language. | Client |
| OI-13 | Image of a soft-deleted asset. | Retained, inaccessible. | Engineering |
| OI-14 | First Admin bootstrap. | Created via initial setup/seed. | Engineering |
| OI-15 | List sorting/pagination. | Newest registration first; paged. | Client |
| OI-16 | Dates/digits format. | Gregorian dates, Saudi time zone (UTC+3), Western digits 0–9 in both languages (Arabic-Indic optional). | Client |
| OI-17 | "Use my current location" button on mobile. | Allowed as convenience; user can adjust the point. | Client |
| OI-18 | Seed data volume and content. | Several hundred–10,000 synthetic assets across 3+ categories near KSA cities. | Engineering |

## Risks
| ID | Risk | Mitigation |
|---|---|---|
| R-01 | 10 m threshold vs GPS accuracy → false positives/negatives. | Warning only; show distances; allow manual pin adjustment. |
| R-02 | Map performance at 10k+ assets on mobile. | Clustering / viewport loading (Phase 2). |
| R-03 | Map provider cost/licensing. | Comparison + approval before any paid service. |
| R-04 | RTL/i18n defects. | Bilingual from day one; test both. |
| R-05 | Accidental deletion with no restore UI. | Confirmation dialog; data retained (restore later = FE-03). |
| R-06 | Scope creep. | Future-enhancements list; change control. |
| R-07 | Weak authentication practices. | OI-01 policy, server-side RBAC, security logging. |
