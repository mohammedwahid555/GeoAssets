# 12 — Feature Inventory / سجل الوظائف (Features)

> Single bilingual file (names in AR/EN, IDs shared) — proposed documentation policy, see `docs/00-workflow/AI-METHODOLOGY.md` §6 (OI-22).
> طريقة التقسيم والتتبع وتعريف الاكتمال: `docs/00-workflow/PROJECT-TRACKING.md`.

## 1. How features were identified / كيف قُسِّمت الوظائف
A **Feature** is a user-visible (or quality-critical) capability that: (1) delivers value on its own, (2) can be designed, implemented, tested and accepted independently, (3) has a clear owner role, (4) is small enough to finish in one milestone. Rules used: split by **user goal** (not by screen or table); keep one feature = one verifiable outcome; put rules shared by many features into **cross-cutting quality features** (F-14…F-17); features with the same actor and the same data lifecycle stay together. 13 functional + 4 cross-cutting = 17 features (no fixed target; revise through change control).

## 2. Inventory and traceability / السجل وربطه بالمتطلبات

| ID | Feature (EN) | الوظيفة (AR) | FR | BR | NFR | Acceptance scenarios | Depends on |
|---|---|---|---|---|---|---|---|
| F-01 | Authentication & session | تسجيل الدخول والجلسة | FR-AUTH-01, FR-AUTH-02, FR-AUTH-03, FR-AUTH-04 | BR-08, BR-19 | NFR-SEC-01, NFR-SEC-03 | AC-AUTH-01…09 | — |
| F-02 | User management | إدارة المستخدمين | FR-USR-01, FR-USR-02, FR-USR-03, FR-USR-04, FR-USR-05, FR-USR-06, FR-USR-07 | BR-07, BR-13, BR-14, BR-15, BR-16 | — | AC-USR-01…12 | F-01 |
| F-03 | Category management | إدارة التصنيفات | FR-CAT-01, FR-CAT-02, FR-CAT-03, FR-CAT-04 | BR-04 | — | AC-CAT-01…09 | F-01 |
| F-04 | Asset registration | تسجيل أصل | FR-AST-01, FR-AST-02, FR-AST-03, FR-AST-09, FR-AST-10 | BR-01, BR-06, BR-09, BR-11, BR-18 | — | AC-AST-01…11 | F-01, F-03, F-09 |
| F-05 | Asset editing | تعديل أصل | FR-AST-04 | BR-06 | — | AC-EDT-01…05 | F-04 |
| F-06 | Asset image | صورة الأصل | FR-AST-08 | BR-05 | NFR-SEC-04, NFR-SEC-06 | AC-IMG-01…08 | F-04 |
| F-07 | Asset soft deletion | حذف أصل (منطقي) | FR-AST-05 | BR-02 | NFR-DATA-01 | AC-DEL-01…07 | F-04 |
| F-08 | Asset list, search & filters | قائمة الأصول والبحث والفلاتر | FR-AST-06 | BR-20, BR-21, BR-22 | NFR-I18N-03 | AC-LST-01…15 | F-04 |
| F-09 | Location selection & KSA validation | تحديد الموقع والتحقق من حدود المملكة | FR-MAP-01, FR-MAP-07, FR-MAP-08, FR-MAP-09 | BR-10 | NFR-GEO-01 | AC-LOC-01…08 | F-01 |
| F-10 | Nearby-duplicate warning | تحذير الأصول المتقاربة | FR-MAP-06 | BR-03 | — | AC-PRX-01…10 | F-09 |
| F-11 | Interactive map | الخريطة التفاعلية | FR-MAP-02, FR-MAP-03, FR-MAP-04, FR-MAP-05 | — | NFR-UX-03 | AC-MAP-01…07 | F-08, F-09 |
| F-12 | Asset details | تفاصيل الأصل | FR-AST-07 | — | — | AC-DTL-01…03 | F-04 |
| F-13 | Dashboard | لوحة المؤشرات | FR-DSH-01, FR-DSH-02, FR-DSH-03, FR-DSH-04 | BR-02 | — | AC-DSH-01…06 | F-04 |
| F-14 | Localization, RTL & responsive UI | اللغتين وRTL والتجاوب | — | BR-17 | NFR-I18N-01, NFR-I18N-02, NFR-UX-01, NFR-UX-02, NFR-BRW-01 | AC-I18N-01…06 | all UI features |
| F-15 | Security, authorization & logging | الأمان والصلاحيات والسجلات | — | BR-12 | NFR-SEC-02, NFR-SEC-05, NFR-SEC-07, NFR-ENV-01 | AC-SEC-01…06 | all |
| F-16 | Performance & scalability | الأداء وقابلية التوسع | — | — | NFR-PERF-01, NFR-PERF-02, NFR-PERF-03, NFR-PERF-04, NFR-COST-01 | AC-PRF-01…04 | F-08, F-11 |
| F-17 | Test data | بيانات الاختبار | — | — | NFR-DATA-02 | AC-DAT-01…03 | F-04 |

Notes: FR-CAT-02 is delivered with F-03 (and displayed wherever categories appear). Roles matrix (`02`) applies to every feature. Future enhancements (`09`) are **not** features of this release.

## 3. Feature-specific completion conditions / شروط اكتمال الوظيفة
Every feature must meet the **generic Definition of Done** in `PROJECT-TRACKING.md` §4, plus:

| Feature | Additional completion conditions |
|---|---|
| F-01 | No user-enumeration in error messages; deactivated users blocked (AC-AUTH-05). |
| F-02 | Concurrency scenario AC-USR-09 passes; no user-delete path exists. |
| F-03 | Block-delete message verified not to leak hidden asset data (AC-CAT-07). |
| F-04 | All validation limits tested at boundary values (100/101, 1,000/1,001). |
| F-05 | Proximity check on edit verified together with F-10. |
| F-06 | Real-content type validation verified with a renamed non-image file (AC-IMG-03). |
| F-07 | Hidden everywhere verified: list, map, search, dashboard, direct URL. |
| F-08 | Arabic normalization examples pass (AC-LST-05); same result set as map (AC-LST-14). |
| F-09 | Boundary method from Technical Specification implemented; GPS-denied path works. |
| F-10 | Boundary distance cases (10 m / just above) pass. |
| F-11 | Measured on the documented performance environment with 10,000 assets (AC-MAP-06). |
| F-14 | Both languages and both directions reviewed on desktop and phone. |
| F-16 | Performance report includes environment, data volume, device/network profile. |
| F-17 | Dataset includes near-duplicate pairs, soft-deleted assets, mixed-language names. |

## 4. Progress tracker / تتبع التقدم
Stage values: `—` not started · `Drafted` · `In review` · `Approved` · `In progress` · `Done`. (Stage definitions and exit rules: `PROJECT-TRACKING.md` §3.) After G1 the live tracker moves to GitHub Projects (one issue per feature, §9 there); this table remains the baseline snapshot per gate.

| ID | BA | Design | Planning | Implementation | Test | Delivery |
|---|---|---|---|---|---|---|
| F-01 … F-14 | Approved (G1) | Drafted (submitted, pending review) | — | — | — | — |
| F-15 … F-17 | Approved (G1) | n/a (non-visual) | — | — | — | — |

Progress metric: a feature counts as complete only at **Done** in every stage; overall progress = Σ(feature weight × stage completion) as defined in `PROJECT-TRACKING.md` §7.
