/* GeoAssets interactive prototype — pure rules (no DOM). Throw-away design artifact: it encodes the approved BA rules so
 * the design can be exercised; it is NOT the implementation and makes no technology decision. Tested by logic.test.js. */
(function (root) {
  const L = {};
  const MAX_NAME = 100, MAX_NOTES = 1000, MAX_IMAGE = 5 * 1024 * 1024, PROXIMITY_M = 10;
  L.limits = { MAX_NAME, MAX_NOTES, MAX_IMAGE, PROXIMITY_M };
  L.STATUSES = ['good', 'maintenance', 'out'];

  // BR-20 — normalization for matching only (stored/displayed data unchanged)
  L.normalize = s => String(s == null ? '' : s).normalize('NFC')
    .replace(/[ً-ْـ]/g, '')            // diacritics + tatweel
    .replace(/[أإآٱ]/g, 'ا')   // أ إ آ ٱ -> ا
    .replace(/ى/g, 'ي')                       // ى -> ي
    .replace(/ة/g, 'ه')                       // ة -> ه
    .toLowerCase().trim().replace(/\s+/g, ' ');
  const charLen = s => Array.from(s).length;

  // FR-AST-06 / BR-20..22 — text search over name and number only; filters combine with AND; newest first
  L.riyadhDay = iso => new Date(new Date(iso).getTime() + 3 * 3600e3).toISOString().slice(0, 10);   // Asia/Riyadh = UTC+3, no DST
  L.formatDate = iso => { const [y, m, d] = L.riyadhDay(iso).split('-'); return `${d}/${m}/${y}`; };
  L.validateRange = (from, to) => (from && to && from > to) ? 'range' : null;
  L.search = (assets, q) => {
    const nq = L.normalize(q.text || '');
    return assets.filter(a => !a.deleted
      && (!nq || L.normalize(a.name).includes(nq) || L.normalize(String(a.number)).includes(nq))
      && (!q.category || a.categoryId === q.category)
      && (!q.status || a.status === q.status)
      && (!q.from || L.riyadhDay(a.created) >= q.from)
      && (!q.to || L.riyadhDay(a.created) <= q.to))
      .sort((a, b) => (b.created < a.created ? -1 : b.created > a.created ? 1 : b.number - a.number));
  };
  L.paginate = (list, page, size) => {
    const pages = Math.max(1, Math.ceil(list.length / size)), p = Math.min(Math.max(1, page | 0 || 1), pages);
    return { items: list.slice((p - 1) * size, p * size), total: list.length, pages, page: p, from: list.length ? (p - 1) * size + 1 : 0, to: Math.min(p * size, list.length) };
  };

  // FR-AST-01 / FR-AST-10 / BR-11 / BR-18 — validation (returns {errors, value})
  L.validateAsset = v => {
    const errors = {}, name = String(v.name || '').trim(), notes = String(v.notes || '').trim();
    if (!name) errors.name = 'required'; else if (charLen(name) > MAX_NAME) errors.name = 'tooLong';
    if (charLen(notes) > MAX_NOTES) errors.notes = 'tooLong';
    if (!v.categoryId) errors.category = 'required';
    if (!L.STATUSES.includes(v.status)) errors.status = 'required';
    if (v.lat == null || v.lon == null) errors.location = 'required'; else if (!L.insideKsaDemo(v.lat, v.lon)) errors.location = 'outsideKsa';
    return { errors, value: { name, notes } };
  };
  // BR-05 — image rules (prototype can check declared type/size only; real-content validation is an engineering item)
  L.checkImage = f => (!['image/jpeg', 'image/png'].includes(f.type)) ? 'type' : (f.size > MAX_IMAGE ? 'size' : null);

  // BR-10 / FR-MAP-08 — PLACEHOLDER bounding box for the demo only. The real boundary source and method are decided in the Technical Specification.
  L.insideKsaDemo = (lat, lon) => lat >= 16 && lat <= 32.2 && lon >= 34.5 && lon <= 55.7;

  // BR-03 / FR-MAP-06 — same category, active, <= 10 m, excluding the asset itself
  L.distanceM = (a, b) => { const R = 6371008.8, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  L.nearby = (assets, p) => assets.filter(a => !a.deleted && a.id !== p.excludeId && a.categoryId === p.categoryId)
    .map(a => ({ a, d: L.distanceM(a, p) })).filter(x => x.d <= PROXIMITY_M).sort((x, y) => x.d - y.d);
  // proximity is checked on create, on location change and on category change only (DEC-17)
  L.needsProximityCheck = (old, nu) => !old || old.lat !== nu.lat || old.lon !== nu.lon || old.categoryId !== nu.categoryId;

  // BR-19 — usernames case-insensitive; passwords case-sensitive
  L.sameUser = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  L.login = (users, username, password) => users.find(u => L.sameUser(u.username, username) && u.password === password && u.active) || null;
  // FR-USR-05/06, BR-14/15 — returns an error key or null
  L.userChangeError = (users, actingId, targetId, change) => {
    const t = users.find(u => u.id === targetId), activeAdmins = users.filter(u => u.active && u.role === 'admin');
    if (actingId === targetId && (change.active === false || (change.role && change.role !== t.role))) return 'self';
    const leavesNone = t.active && t.role === 'admin' && (change.active === false || change.role === 'viewer') && activeAdmins.length <= 1;
    return leavesNone ? 'lastAdmin' : null;
  };
  // FR-CAT-03 / BR-04 — blocked when ANY asset (active or soft-deleted) uses it
  L.categoryDeleteBlocked = (assets, id) => assets.some(a => a.categoryId === id);
  L.categoryNameTaken = (cats, c, exceptId) => cats.some(x => x.id !== exceptId && (L.normalize(x.ar) === L.normalize(c.ar) || L.normalize(x.en) === L.normalize(c.en)));

  // FR-DSH — counts over active assets only
  L.dashboard = (assets, cats) => { const act = assets.filter(a => !a.deleted);
    return { total: act.length, byCategory: cats.map(c => ({ id: c.id, n: act.filter(a => a.categoryId === c.id).length })), byStatus: L.STATUSES.map(s => ({ s, n: act.filter(a => a.status === s).length })) }; };

  if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.GA = L;
})(typeof self !== 'undefined' ? self : this);
