# 06 — User Stories & Flows

## Stories
| ID | Story | Reqs |
|---|---|---|
| US-01 | As a user, I log in with username/password to access the system. | FR-AUTH-01/02 |
| US-02 | As an Admin, I create accounts and set roles so only authorized people access data. | FR-USR-01..04 |
| US-03 | As an Admin, I register an asset by picking its location on the map. | FR-AST-01..03, FR-MAP-01 |
| US-04 | As an Admin, I am warned if a same-category asset is within 10 m, to avoid duplicates. | FR-MAP-06 |
| US-05 | As an Admin, I edit or delete an asset. | FR-AST-04/05 |
| US-06 | As an Admin, I manage categories. | FR-CAT-01..04 |
| US-07 | As any user, I browse assets on the map, color-coded by status, and open details. | FR-MAP-02..04 |
| US-08 | As any user, I search by name or asset number and filter by category, status and registration date, in the list and on the map. | FR-AST-06, FR-MAP-05 |
| US-09 | As any user, I view totals by category and status (read-only). | FR-DSH-01..04 |
| US-10 | As any user, I use the system in Arabic or English on my phone or PC. | NFR-I18N, NFR-UX |

## Flows
**F1 Register asset (Admin):** Open "New asset" → fill name/category/status/notes → choose location on map → (optional) image → Save → system checks proximity (BR-03) → if nearby same-category active asset: warning with list → *Continue* or *Cancel* → asset saved with auto number and date → confirmation.

**F2 Edit asset:** Select asset → Edit → change fields/location/image → Save (proximity check when the location or category changes, DEC-17) → updated.

**F3 Delete asset:** Select asset → Delete → confirm → soft-deleted → disappears from list/map/search/dashboard.

**F4 Category delete:** Select category → Delete → if any linked asset (active or soft-deleted) → blocked with message; else confirm and delete.

**F5 Browse map (any user):** Open map → see markers by status + legend → search/filter → tap marker → details.

**F6 User management (Admin):** Users → Create/Edit/Deactivate/Reset password.

**F7 Dashboard (any user, read-only):** Open dashboard → total, by category, by status.

**Alternate/exception paths:** invalid login · unauthorized action (blocked server-side) · image wrong type/size · coordinates outside KSA · category delete blocked · duplicate username/category name.
