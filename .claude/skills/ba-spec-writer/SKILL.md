---
name: ba-spec-writer
description: Write or update GeoAssets Business Analysis requirements (FR/BR/NFR/OI/DEC) as bilingual AR+EN documents with IDs, sources and acceptance criteria. Use when drafting or changing anything under docs/01-business-analysis.
---

# BA Spec Writer

## Steps
1. Read `CLAUDE.md` rules and `docs/01-business-analysis/08-assumptions-risks-open-items.en.md` (decisions DEC-NN).
2. For each requirement write: **ID**, title, statement ("The system shall…"), actor, **source** (Brief / Q&A#N / Assumption OI-NN), priority (Must/Should), **acceptance criteria** (Given/When/Then, testable, measurable).
3. Keep it technology-neutral. No stack, DB, library or provider names.
4. Anything not sourced → create an Open Item with a proposed default; never present it as agreed.
5. Write the `.en.md` and `.ar.md` together; same IDs, same order, same criteria. Keep technical terms in English inside Arabic.
6. Update the traceability matrix in `10-completeness-review`.

## Style
Short, atomic, one requirement per ID. Avoid "etc.", "fast", "user-friendly" without a measurable criterion.
Use templates in `templates/`.
