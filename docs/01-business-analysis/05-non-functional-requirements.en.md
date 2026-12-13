# 05 — Non-Functional Requirements

Numeric targets marked *(proposed)* are to be validated in Phase 2.

| ID | Requirement | Source |
|---|---|---|
| NFR-I18N-01 | Full Arabic (RTL) and English (LTR) UI: labels, messages, validation, dates; user can switch language. | Brief |
| NFR-I18N-02 | User-entered data (names, notes) stored as entered; no auto-translation. Category names in both languages. | OI-06, OI-07 |
| NFR-I18N-03 | Arabic search tolerant of common variants (e.g., hamza/alef forms, diacritics). *(proposed)* | OI-05 |
| NFR-UX-01 | Works on desktop and mobile browsers (responsive, touch-friendly map). | Brief |
| NFR-UX-02 | Simple UX: register an asset from one form/screen; main actions reachable in ≤ 2 clicks/taps from home. *(proposed)* | Brief |
| NFR-UX-03 | Status never conveyed by color alone. | Brief |
| NFR-PERF-01 | Initial volume 50 users / 10,000 assets is a starting size; design must not hard-cap it. | General |
| NFR-PERF-02 | With 10,000 assets, map is usable on a mid-range phone: initial view ≤ 3 s, pan/zoom smooth, dense areas not cluttered. *(proposed)* | Brief |
| NFR-PERF-03 | Search/filter result ≤ 2 s; proximity check ≤ 1 s. *(proposed)* | Brief |
| NFR-SEC-01 | Authenticated access only; passwords never stored in plain text. | Brief |
| NFR-SEC-02 | Role permissions enforced server-side for every operation. | Brief |
| NFR-SEC-03 | Session management with idle timeout; brute-force protection. Values: OI-01. | Brief |
| NFR-SEC-04 | Input validation; uploads validated by real content type and size, not only extension. | Q7 |
| NFR-SEC-05 | Encrypted transport (HTTPS) for all traffic. | Brief |
| NFR-SEC-06 | Images not publicly enumerable; access requires authorization (method: engineering). | Q7 |
| NFR-SEC-07 | Technical/security logs: logins/failures, admin actions on users/assets/categories, errors — without storing secrets. | Q4 |
| NFR-DATA-01 | Integrity: unique asset numbers, no orphan categories, soft-deleted data retained. | Q2–Q6 |
| NFR-GEO-01 | Saudi Arabia geographic scope; Arabic map labels preferred. | Q10 |
| NFR-COST-01 | No paid service without prior client approval; licensing reviewed. | Q10 |
| NFR-ENV-01 | Demo/test environment; no production deployment or compliance certification required; basic security practices still apply. | General |
| NFR-DATA-02 | Seed/test data prepared for demo and testing (Phase 3 item). | Q9 |
| NFR-BRW-01 | Latest two versions of Chrome, Edge, Safari, Firefox. *(OI-10)* | Brief |
