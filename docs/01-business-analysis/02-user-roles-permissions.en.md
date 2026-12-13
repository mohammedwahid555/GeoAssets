# 02 — User Roles & Permissions

Source: Brief "Users", Q&A#1, general clarifications. Authorization must be enforced on the **server side**, not only hidden in the UI (NFR-SEC-02).

| Capability | Admin | Viewer |
|---|:-:|:-:|
| Login / logout | ✔ | ✔ |
| View asset list, details | ✔ | ✔ |
| Search & filter assets | ✔ | ✔ |
| View map, asset popup | ✔ | ✔ |
| Create / edit asset | ✔ | ✘ |
| Delete (soft) asset | ✔ | ✘ |
| Upload / replace / remove asset image | ✔ | ✘ |
| Manage categories (add/edit/delete) | ✔ | ✘ |
| Dashboard indicators (read-only) | ✔ | ✔ |
| Manage user accounts (create, edit, role, deactivate, reset password) | ✔ | ✘ |
| Change own password / password recovery | ✘ | ✘ *(not required — DEC-15)* |

Rules: usernames are case-insensitive and unique · one role per account · an Admin cannot disable own account or change own role · at least one active Admin always exists (BR-13..16) · no self-registration · accounts exist only if created by an Admin · field data-entry role is a future enhancement (FE-08).
