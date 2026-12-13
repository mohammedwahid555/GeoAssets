# منهجية إدارة المشروع والتتبع / Project Tracking & Traceability

> منهجية فقط — لا مهام تنفيذ ولا خطة هندسية نهائية قبل اعتماد BA (G1). الأمثلة من GeoAssets لكن القواعد قابلة لإعادة الاستخدام (انظر `AI-METHODOLOGY.md` §1).

## 1. سلسلة التتبع / Traceability chain
كل عنصر له **ID ثابت** ويشير إلى ما قبله وما بعده. لا يُقبل عنصر يتيم.

| الطبقة | العنصر (ID) | أين يعيش | يشير إلى |
|---|---|---|---|
| Business | Decision `DEC-NN`, Rule `BR-NN`, FR `FR-AREA-NN`, NFR `NFR-AREA-NN` | `docs/01-business-analysis` | المصدر (Brief / Q# / DEC) |
| Feature | `F-NN` | `12-feature-inventory.md` + GitHub issue (type:feature) | FR / BR / NFR |
| Acceptance | `AC-AREA-NN` | `13-acceptance-criteria.md` | FR / BR / NFR |
| Design | Screen/flow `D-NN` | `docs/02-product-design` | Feature, AC |
| Technical | Design element، `DEC-ENG-NN` | `docs/03-engineering-planning` | Feature, FR, NFR |
| Task | `#issue` (type:task) | GitHub | Feature, design element |
| Code | PR / commit | GitHub | Task (`Closes #`) + Feature ID |
| Test | Test Case `TC-<AC id>` + Test Run | `tests/` + GitHub (type:test-case) | AC |
| Defect | Bug `#issue` (type:bug) | GitHub | Feature, AC/TC الذي فشل، الإصدار |
| Release | Tag `vX.Y.Z` + Release notes | GitHub Releases | Features, Bugs المغلقة |
| Change | Change Request `CR-NN` | GitHub (type:change) | العناصر المتأثرة |

الفحص الآلي (`tools/check-docs.js`) يتأكد الآن من: كل FR/BR/NFR مربوط بوظيفة، وكل FR/BR له سيناريو قبول، وكل ID مُعرَّف، وتطابق الـ IDs بين العربية والإنجليزية. ويُوسَّع لاحقًا ليشمل Tasks/TCs.

## 2. تقسيم الـ Features
الوظيفة = قدرة ذات قيمة مستقلة يمكن تصميمها وتنفيذها واختبارها وقبولها منفصلة، ولها نتيجة واحدة قابلة للتحقق، وتكتمل في milestone واحد. نقسّم حسب **هدف المستخدم** لا حسب الشاشة أو الجدول؛ والقواعد المشتركة تذهب لوظائف جودة عابرة (Cross-cutting). التقسيم الحالي (17 وظيفة) في `12-feature-inventory.md`؛ ويُعاد النظر فيه فقط عبر Change Request.

## 3. دورة حياة كل عنصر

**Feature** (حالة لكل مرحلة، ثم حالة إجمالية):
`Proposed → BA-Approved → Designed → Planned → In-Implementation → In-Test → Accepted → Delivered` + حالات جانبية: `Blocked`, `Reopened`, `Dropped`.

| المرحلة | شرط الخروج لهذه الوظيفة |
|---|---|
| BA | متطلبات + قواعد + AC مكتملة ومربوطة؛ لا بنود مفتوحة تخصها؛ اعتماد G1 |
| Design | شاشات/تدفقات لكل FR/AC (عربي RTL وإنجليزي LTR، ديسكتوب وجوال)؛ مراجعة التصميم |
| Planning | تصميم تقني، مهام مقدّرة، حالات اختبار مشتقة من AC، مخاطر؛ اعتماد G3 |
| Implementation | كل Tasks مغلقة (Done)، PR مدموجة، اختبارات الوحدة/التكامل تمر |
| Test | كل TC المرتبطة تمر على بيئة موثقة؛ لا Bug مفتوح S1/S2 |
| Delivery | داخل إصدار موسوم، موثق في Release notes، مسلَّم للعميل |

**Task:** `Backlog → Ready → In-Progress → In-Review → Done` (+ `Blocked`).
**Test Case:** `Draft → Ready → Passed | Failed | Blocked` (+ `Retired`). تُشتق من AC بتقنيات: boundary values، equivalence classes، حالات الفشل والاستثناء.
**Bug:** `New → Triaged → Confirmed → In-Fix → Fixed → In-Verification → Closed` أو `Reopened`؛ ومخارج: `Rejected | Duplicate | Won't-Fix`. الشدة S1 (توقف/أمن/فقد بيانات)، S2 (AC لا يتحقق)، S3 (عيب جزئي)، S4 (تجميلي)؛ والأولوية مستقلة عن الشدة.

## 4. شروط الجاهزية والاكتمال
**Definition of Ready (Task):** مرتبطة بوظيفة وAC، تقدير، لا اعتماد معلّق، تصميم متاح.
**Definition of Done (Task):** الكود/المستند مدموج عبر PR مراجَع؛ اختبارات تمر؛ لا تحذيرات أمنية جديدة؛ التوثيق محدّث؛ الـ issue مغلقة بـ `Closes #`.
**Definition of Done (Feature):** (1) كل Tasks Done، (2) كل AC لها TC وكلها Passed على البيئة الموثقة، (3) لا Bug مفتوح S1/S2 وأي S3/S4 مقبول صراحةً، (4) التصميم المتفق عليه محفوظ (والانحرافات الجوهرية عُرضت للمراجعة — DEC-32)، (5) شروط الوظيفة الإضافية (§3 في سجل الوظائف) متحققة، (6) موثقة في Release notes، (7) قبول العميل.
لا تُعتبر وظيفة مكتملة بقول المنفِّذ: الدليل (نتائج TC، رابط PR) إلزامي.

## 5. إعادة فتح وظيفة مكتملة
1. Bug مؤكَّد (Confirmed) يخرق AC أو S1/S2 على وظيفة Done/Accepted/Delivered ← تتحول الوظيفة إلى `Reopened` (label) ويُربط الـ Bug بها.
2. **تحليل السبب:** عيب تنفيذ ← يُصلَح ضمن Implementation؛ عيب تصميم ← يعود للتصميم؛ عيب متطلب ← **Change Request** (لا يُصلَح بصمت).
3. **التحقق قبل الإغلاق:** (أ) اختبار انحدار يفشل أولًا ثم يمر بعد الإصلاح، (ب) إعادة تشغيل كل TC للوظيفة، (ج) smoke للوظائف المعتمدة عليها (عمود Depends on)، (د) التحقق يقوم به طرف غير المنفِّذ (مراجع/Tester/اختبار آلي) مع إرفاق الدليل، (هـ) فقط بعدها يُغلق الـ Bug وتعود الوظيفة إلى حالتها السابقة، (و) يُذكر الإصلاح في Release notes.
4. خطأ تكرر (Reopened ≥ 2) يُرفع لمراجعة السبب الجذري.

## 6. إدارة التغيير وتحليل الأثر
- كل تغيير بعد اعتماد مرحلة = **Change Request** (ما/لماذا/المصدر/البدائل).
- **تحليل الأثر آليًا:** البحث عن ID المتأثر عبر الوثائق والـ issues (الفحص الآلي يعرض كل مرجع)؛ ثم قائمة: Features، AC، تصميم، مهام، TCs، كود، إصدارات، وتقدير الجهد والتوكنز.
- القرار: تغيير تجاري/نطاق ← يعتمده العميل؛ تقني بلا أثر تجاري ← مالك المشروع.
- بعد الاعتماد: تُحدَّث وثائق BA وسجل القرارات أولًا ثم ما تحتها؛ وتُعاد حالة المراحل المتأثرة إلى `Needs-Review`؛ ويُسجل التغيير في `phase-status.md`؛ ويُوسَم baseline جديد.

## 7. قياس التقدم الفعلي
- **تقدم الوظيفة** = مجموع (وزن المرحلة × إنجازها) بأوزان مقترحة: BA 10، Design 15، Planning 15، Implementation 35، Test 15، Delivery 10 (%). تُعد المرحلة منجزة 100% فقط عند استيفاء شرط خروجها (لا تقدير شخصي).
- **تقدم المشروع** = متوسط تقدم الوظائف موزونًا بحجمها (Story points أو ساعات تقديرية).
- مؤشرات مساندة: نسبة AC التي لها TC، نسبة TC الناجحة، Bugs المفتوحة حسب الشدة، Reopen rate، Escaped defects (تُكتشف بعد G5)، زمن الدورة لكل وظيفة، المخطط مقابل الفعلي (وقت/توكنز/تكلفة — `time-and-efficiency-log.md`).
- تقرير حالة عند كل بوابة: جدول الوظائف × المراحل + المؤشرات + المخاطر.

## 8. الاستفادة من GitHub
| الغرض | الأداة |
|---|---|
| الوظائف والمهام والاختبارات والأخطاء والتغييرات | **Issues** بقوالب (`.github/ISSUE_TEMPLATE`) وlabels: `type:*`, `stage:*`, `status:*`, `severity:S1..S4`, `priority:P1..P3`, `feature:F-NN`, `gate:*` (`.github/labels.yml`) |
| المراحل والإصدارات | **Milestones**: `M1-BA … M6-Release`, `R1.0` |
| اللوحة والتقارير | **Projects** (حقول: Feature، Stage، Estimate، Actual time، Tokens) + تقارير burn-up |
| الربط | `Closes #n` في PR؛ قائمة Tasks داخل issue الوظيفة؛ ID الوظيفة في اسم الفرع والـ commit |
| الكود والمراجعة | GitHub Flow: فرع لكل Task `feat/F-08-search`، PR بقالب `PULL_REQUEST_TEMPLATE.md`، Conventional Commits |
| الاعتماد البشري | issue لكل بوابة (`gate:G1`…) بقائمة تحقق تُغلق **بواسطة الإنسان فقط**؛ مراجعة PR بـ Approve؛ وفرع `main` محمي |
| الإصدارات | Tags + **Releases** (Semantic Versioning) وRelease notes مولَّدة من الـ issues المغلقة |
| الفحوص الآلية | GitHub Actions (يُضاف بعد G1): `tools/check-docs.js` على كل PR، ثم الاختبارات/الأمان في Implementation |
| الشفافية | Baselines بوسوم (`phase-1-approved` …) |

## 9. الأدوار
العميل: يعتمد البوابات والتغييرات التجارية ويقبل الوظائف. مالك المشروع: يتحكم في الدمج والرفع ويغلق issues البوابات. الذكاء الاصطناعي: يصيغ ويراجع ويقترح ويحلل الأثر ويشغّل الفحوص ويجمع القياسات؛ **لا يعتمد ولا يغلق بوابة ولا يتحقق من إصلاحه وحده**.
