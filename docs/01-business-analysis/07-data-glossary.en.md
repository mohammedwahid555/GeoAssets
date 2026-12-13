# 07 — Data Glossary (conceptual, not a database design)

## Terms
| Term | Meaning |
|---|---|
| Asset | A physical field item registered in the system. |
| Active asset | Asset not soft-deleted. |
| Soft-deleted asset | Asset flagged deleted; hidden from all views but retained. |
| Category | Classification of assets (e.g., street lights, trees, signage). |
| Status | Current condition: Good / Needs maintenance / Out of service. |
| Proximity warning | Alert when an active same-category asset exists within ≤ 10 m. |
| Admin / Viewer | The two roles. |

## Entities (conceptual)
**Asset:** asset number (auto, unique, immutable) · name (≤100) · category · status · location (single point, lat/long) · image (0..1) · notes (≤1,000) · registration date · deleted flag.
**Category:** name (AR) · name (EN) — unique; cannot be deleted while any asset references it.
**User:** username (unique, case-insensitive) · display name · role · active flag · password (protected).

Relations: Category 1—* Asset. Roles per user: exactly one.
