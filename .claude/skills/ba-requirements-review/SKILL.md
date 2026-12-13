---
name: ba-requirements-review
description: Review GeoAssets BA documents for completeness, ambiguity, contradictions, scope creep, traceability and AR/EN parity. Use before requesting client approval or after any BA edit.
---

# BA Requirements Review

Check and report (PASS / ISSUE with file+ID):
1. **Coverage** — every item in the client brief and Q&A (1–12 + general clarifications) maps to at least one FR/BR/NFR/DEC.
2. **Traceability** — no requirement without a source; no source without a requirement.
3. **Ambiguity** — flag vague words; each FR has testable acceptance criteria.
4. **Contradictions** — e.g. soft-deleted assets must be hidden in list/map/search/dashboard yet still block category deletion.
5. **Scope** — out-of-scope items (offline, import/export, reports, address fields, field role, SSO, status history, restore UI) appear only in `09-future-enhancements`.
6. **Technology leakage** — no stack/provider decisions in BA.
7. **Gaps** — authentication details, edge cases, validation rules, permissions per screen; log as OI with proposed default.
8. **Parity** — each `*.ar.md` has a `*.en.md` with identical IDs and counts.
9. **Roles** — Admin/Viewer matrix consistent across docs; server-side enforcement stated as NFR.

Output: a table of findings, then update `10-completeness-review`. Do not silently fix client-owned decisions.
