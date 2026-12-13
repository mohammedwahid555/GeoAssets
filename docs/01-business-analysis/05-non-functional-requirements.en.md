# 05 — Non-Functional Requirements

Targets marked *(proposed)* are not yet approved and are to be validated in Phase 3 (Engineering Planning). Targets marked *(approved)* were approved by the client (DEC-20).

| ID | Requirement | Source |
|---|---|---|
| NFR-I18N-01 | Full Arabic (RTL) and English (LTR) UI: labels, messages, validation, dates; **Arabic is the default**, user can switch. Dates Gregorian DD/MM/YYYY, Asia/Riyadh time zone; digit style decided in Product Design. | Brief, DEC-19 |
| NFR-I18N-02 | User-entered data (names, notes) stored as entered; no auto-translation. Category names in both languages. | OI-06, OI-07 |
| NFR-I18N-03 | Arabic search works with the normalization rules in BR-20. | DEC-30 |
| NFR-UX-01 | Works on desktop and mobile browsers (responsive, touch-friendly map). | Brief |
| NFR-UX-02 | Simple UX: register an asset from one form/screen; main actions reachable in ≤ 2 clicks/taps from home. *(proposed)* | Brief |
| NFR-UX-03 | Status never conveyed by color alone. | Brief |
| NFR-PERF-01 | Initial volume 50 user accounts / 10,000 assets is a starting size, not a maximum; 50 accounts do not imply 50 concurrent users; the design must not hard-cap it. | General, DEC-20 |
| NFR-PERF-02 | Page load ≤ 3 s *(approved)*, including the map with 10,000 assets; smooth pan/zoom and uncluttered dense areas *(proposed)*. | Brief, DEC-20 |
| NFR-PERF-03 | Search/filter result ≤ 2 s *(approved)*; proximity check ≤ 1 s *(proposed)*. | Brief, DEC-20 |
| NFR-PERF-04 | Performance-test conditions and environment (data volume, device/network profile, concurrency) shall be documented, and an engineering scalability study provided. | DEC-20 |
| NFR-SEC-01 | Authenticated access only; passwords never stored in plain text. | Brief |
| NFR-SEC-02 | Role permissions enforced server-side for every operation. | Brief |
| NFR-SEC-03 | Session management and brute-force protection. Password strength, failed-login limits, lockout and session timeout are defined in the engineering study with justification. | Brief, DEC-15 |
| NFR-SEC-04 | Input validation; uploads validated by real content type and size, not only extension. | Q7 |
| NFR-SEC-05 | Encrypted transport (HTTPS) for all traffic. | Brief |
| NFR-SEC-06 | Images not publicly enumerable; access requires authorization (method: engineering). | Q7 |
| NFR-SEC-07 | Technical/security logs: logins/failures, admin actions on users/assets/categories, errors — without storing secrets. | Q4 |
| NFR-DATA-01 | Integrity: unique asset numbers, no orphan categories, soft-deleted data retained. | Q2–Q6 |
| NFR-GEO-01 | Saudi Arabia geographic scope; Arabic map labels preferred. | Q10 |
| NFR-COST-01 | No paid service without prior client approval; licensing reviewed. | Q10 |
| NFR-ENV-01 | Demo/test environment; no production deployment or compliance certification required; basic security practices still apply. | General |
| NFR-DATA-02 | Test data prepared for demo/testing covering the initial target volume of 10,000 assets (Phase 4 item). | Q9, DEC-27 |
| NFR-BRW-01 | Latest stable versions of Chrome, Edge, Safari and Firefox. | DEC-23 |
