# Screen Catalog & Traceability (S-NN)

Source language: English (SSOT, DEC-35). UI strings exist in AR and EN inside the prototype (`prototype/app.js`, object `T`). Feature, FR and AC IDs refer to `docs/01-business-analysis/` (approved baseline, G1).

Roles: **A** = Admin, **V** = Viewer. Prototype: open `prototype/index.html` (users `admin`, `admin2`, `viewer`; password `Pass@123`).

## 1. Screens

| ID | Screen | Features | Key FR | Key AC | Roles | States covered |
|---|---|---|---|---|---|---|
| S-01 | Login | F-01 | FR-AUTH-01, FR-AUTH-02 | AC-AUTH-01, AC-AUTH-02, AC-AUTH-05 | public | empty, error (generic, no user enumeration), deactivated redirect |
| S-02 | Asset list (search, filters, pagination 20/page) | F-08, F-14 | FR-AST-06 | AC-LST-01…15 | A, V | empty result, range-validation error, normalization (BR-20), mobile cards |
| S-03 | Map (clustering, legend, selected-asset card) | F-11, F-09 | FR-MAP-02…05 | AC-MAP-01…07 | A, V | filtered empty map, cluster→zoom, selected marker |
| S-04 | Asset details | F-12 | FR-AST-07 | AC-DTL-01…03 | A, V (actions A only) | no image, not found (soft-deleted/unknown) |
| S-05 | Asset form (create/edit) with location picker and image | F-04, F-05, F-06, F-09 | FR-AST-01…04, FR-AST-08…10, FR-MAP-01, FR-MAP-07…09 | AC-AST-01…11, AC-EDT-01…05, AC-IMG-01…08, AC-LOC-01…09 | A | validation errors, outside-KSA, GPS denied, image type/size error |
| S-06 | Proximity warning dialog | F-10 | FR-MAP-06 | AC-PRX-01…10 | A | one or many nearby assets; no reason field |
| S-07 | Delete-asset confirmation | F-07 | FR-AST-05 | AC-DEL-01…07 | A | confirm / cancel |
| S-08 | Dashboard | F-13 | FR-DSH-01…04 | AC-DSH-01…06 | A, V | zero values, soft-deleted excluded |
| S-09 | Categories list | F-03 | FR-CAT-01…04 | AC-CAT-01…09 | A | — |
| S-10 | Category form, delete confirm, "in use" blocked dialog | F-03 | FR-CAT-02, FR-CAT-03 | AC-CAT-01…09 | A | duplicate name per language, blocked delete (generic message) |
| S-11 | Users list | F-02 | FR-USR-01…07 | AC-USR-01…12 | A | role change, activate/deactivate |
| S-12 | User form, reset-password dialog | F-02 | FR-USR-02, FR-USR-04 | AC-USR-01…12 | A | duplicate username (case-insensitive), last-admin and self-change errors |
| S-13 | Global shell: app bar, tab bar (mobile), language switch, toasts, 403/404 | F-14, F-01 | — | AC-I18N-01…06 | A, V | RTL/LTR, desktop/phone, forbidden |

## 2. Feature coverage

| Feature | Covered by | Note |
|---|---|---|
| F-01 Authentication & session | S-01, S-13 | |
| F-02 User management | S-11, S-12 | |
| F-03 Category management | S-09, S-10 | |
| F-04 Asset registration | S-05, S-06 | Proximity AC owned by F-10 (shared-feature dedup) |
| F-05 Asset editing | S-05, S-06 | Re-check on location/category change |
| F-06 Asset image | S-05, S-04 | |
| F-07 Asset soft deletion | S-04, S-07 | |
| F-08 Asset list, search & filters | S-02 | |
| F-09 Location selection & KSA validation | S-05 | Boundary is a placeholder box in the prototype; method decided in the Technical Specification |
| F-10 Nearby-duplicate warning | S-06 | |
| F-11 Interactive map | S-03 | Prototype map is schematic; provider is an Engineering Planning decision |
| F-12 Asset details | S-04 | |
| F-13 Dashboard | S-08 | |
| F-14 Localization, RTL & responsive UI | S-13 and every screen | |
| F-15, F-16, F-17 | not screens | Non-visual; designed in Engineering Planning (F-15 authorization is mirrored by hidden Viewer controls, see design-decisions.md) |

## 3. Key messages (AR/EN pairs live in the prototype)

| Situation | Rule | Source |
|---|---|---|
| Login failure | One generic message; never says which field was wrong | AC-AUTH-02 |
| Outside KSA | Blocks saving; offers manual selection | FR-MAP-09 |
| GPS denied | Explains and leaves manual selection available | FR-MAP-08 |
| Proximity | Lists nearby assets with distance; Cancel / Continue; no reason required | FR-MAP-06, DEC-17 |
| Category in use | Generic block message, no counts or hidden-asset details | AC-CAT-07 |
| Date range invalid | Inline error, no results shown | BR-21 |
| Last admin / self | Explicit refusal message | BR-13…16 |
