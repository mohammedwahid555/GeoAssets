# 03 — Functional Requirements

Priority: M = Must. Source: Brief = original brief; Q# = client Q&A answer number.

## Authentication & Users
| ID | Requirement | Actor | Source | Acceptance criteria |
|---|---|---|---|---|
| FR-AUTH-01 | The system shall authenticate users with username (case-insensitive, BR-19) and password (case-sensitive). | All | Q1, DEC-15, DEC-29 | Valid credentials → access per role. Wrong password (including wrong letter case) → generic error, no access; username letter case is ignored. See AC-AUTH-01…09. |
| FR-AUTH-02 | The system shall allow logout and end the session. | All | Q1 | After logout, protected pages require login again. |
| FR-AUTH-03 | The system shall not offer self-registration. | — | Q1 | No public sign-up page/endpoint exists. |
| FR-AUTH-04 | Unauthenticated visitors shall not access any data. | — | Brief (data protection) | Any data URL/API without a session is rejected. |
| FR-USR-01 | Admin shall create user accounts (username, initial password, role Admin/Viewer, display name). | Admin | Q1, DEC-29 | Usernames unique ignoring letter case; new user can log in with any letter case of the username. |
| FR-USR-02 | Admin shall edit a user's details and role. | Admin | Q1, DEC-16 | Change takes effect on the user's next protected request (BR-16); see AC-USR-04. |
| FR-USR-03 | Admin shall deactivate/reactivate a user; users are never permanently deleted. | Admin | Q1, DEC-16 | Deactivated user cannot log in; the record remains; no delete operation exists. |
| FR-USR-04 | Admin shall create and reset user passwords; there is no self-service change, no forced change at first login, and no email/phone recovery. | Admin | Q1, DEC-15 | User logs in with the new password; old one invalid; no password-change/recovery feature is exposed to users. |
| FR-USR-05 | At least one active Admin shall exist at all times; multiple Admins are allowed. | System | DEC-16 | Any deactivation or role change that leaves zero active Admins is rejected with a message. |
| FR-USR-06 | An Admin shall not deactivate own account or change own role. | System | DEC-16 | Attempt rejected; another Admin may act on that account. |
| FR-USR-07 | Role change or deactivation shall take effect on the user's next protected request. | System | DEC-16 | A deactivated user's next protected request is rejected without waiting for session expiry or re-login. |

## Assets
| ID | Requirement | Actor | Source | Acceptance criteria |
|---|---|---|---|---|
| FR-AST-01 | Admin shall register an asset with: name (required, ≤ 100 characters), category (required), status (required), location (required), optional image, optional notes (≤ 1,000 characters). | Admin | Brief, DEC-22, DEC-28 | Saved only if all mandatory fields are valid (BR-11, BR-18); otherwise field-level errors and nothing saved. See AC-AST-01…11. |
| FR-AST-02 | The system shall generate a unique, immutable asset number automatically. | System | Q2 | Number never editable, never reused, unique across all assets incl. deleted. |
| FR-AST-03 | The system shall set the registration date automatically at creation. | System | Brief | Date equals creation time; not editable. |
| FR-AST-04 | Admin shall edit asset name, category, status, location, image, notes. | Admin | Brief | Number and registration date remain unchanged. |
| FR-AST-05 | Admin shall delete an asset (soft delete) after confirmation. | Admin | Brief, Q3 | Deleted asset disappears from list, map, search, dashboard (BR-02). |
| FR-AST-06 | All users shall view a paginated asset list ordered newest registration first, with search by asset name or asset number and filters by category, status and registration-date range. | All | Brief, DEC-21, DEC-25 | Search/filters follow BR-20…22; deleted assets excluded; see AC-LST-01…15. |
| FR-AST-07 | All users shall view full details of an asset. | All | Brief | Shows all 8 fields; image if present. |
| FR-AST-08 | Admin shall attach at most one image (JPG/PNG, ≤ 5 MB, validated by real content) and replace/remove it; the image of a soft-deleted asset is retained but hidden. | Admin | Q7, BR-05 | Other types/larger files rejected with a clear message (see AC-IMG-01…08). |
| FR-AST-09 | Status shall be one of: Good / Needs maintenance / Out of service. | Admin | Brief | No other value accepted. Only current status stored (BR-06). |
| FR-AST-10 | The system shall validate field limits and trim text input: name 1–100 characters, notes 0–1,000 characters. | System | DEC-28, BR-18 | 100/1,000 accepted; 101/1,001 rejected; whitespace-only name rejected. |

