# 04 — Business Rules

| ID | Rule | Source |
|---|---|---|
| BR-01 | Asset number is system-generated, unique, immutable; no mandated format. | Q2 |
| BR-02 | Delete = soft delete. Soft-deleted assets are hidden from list, map, search and dashboard. No UI to view/restore them in this version. | Q3 |
| BR-03 | Proximity: on saving a location, compare to **active** assets of the **same category** within **≤ 10 m**. If found → show warning; Admin may continue; no reason required. Different categories and soft-deleted assets are ignored. | Q5 |
| BR-04 | A category linked to any asset (active or soft-deleted) cannot be deleted. No automatic reassignment. | Q6 |
| BR-05 | Image: max one per asset, optional, JPG/PNG only, ≤ 5 MB. Storage/protection/processing decided in engineering. | Q7 |
| BR-06 | Only the **current** status is tracked. Status history is a future enhancement. | Q4 |
| BR-07 | Admin has full data/user management; Viewer is read-only. | Brief |
| BR-08 | User accounts are created/managed by Admin only; username + password login; no self-registration; no SSO. | Q1 |
| BR-09 | Registration date is system-set at creation. | Brief |
| BR-10 | Location is a single geographic point inside Saudi Arabia. *(assumption — OI-04)* | Q10 |
| BR-11 | Mandatory on create: name, category, status, location. Optional: image, notes. *(assumption — OI-08)* | Brief |
| BR-12 | Business history (e.g., status history) is distinct from technical/security logs. Only the latter are in scope. | Q4 |
