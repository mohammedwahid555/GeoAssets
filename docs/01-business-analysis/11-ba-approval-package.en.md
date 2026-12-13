# 11 — Business Analysis Approval Package (Round 2)

**Status: Submitted — pending client approval (Gate G1).** The client approved specific decisions (DEC-14…DEC-20) — these are applied; the BA phase as a whole is **not** approved yet.

## Summary of the proposed final specification
- **Product:** GeoAssets — bilingual (Arabic default / English) responsive web app to inventory field assets in Saudi Arabia.
- **Roles:** Admin (full), Viewer (read-only, incl. read-only dashboard). Username + case-sensitive password; Admin-managed accounts; users are never deleted, only deactivated; ≥ 1 active Admin always.
- **Counts:** 36 functional requirements · 17 business rules · 23 non-functional requirements · 21 decisions · 12 remaining open items · 12 future enhancements.
- **Key rules:** auto unique immutable asset number · soft delete hidden everywhere · ≤ 10 m same-category proximity warning on create, location change and category change (warning only) · locations must be inside Saudi Arabia · category in use cannot be deleted · one optional JPG/PNG image ≤ 5 MB · Gregorian DD/MM/YYYY, Asia/Riyadh.
- **Approved performance targets:** page load ≤ 3 s, search/filter ≤ 2 s; 50 accounts / 10,000 assets initial (not a maximum; not 50 concurrent users); test environment and conditions to be documented; scalability study in engineering.
- **Out of scope:** SSO, status history, restore UI, offline, import/export, reports, address fields, field role, production/compliance, self-service password change/recovery.
- **Deliberately not decided:** technology, architecture, map provider, boundary-check method, password strength/lockout values, image storage (Phase 3). Digit style → Phase 2 (Product Design).

## Remaining open items — proposed defaults adopted (DEC-21); client may confirm or amend at G1
| ID | Question | Proposed default |
|---|---|---|
| OI-05 | Search fields and matching? | Partial match on name, asset number, notes; filters by category and status; Arabic variants tolerated. |
| OI-06 | Category names language? | Both Arabic and English required. |
| OI-07 | Language of asset name/notes? | Single free text as entered; no auto-translation. |
| OI-08 | Mandatory fields on create? | Name, category, status, location (image and notes optional). |
| OI-10 | Supported browsers? | Latest two versions of Chrome, Edge, Safari, Firefox. |
| OI-11 | Two admins editing the same asset? | Detect and warn the second editor (technique in Phase 3). |
| OI-12 | Category name uniqueness? | Unique per language. |
| OI-13 | Image of a soft-deleted asset? | Retained, not accessible. |
| OI-14 | How is the first Admin created? | Via initial setup/seed data. |
| OI-15 | List sorting and paging? | Newest registration first; paged. |
| OI-17 | "Use my current location" on mobile when picking a point? | Allowed as a convenience; the point stays adjustable. |
| OI-18 | Seed/test data? | Several hundred to 10,000 synthetic assets in 3+ categories near Saudi cities. |

## Decisions requested
1. Approve BA documents `01`–`10` (Gate G1).
2. Confirm/amend the 12 open items above.
3. Authorize starting **Phase 2 — Product Design** (no Engineering Planning or Implementation until their gates).

## Sign-off checklist
- [ ] Scope (in/out)
- [ ] Roles & permissions
- [ ] Functional requirements
- [ ] Business rules
- [ ] Non-functional requirements
- [ ] Open-item defaults confirmed/amended
- [ ] Future enhancements acknowledged
- [ ] Phase 2 (Product Design) authorized

Approved by: __________ Date: __________
