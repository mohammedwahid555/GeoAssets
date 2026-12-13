# 04 — Business Rules

| ID | Rule | Source |
|---|---|---|
| BR-01 | Asset number is system-generated, unique, immutable; no mandated format. | Q2 |
| BR-02 | Delete = soft delete. Soft-deleted assets are hidden from list, map, search and dashboard. No UI to view/restore them in this version. | Q3 |
| BR-03 | Proximity is checked when creating an asset, changing its location, or changing its category: compare with other **active** assets of the **same category** within **≤ 10 m**, excluding the asset being edited and soft-deleted assets. If found → warning; user may continue; no reason required. | Q5, DEC-17 |
| BR-04 | A category linked to any asset (active or soft-deleted) cannot be deleted. No automatic reassignment. The refusal message must not reveal details of hidden assets. | Q6 |
| BR-05 | Image: max one per asset, optional, JPG/PNG only (validated by real content), ≤ 5 MB. The image of a soft-deleted asset is retained but not exposed to users. Storage/protection/processing decided in engineering. | Q7, DEC-22 |
| BR-06 | Only the **current** status is tracked. Status history is a future enhancement. | Q4 |
| BR-07 | Admin has full data/user management; Viewer is read-only. | Brief |
| BR-08 | User accounts are created/managed by Admin only; username + case-sensitive password; no self-registration, no SSO, no self-service password change, no forced first-login change, no email/phone recovery. Password strength, failed-login handling and lockout are defined in the engineering study with justification. | Q1, DEC-15 |
| BR-09 | Registration date is system-set at creation. | Brief |
| BR-10 | Location is a single geographic point **inside the borders of Saudi Arabia**; saving outside is not allowed. Boundary source and verification method: Technical Specification. | Q10, DEC-18 |
| BR-11 | Mandatory on create: name, category, status, location. Optional: image, notes. | Brief, DEC-22 |
| BR-12 | Business history (e.g., status history) is distinct from technical/security logs. Only the latter are in scope. | Q4 |
| BR-13 | Users are never permanently deleted; they are activated/deactivated. A deactivated user cannot log in. | DEC-16 |
| BR-14 | Multiple Admins are allowed; at least one active Admin must always exist. | DEC-16 |
| BR-15 | An Admin cannot deactivate own account or change own role. | DEC-16 |
| BR-16 | Role change or deactivation applies from the user's next protected request. | DEC-16 |
| BR-17 | Gregorian calendar, DD/MM/YYYY, Asia/Riyadh time zone; Arabic is the default language, switchable to English; digit style is decided in Product Design. | DEC-19 |
| BR-18 | Field limits: asset name 1–100 characters, notes 0–1,000 characters (counted as characters after trimming leading/trailing spaces). Name must not be whitespace-only. | DEC-28 |
| BR-19 | Username is compared case-insensitively for uniqueness and login; password is case-sensitive. | DEC-29 |
| BR-20 | Search rules: (1) fields searched: asset name and asset number only; (2) Latin letters case-insensitive; (3) query trimmed, repeated spaces collapsed; empty query = no text filter; (4) partial (substring) match; (5) Arabic normalization applied to both query and stored text **for matching only** (stored/displayed data unchanged): ignore diacritics (U+064B–U+0652) and tatweel (U+0640); unify alef forms أ إ آ ٱ → ا; unify ى → ي; unify ة → ه; hamza on و/ي (ؤ ئ) is not unified; (6) special characters are literal text. *Not mandatory (search-behavior enhancements, studied later): digit normalization (Arabic-Indic/Persian → 0–9) and multi-word behavior (proposed: every word must match).* | DEC-21, DEC-30, DEC-33 |
| BR-21 | Filters: category, status, registration-date range (inclusive, calendar days in Asia/Riyadh, either bound optional, from ≤ to). All active filters and the text search combine with AND. *(OI-21)* | DEC-21 |
| BR-22 | Lists are ordered by registration date, newest first, and paginated; page-size and display details are decided in Product Design. | DEC-25 |
