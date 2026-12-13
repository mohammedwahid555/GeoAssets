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
| Dashboard indicators | ✔ | ✘ *(OI-09: default, to be confirmed)* |
| Manage user accounts (create, edit, role, deactivate, reset password) | ✔ | ✘ |
| Change own password | ✔ | ✔ *(OI-01)* |

Rules: one role per account · no self-registration · accounts exist only if created by an Admin · field data-entry role is a future enhancement (FE-08).
