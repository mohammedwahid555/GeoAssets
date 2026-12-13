# Design Decisions (D-NN)

Each decision is design-level (UX/visual). None selects a technology or architecture (that is Engineering Planning). Reviewers may override any D-NN; changes follow the agreed rule: substantial deviation from the approved design is shown for review, no recurring approvals (OI-19).

| ID | Decision | Why | Trace |
|---|---|---|---|
| D-01 | Navigation: top bar on desktop; bottom tab bar on phones. Admin sees Categories and Users, Viewer does not. | Reachable with one thumb; role-appropriate | F-14, NFR-UX-01 |
| D-02 | Western digits (0–9) in both languages; dates DD/MM/YYYY, Gregorian, Asia/Riyadh. | Consistency with search/date rules; resolves the digit-style question | BR-21, DEC-34 |
| D-03 | Status is never conveyed by colour alone: Good = green circle ✓, Needs maintenance = amber triangle !, Out of service = red square ✕ (map and lists). | Good/maintenance fills differ only 1.17:1; shape+glyph is the real cue | NFR-UX-02 |
| D-04 | Asset creation is one screen: fields, map picker and image together. | Fewest steps for field work | FR-AST-01 |
| D-05 | Proximity dialog has Cancel and Continue only; no reason field. | Client decision | FR-MAP-06 |
| D-06 | "Category in use" uses a generic message without counts. | Do not leak soft-deleted data | AC-CAT-07 |
| D-07 | List page size is 20; Previous/Next and "a–b of n". | Readable on phones; deterministic | FR-AST-06 |
| D-08 | Viewer: write controls are hidden and routes show a "no access" page. Real enforcement is server-side (F-15), not by hiding. | UX clarity vs security | F-15 |
| D-09 | Touch targets ≥ 44 px; focus ring always visible; dialogs close on Esc. | Accessibility | NFR-UX-02 |
| D-10 | Typography: system Arabic/Latin sans stack, 16 px base, 1.5 line height. | No font licensing or download | NFR-COST-01 |
| D-11 | Map: clustering at wide zoom, cluster click zooms in, marker click shows a card then Details. | Usable with 10,000 assets | FR-MAP-03, F-16 |
| D-12 | Location picker shows a 10 m ring around the pin and the same-category assets nearby. | Makes duplicates visible before saving | FR-MAP-06 |
| D-13 | Filters apply on change for selects, on Search for text/date; Clear resets all. | Predictable, fewer requests | FR-AST-06 |
| D-14 | Language switch is available on every screen including Login; choice persists on the device. | | NFR-I18N-01 |
| D-15 | Deactivated users are sent to Login with an explanatory message on their next action. | | FR-USR-07 |
| D-16 | Prototype map is schematic and says so on screen. | Avoids implying a provider choice | scope |
| D-17 | Mobile tables become cards; no horizontal scrolling. | | NFR-UX-01 |

## Open design questions (with proposed defaults)
| ID | Question | Proposed default |
|---|---|---|
| OQ-D1 | Final brand colour and logo? | Use the neutral blue in `design-system.md`; replace when the client supplies branding |
| OQ-D2 | Arabic and English display fonts? | System fonts (D-10) |
