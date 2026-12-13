/* Run: node docs/02-product-design/prototype/logic.test.js — checks that the prototype rules match the acceptance scenarios (13-acceptance-criteria.md). */
const L = require('./logic.js'); let pass = 0, fail = 0;
const t = (id, name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${name}`); };
const A = (o) => Object.assign({ id: 1, number: 100001, name: 'x', categoryId: 'c1', status: 'good', lat: 24.7, lon: 46.7, created: '2026-03-10T09:00:00Z', deleted: false }, o);
const dm = m => m / 111320;   // metres -> degrees latitude (approx.)

// search — BR-20
const sa = [A({ id: 1, name: 'أحمد' }), A({ id: 2, name: 'مدرسة النور' }), A({ id: 3, name: 'Pole A1', number: 555 }), A({ id: 4, name: 'notes only', deleted: false })];
t('AC-LST-05', 'ا/أ unify', L.search(sa, { text: 'احمد' }).length === 1);
t('AC-LST-05', 'ة/ه unify', L.search(sa, { text: 'مدرسه' }).length === 1);
t('AC-LST-05', 'diacritics + tatweel ignored in query', L.search(sa, { text: 'مَدرســة' }).length === 1);
t('AC-LST-05', 'stored data unchanged', sa[0].name === 'أحمد');
t('AC-LST-06', 'Latin case-insensitive', L.search(sa, { text: 'pole a1' }).length === 1);
t('AC-LST-03', 'search by number (partial)', L.search(sa, { text: '55' }).some(a => a.id === 3));
t('AC-LST-04', 'notes are not searched', L.search([A({ name: 'a', notes: 'secret' })], { text: 'secret' }).length === 0);
t('AC-LST-11', 'special characters literal (no error)', (() => { try { return L.search(sa, { text: '%_\\[](' }).length === 0; } catch (e) { return false; } })());
t('AC-LST-12', 'soft-deleted never returned', L.search([A({ name: 'gone', deleted: true })], { text: 'gone' }).length === 0);
// filters — BR-21
const fa = [A({ id: 1, created: '2026-03-10T20:59:59Z' }), A({ id: 2, created: '2026-03-10T21:00:00Z' }), A({ id: 3, created: '2026-03-12T09:00:00Z', status: 'out', categoryId: 'c2' })];
t('AC-LST-08', 'date range inclusive, Riyadh days (20:59Z=10/03, 21:00Z=11/03)', L.search(fa, { from: '2026-03-11', to: '2026-03-11' }).map(a => a.id).join() === '2');
t('AC-LST-08', 'filters combine with AND', L.search(fa, { category: 'c2', status: 'out' }).length === 1 && L.search(fa, { category: 'c2', status: 'good' }).length === 0);
t('AC-LST-09', 'from > to is invalid', L.validateRange('2026-03-12', '2026-03-10') === 'range' && L.validateRange('2026-03-12', '') === null);
t('AC-LST-01', 'newest first', L.search(fa, {})[0].id === 3);
t('AC-LST-13', 'page beyond range clamps to last page', L.paginate(Array(45).fill(0), 99, 20).page === 3 && L.paginate([], 1, 20).total === 0);
t('AC-AST-09', 'date shown DD/MM/YYYY in Riyadh time', L.formatDate('2026-03-10T21:30:00Z') === '11/03/2026');
// validation — BR-18 / BR-11
const base = { name: 'ok', categoryId: 'c1', status: 'good', lat: 24.7, lon: 46.7 };
t('AC-AST-03', 'name 100 ok / 101 rejected', !L.validateAsset({ ...base, name: 'a'.repeat(100) }).errors.name && L.validateAsset({ ...base, name: 'a'.repeat(101) }).errors.name === 'tooLong');
t('AC-AST-04', 'notes 1000 ok / 1001 rejected', !L.validateAsset({ ...base, notes: 'a'.repeat(1000) }).errors.notes && L.validateAsset({ ...base, notes: 'a'.repeat(1001) }).errors.notes === 'tooLong');
t('AC-AST-05', 'whitespace-only name rejected, trimmed otherwise', L.validateAsset({ ...base, name: '   ' }).errors.name === 'required' && L.validateAsset({ ...base, name: '  عمود  ' }).value.name === 'عمود');
t('AC-AST-02', 'mandatory fields', Object.keys(L.validateAsset({}).errors).sort().join() === 'category,location,name,status');
t('AC-AST-07', 'status limited to 3 values', L.validateAsset({ ...base, status: 'broken' }).errors.status === 'required');
t('AC-LOC-02', 'location outside KSA rejected', L.validateAsset({ ...base, lat: 30.04, lon: 31.23 }).errors.location === 'outsideKsa');
t('AC-IMG-01', 'JPG/PNG <= 5MB ok', L.checkImage({ type: 'image/jpeg', size: 5 * 1024 * 1024 }) === null && L.checkImage({ type: 'image/png', size: 1 }) === null);
t('AC-IMG-02', 'just above 5MB rejected', L.checkImage({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }) === 'size');
t('AC-IMG-03', 'other types rejected', L.checkImage({ type: 'image/gif', size: 1 }) === 'type' && L.checkImage({ type: 'application/pdf', size: 1 }) === 'type');
// proximity — BR-03
const P = { lat: 24.7, lon: 46.7, categoryId: 'c1' };
const pa = [A({ id: 1, lat: 24.7 + dm(9.5) }), A({ id: 2, lat: 24.7 + dm(10.6), categoryId: 'c1' }), A({ id: 3, lat: 24.7 + dm(3), categoryId: 'c2' }), A({ id: 4, lat: 24.7 + dm(2), deleted: true })];
t('AC-PRX-01', 'warns for active same-category within 10 m, with distance', L.nearby(pa, P).length === 1 && L.nearby(pa, P)[0].a.id === 1 && Math.abs(L.nearby(pa, P)[0].d - 9.5) < 0.1);
t('AC-PRX-02', 'boundary: 10.6 m does not warn', !L.nearby(pa, P).some(x => x.a.id === 2));
t('AC-PRX-03', 'other category ignored', !L.nearby(pa, P).some(x => x.a.id === 3));
t('AC-PRX-04', 'soft-deleted ignored', !L.nearby(pa, P).some(x => x.a.id === 4));
t('AC-PRX-05', 'edited asset excluded from its own check', L.nearby(pa, { ...P, excludeId: 1 }).length === 0);
t('AC-PRX-07', 'no check when location & category unchanged', L.needsProximityCheck(A({}), A({ name: 'new' })) === false && L.needsProximityCheck(A({}), A({ categoryId: 'c2' })) === true && L.needsProximityCheck(null, A({})) === true);
// users — BR-19 / BR-14 / BR-15
const U = [{ id: 1, username: 'Admin', password: 'Pass@123', role: 'admin', active: true }, { id: 2, username: 'admin2', password: 'x', role: 'admin', active: true }, { id: 3, username: 'viewer', password: 'v', role: 'viewer', active: true }, { id: 4, username: 'old', password: 'o', role: 'viewer', active: false }];
t('AC-AUTH-04', 'username case-insensitive', !!L.login(U, 'aDMIN', 'Pass@123'));
t('AC-AUTH-03', 'password case-sensitive', L.login(U, 'admin', 'pass@123') === null);
t('AC-AUTH-05', 'deactivated user cannot log in', L.login(U, 'old', 'o') === null);
t('AC-USR-02', 'duplicate username ignoring case', L.sameUser('Ali', 'ALI'));
t('AC-USR-10', 'admin cannot deactivate self / change own role', L.userChangeError(U, 1, 1, { active: false }) === 'self' && L.userChangeError(U, 1, 1, { role: 'viewer' }) === 'self');
t('AC-USR-09', 'last active admin protected', L.userChangeError(U.map(u => u.id === 2 ? { ...u, active: false } : u), 3, 1, { active: false }) === 'lastAdmin' && L.userChangeError(U, 2, 1, { active: false }) === null);
// categories & dashboard
const ca = [A({ id: 1, categoryId: 'c3', deleted: true }), A({ id: 2, categoryId: 'c1' })];
t('AC-CAT-07', 'category used only by soft-deleted assets is blocked', L.categoryDeleteBlocked(ca, 'c3') && L.categoryDeleteBlocked(ca, 'c1') && !L.categoryDeleteBlocked(ca, 'c9'));
t('AC-CAT-03', 'unique name per language (normalized)', L.categoryNameTaken([{ id: 'c1', ar: 'الأشجار', en: 'Trees' }], { ar: 'الاشجار', en: 'X' }));
const d = L.dashboard([A({ id: 1 }), A({ id: 2, status: 'out' }), A({ id: 3, deleted: true })], [{ id: 'c1' }, { id: 'c2' }]);
t('AC-DSH-01..04', 'counts exclude deleted; sums equal total; empty categories show 0', d.total === 2 && d.byCategory.reduce((s, x) => s + x.n, 0) === 2 && d.byCategory[1].n === 0 && d.byStatus.reduce((s, x) => s + x.n, 0) === 2);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