## Categories
| ID | Requirement | Actor | Source | Acceptance criteria |
|---|---|---|---|---|
| FR-CAT-01 | Admin shall add and edit categories (e.g., street lights, trees, signage) with Arabic and English names, both mandatory. | Admin | Brief, DEC-22 | Missing either name is rejected; edits reflect on all assets of the category. |
| FR-CAT-02 | Category names shall be displayed in the current UI language wherever categories appear (list, form, filter, map, dashboard); only Admin manages categories. | All | Brief | In Arabic UI the Arabic name shows, in English UI the English name (AC-CAT-09). |
| FR-CAT-03 | Admin shall delete a category only if no asset (active or soft-deleted) uses it. | Admin | Q6 | Otherwise blocked with explanatory message; no auto-reassign. |
| FR-CAT-04 | Category names shall be unique per language. | System | DEC-22 | Duplicate Arabic name or duplicate English name rejected. |

## Interactive Map
| ID | Requirement | Actor | Source | Acceptance criteria |
|---|---|---|---|---|
| FR-MAP-01 | Admin shall set an asset's location by choosing/adjusting a point on the map. | Admin | Brief | Coordinates saved; adjustable before save. |
| FR-MAP-02 | The map shall display all active assets. | All | Brief | Deleted assets never shown. |
| FR-MAP-03 | The map shall distinguish assets by status (color **and** a second cue, e.g., icon/shape) with a legend. | All | Brief, NFR-UX-03 | Three statuses visually distinct, incl. for color-blind users. |
| FR-MAP-04 | Selecting an asset shall show its data. | All | Brief | Popup/panel shows number, name, category, status, notes, date, image. |
| FR-MAP-05 | The same search and filters as the list (FR-AST-06) shall apply to the map. | All | Brief, DEC-21 | For identical criteria, map and list show the same set of assets. |
| FR-MAP-06 | When creating an asset, changing its location, or changing its category, the system shall warn if another active asset of the same category (excluding the asset being edited, and soft-deleted assets) is within ≤ 10 m; the user may proceed without justification. | Admin | Q5, DEC-17, BR-03 | Warning lists nearby assets (number, name, distance); "Continue" saves; "Cancel" returns. |
| FR-MAP-07 | Map scope is Saudi Arabia (default view covers the Kingdom). | All | Q10 | Default view covers KSA. |
| FR-MAP-08 | The system shall reject saving an asset whose location is outside the borders of Saudi Arabia. | Admin | DEC-18, BR-10 | Save blocked with a clear message; boundary source and verification method are defined in the Technical Specification. |
| FR-MAP-09 | The user may optionally use the device GPS location to propose the asset location; the location can always be chosen/adjusted manually on the map without being physically present. | Admin | DEC-26 | GPS denied/unavailable never blocks registration; GPS location is subject to the same KSA validation. |

## Dashboard
| ID | Requirement | Actor | Source | Acceptance criteria |
|---|---|---|---|---|
| FR-DSH-01 | Show total number of assets. | All | Brief, DEC-14 | Equals count of active assets. |
| FR-DSH-02 | Show asset count by category. | All | Brief, DEC-14 | Sum equals total. |
| FR-DSH-03 | Show asset count by status. | All | Brief, DEC-14 | Sum equals total. |
| FR-DSH-04 | Indicators shall exclude soft-deleted assets. | All | Q3, DEC-14 | Deleting an asset reduces counts. |

Dashboard is available to Admin and Viewer, read-only for Viewer (DEC-14).
