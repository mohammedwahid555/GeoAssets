/* GeoAssets interactive prototype (design artifact, mock data, no backend, no framework decision). See ../screens.md for the screen ↔ feature ↔ AC map. */
(function () {
  'use strict';
  const L = window.GA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PAGE = 20, CENTER = { lat: 24.7136, lon: 46.6753 };

  // ---------- strings (UI content is bilingual; Western digits in both languages — decision D-02)
  const T = {
    ar: { app: 'GeoAssets — إدارة الأصول الجغرافية', schematic: 'خريطة تخطيطية للنموذج — يُحدَّد مزوّد الخرائط في مرحلة التخطيط الهندسي', login: 'تسجيل الدخول', username: 'اسم المستخدم', password: 'كلمة المرور', signIn: 'دخول', signOut: 'خروج', loginErr: 'اسم المستخدم أو كلمة المرور غير صحيحة.', hint: 'نموذج تجريبي — مستخدمون: admin أو admin2 أو viewer — كلمة المرور Pass@123 (حساسة لحالة الأحرف، واسم المستخدم لا)',
      assets: 'الأصول', map: 'الخريطة', dashboard: 'المؤشرات', categories: 'التصنيفات', users: 'المستخدمون', admin: 'مدير', viewer: 'استعراض', lang: 'English', gps: 'موقع الجهاز (تجريبي)', granted: 'مسموح', denied: 'مرفوض',
      good: 'بحالة جيدة', maintenance: 'يحتاج إلى صيانة', out: 'خارج الخدمة', search: 'بحث بالاسم أو رقم الأصل', category: 'التصنيف', status: 'الحالة', from: 'من تاريخ', to: 'إلى تاريخ', all: 'الكل', apply: 'بحث', clear: 'مسح', range: 'تاريخ البداية بعد تاريخ النهاية.',
      number: 'رقم الأصل', name: 'اسم الأصل', registered: 'تاريخ التسجيل', notes: 'الملاحظات', location: 'الموقع', image: 'الصورة', newAsset: 'أصل جديد', editAsset: 'تعديل الأصل', results: (a, b, n) => `${a}–${b} من ${n}`, prev: 'السابق', next: 'التالي', none: 'لا توجد نتائج مطابقة.', noImage: 'لا توجد صورة',
      edit: 'تعديل', del: 'حذف', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق', showOnMap: 'عرض على الخريطة', details: 'التفاصيل', backList: 'رجوع للقائمة',
      pick: 'حدّد الموقع بالنقر على الخريطة ويمكنك سحب الخريطة وتكبيرها.', useGps: 'استخدام موقعي الحالي', gpsDenied: 'تعذّر الوصول لموقع الجهاز. حدّد الموقع يدويًا على الخريطة.', demoOut: '[تجريبي] نقطة خارج المملكة', legend: 'دليل الرموز', chooseImg: 'اختيار صورة (JPG أو PNG، حتى 5 MB)', removeImg: 'إزالة الصورة',
      eRequired: 'هذا الحقل مطلوب.', eTooLong: (m) => `تجاوز الحد الأقصى (${m} حرف).`, eOut: 'الموقع خارج حدود المملكة العربية السعودية ولا يمكن حفظه.', eLoc: 'حدّد موقع الأصل على الخريطة.', eImgType: 'نوع الملف غير مدعوم. المسموح JPG وPNG فقط.', eImgSize: 'حجم الصورة يتجاوز 5 MB.', fixErrors: 'يرجى تصحيح الحقول المظللة.',
      nearTitle: 'أصول متقاربة من نفس التصنيف', nearBody: 'يوجد أصل نشط من نفس التصنيف على بعد 10 أمتار أو أقل. تأكد أنك لا تسجّل الأصل نفسه مرتين.', meters: 'م', cont: 'متابعة الحفظ',
      delTitle: 'حذف الأصل؟', delBody: 'سيختفي الأصل من القائمة والخريطة والبحث والمؤشرات.', saved: 'تم الحفظ.', deleted: 'تم حذف الأصل.', notFound: 'العنصر غير موجود.', forbidden: 'ليست لديك صلاحية لهذه الصفحة.',
      total: 'إجمالي الأصول', byCat: 'حسب التصنيف', byStatus: 'حسب الحالة',
      catAr: 'الاسم بالعربية', catEn: 'الاسم بالإنجليزية', addCat: 'تصنيف جديد', catInUse: 'لا يمكن حذف هذا التصنيف لأنه مستخدم.', catDup: 'اسم التصنيف مستخدم بالفعل بهذه اللغة.', delCatTitle: 'حذف التصنيف؟',
      uName: 'اسم المستخدم', uDisplay: 'الاسم المعروض', role: 'الدور', active: 'نشط', inactive: 'معطّل', newUser: 'مستخدم جديد', deactivate: 'تعطيل', activate: 'تفعيل', resetPw: 'إعادة تعيين كلمة المرور', newPw: 'كلمة المرور الجديدة', uDup: 'اسم المستخدم مستخدم بالفعل (دون اعتبار حالة الأحرف).', uSelf: 'لا يمكنك تعطيل حسابك أو تغيير دورك بنفسك.', uLast: 'يجب أن يبقى مدير نشط واحد على الأقل.', deactivated: 'تم تعطيل حسابك. سجّل الدخول من جديد.', pwDone: 'تم تعيين كلمة المرور.' },
    en: { app: 'GeoAssets — Geographic Asset Management', schematic: 'Schematic prototype map — the map provider is chosen in Engineering Planning', login: 'Sign in', username: 'Username', password: 'Password', signIn: 'Sign in', signOut: 'Sign out', loginErr: 'Incorrect username or password.', hint: 'Prototype — users: admin, admin2 or viewer — password Pass@123 (password is case-sensitive, username is not)',
      assets: 'Assets', map: 'Map', dashboard: 'Dashboard', categories: 'Categories', users: 'Users', admin: 'Admin', viewer: 'Viewer', lang: 'العربية', gps: 'Device location (demo)', granted: 'Granted', denied: 'Denied',
      good: 'Good', maintenance: 'Needs maintenance', out: 'Out of service', search: 'Search by name or asset number', category: 'Category', status: 'Status', from: 'From date', to: 'To date', all: 'All', apply: 'Search', clear: 'Clear', range: 'The start date is after the end date.',
      number: 'Asset number', name: 'Asset name', registered: 'Registered', notes: 'Notes', location: 'Location', image: 'Image', newAsset: 'New asset', editAsset: 'Edit asset', results: (a, b, n) => `${a}–${b} of ${n}`, prev: 'Previous', next: 'Next', none: 'No matching results.', noImage: 'No image',
      edit: 'Edit', del: 'Delete', save: 'Save', cancel: 'Cancel', close: 'Close', showOnMap: 'Show on map', details: 'Details', backList: 'Back to list',
      pick: 'Click the map to set the location; drag to pan and zoom with the buttons.', useGps: 'Use my current location', gpsDenied: 'Device location is unavailable. Pick the location manually on the map.', demoOut: '[demo] point outside the Kingdom', legend: 'Legend', chooseImg: 'Choose image (JPG or PNG, up to 5 MB)', removeImg: 'Remove image',
      eRequired: 'This field is required.', eTooLong: (m) => `Too long (maximum ${m} characters).`, eOut: 'The location is outside Saudi Arabia and cannot be saved.', eLoc: 'Set the asset location on the map.', eImgType: 'Unsupported file type. Only JPG and PNG are allowed.', eImgSize: 'The image is larger than 5 MB.', fixErrors: 'Please fix the highlighted fields.',
      nearTitle: 'Nearby assets of the same category', nearBody: 'An active asset of the same category is within 10 metres. Make sure you are not registering the same asset twice.', meters: 'm', cont: 'Continue saving',
      delTitle: 'Delete this asset?', delBody: 'It will disappear from the list, map, search and dashboard.', saved: 'Saved.', deleted: 'Asset deleted.', notFound: 'Item not found.', forbidden: 'You do not have access to this page.',
      total: 'Total assets', byCat: 'By category', byStatus: 'By status',
      catAr: 'Arabic name', catEn: 'English name', addCat: 'New category', catInUse: 'This category cannot be deleted because it is in use.', catDup: 'This category name already exists in that language.', delCatTitle: 'Delete this category?',
      uName: 'Username', uDisplay: 'Display name', role: 'Role', active: 'Active', inactive: 'Deactivated', newUser: 'New user', deactivate: 'Deactivate', activate: 'Activate', resetPw: 'Reset password', newPw: 'New password', uDup: 'This username already exists (letter case is ignored).', uSelf: 'You cannot deactivate your own account or change your own role.', uLast: 'At least one active Admin must remain.', deactivated: 'Your account was deactivated. Please sign in again.', pwDone: 'Password set.' },
  };

  // ---------- mock data (deterministic)
  function seed() {
    let s = 42; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const cats = [{ id: 'c1', ar: 'أعمدة الإنارة', en: 'Street lights' }, { id: 'c2', ar: 'الأشجار', en: 'Trees' }, { id: 'c3', ar: 'اللوحات الإرشادية', en: 'Signage' }, { id: 'c4', ar: 'المقاعد', en: 'Benches' }];
    const base = { c1: ['عمود إنارة', 'Light pole'], c2: ['شجرة', 'Tree'], c3: ['لوحة إرشادية', 'Sign'], c4: ['مقعد', 'Bench'] };
    const assets = [], mk = (i, o) => assets.push(Object.assign({ id: i, number: 100000 + i, notes: '', image: null, deleted: false }, o));
    for (let i = 1; i <= 180; i++) {
      const r = rnd(), cid = i % 17 === 0 ? 'c4' : (r < .5 ? 'c1' : r < .8 ? 'c2' : 'c3'), r2 = rnd();
      mk(i, { name: `${base[cid][i % 2]} ${i}`, categoryId: cid, status: r2 < .7 ? 'good' : r2 < .9 ? 'maintenance' : 'out', deleted: cid === 'c4',
        lat: CENTER.lat + (rnd() - .5) * 3000 / 110574, lon: CENTER.lon + (rnd() - .5) * 3000 / (111320 * Math.cos(CENTER.lat * Math.PI / 180)),
        created: new Date(Date.UTC(2026, 0, 1) + rnd() * 340 * 864e5).toISOString() });
    }
    mk(9001, { name: 'عمود إنارة — تقاطع العليا', categoryId: 'c1', status: 'good', lat: CENTER.lat, lon: CENTER.lon, created: '2026-06-02T08:00:00Z', notes: 'نموذج للتحذير من التقارب: جرّب تسجيل عمود إنارة على بعد أقل من 10 أمتار.' });
    mk(9002, { name: 'إشارة مرورية - مدرسة النور', categoryId: 'c3', status: 'maintenance', lat: CENTER.lat + .0009, lon: CENTER.lon + .0009, created: '2026-07-15T10:00:00Z', notes: 'جرّب البحث: "مدرسه" أو "اشاره".' });
    mk(9003, { name: 'Palm tree — King Fahd Rd', categoryId: 'c2', status: 'out', lat: CENTER.lat - .0008, lon: CENTER.lon + .0004, created: '2026-08-21T07:30:00Z' });
    const users = [{ id: 1, username: 'admin', display: 'Administrator', password: 'Pass@123', role: 'admin', active: true }, { id: 2, username: 'admin2', display: 'Sara A.', password: 'Pass@123', role: 'admin', active: true },
      { id: 3, username: 'viewer', display: 'Omar K.', password: 'Pass@123', role: 'viewer', active: true }, { id: 4, username: 'former', display: 'Former user', password: 'Pass@123', role: 'viewer', active: false }];
    return { cats, assets, users, nextAssetId: 9100, nextNumber: 100181, nextUserId: 5 };
  }

  const S = Object.assign(seed(), { lang: localStorage.getItem('lang') || 'ar', user: null, gps: 'granted', filters: { text: '', category: '', status: '', from: '', to: '', page: 1 }, draft: null, modal: null, toast: '', selected: null,
    mapView: { lat: CENTER.lat, lon: CENTER.lon, scale: 12 }, pickView: { lat: CENTER.lat, lon: CENTER.lon, scale: 2 }, errors: {} });
  const t = (k, ...a) => { const v = T[S.lang][k]; return typeof v === 'function' ? v(...a) : (v == null ? k : v); };
  const catName = id => { const c = S.cats.find(x => x.id === id); return c ? c[S.lang] : '—'; };
  const isAdmin = () => S.user && S.user.role === 'admin';
  const STATUS_GLYPH = { good: '✓', maintenance: '!', out: '✕' }, STATUS_COLOR = { good: '#1A7F37', maintenance: '#8A5A00', out: '#C62828' };
  const badge = s => `<span class="badge t-${s}"><span class="ico ${s}" aria-hidden="true">${STATUS_GLYPH[s]}</span>${esc(t(s))}</span>`;

  // ---------- map (schematic canvas)
  class MapView {
    constructor(cv, o) { this.cv = cv; this.o = o; this.ctx = cv.getContext('2d'); this.v = o.view; this.items = []; this.bind(); requestAnimationFrame(() => this.draw()); }
    px(lat, lon) { return [this.W / 2 + (lon - this.v.lon) * 111320 * Math.cos(this.v.lat * Math.PI / 180) / this.v.scale, this.H / 2 - (lat - this.v.lat) * 110574 / this.v.scale]; }
    geo(x, y) { return [this.v.lat - (y - this.H / 2) * this.v.scale / 110574, this.v.lon + (x - this.W / 2) * this.v.scale / (111320 * Math.cos(this.v.lat * Math.PI / 180))]; }
    bind() {
      const cv = this.cv; let d = null;
      cv.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY, lat: this.v.lat, lon: this.v.lon, moved: false }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
      cv.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
        if (d.moved) { this.v.lon = d.lon - dx * this.v.scale / (111320 * Math.cos(d.lat * Math.PI / 180)); this.v.lat = d.lat + dy * this.v.scale / 110574; this.draw(); } });
      cv.addEventListener('pointerup', e => { cv.style.cursor = 'grab'; const was = d; d = null; if (was && !was.moved) { const r = cv.getBoundingClientRect(); this.click(e.clientX - r.left, e.clientY - r.top); } });
      cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(e.deltaY < 0 ? .5 : 2); }, { passive: false });
    }
    zoom(f) { this.v.scale = Math.min(64, Math.max(.125, this.v.scale * f)); this.draw(); }
    click(x, y) {
      if (this.o.pick) { const [lat, lon] = this.geo(x, y); this.o.onPick(+lat.toFixed(6), +lon.toFixed(6)); return; }
      const hit = [...this.items].reverse().find(i => Math.hypot(i.x - x, i.y - y) <= i.r + 6); if (!hit) return;
      if (hit.group.length > 1) { this.v.lat = hit.lat; this.v.lon = hit.lon; this.v.scale = Math.max(.5, this.v.scale / 4); this.draw(); } else this.o.onSelect(hit.group[0].id);
    }
    shape(ctx, st, x, y, r, sel) {
      ctx.fillStyle = STATUS_COLOR[st]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
      if (st === 'good') ctx.arc(x, y, r, 0, 7); else if (st === 'out') ctx.rect(x - r, y - r, 2 * r, 2 * r); else { ctx.moveTo(x, y - r - 2); ctx.lineTo(x + r + 2, y + r); ctx.lineTo(x - r - 2, y + r); ctx.closePath(); }
      ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(STATUS_GLYPH[st], x, y + (st === 'maintenance' ? 3 : 1));
      if (sel) { ctx.strokeStyle = '#0B5FAE'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 7, 0, 7); ctx.stroke(); }
    }
    draw() {
      const cv = this.cv, dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; } this.W = w; this.H = h;
      const c = this.ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#EEF3F7'; c.fillRect(0, 0, w, h);
      const nice = m => { const p = 10 ** Math.floor(Math.log10(m)), n = m / p; return (n < 2 ? 1 : n < 5 ? 2 : 5) * p; }, step = nice(110 * this.v.scale), sp = step / this.v.scale;
      c.strokeStyle = '#DCE4EC'; c.lineWidth = 1; const [ox, oy] = this.px(CENTER.lat, CENTER.lon);
      for (let x = ((ox % sp) + sp) % sp; x < w; x += sp) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      for (let y = ((oy % sp) + sp) % sp; y < h; y += sp) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      const list = this.o.assets(), cells = new Map(), cl = this.v.scale >= 6;
      for (const a of list) { const [x, y] = this.px(a.lat, a.lon); if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue; const k = cl ? Math.floor(x / 48) + ',' + Math.floor(y / 48) : a.id; (cells.get(k) || cells.set(k, []).get(k)).push({ a, x, y }); }
      this.items = [];
      for (const g of cells.values()) {
        const x = g.reduce((s, i) => s + i.x, 0) / g.length, y = g.reduce((s, i) => s + i.y, 0) / g.length, [lat, lon] = this.geo(x, y);
        if (g.length > 1) { c.fillStyle = '#0B5FAE'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(g.length, x, y + 1); this.items.push({ x, y, r: 16, group: g.map(i => i.a), lat, lon }); }
        else { this.shape(c, g[0].a.status, x, y, 9, g[0].a.id === S.selected); this.items.push({ x, y, r: 10, group: [g[0].a] }); }
      }
      const p = this.o.pin && this.o.pin();
      if (p) { const [x, y] = this.px(p.lat, p.lon); c.strokeStyle = '#B42318'; c.setLineDash([5, 4]); c.lineWidth = 2; c.beginPath(); c.arc(x, y, Math.max(4, 10 / this.v.scale), 0, 7); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#B42318'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
      const len = nice(100 * this.v.scale), lp = len / this.v.scale, bx = 14, by = h - 16; c.strokeStyle = '#1B2430'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + lp, by); c.stroke();
      c.fillStyle = '#1B2430'; c.font = '12px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText((len >= 1000 ? len / 1000 + ' km' : len + ' m'), bx, by - 5);
    }
  }
  let maps = [];

  // ---------- views
  const route = () => (location.hash || '#/assets').slice(2).split('/');
  function filtersBar(id) {
    const f = S.filters;
    return `<form class="toolbar" data-form="filters" id="${id}"><div class="field" style="flex:2"><label for="q">${t('search')}</label><input id="q" name="text" value="${esc(f.text)}" autocomplete="off"></div>
    <div class="field"><label for="fc">${t('category')}</label><select id="fc" name="category" data-a="filter"><option value="">${t('all')}</option>${S.cats.filter(c => S.assets.some(a => a.categoryId === c.id && !a.deleted)).map(c => `<option value="${c.id}" ${f.category === c.id ? 'selected' : ''}>${esc(c[S.lang])}</option>`).join('')}</select></div>
    <div class="field"><label for="fs">${t('status')}</label><select id="fs" name="status" data-a="filter"><option value="">${t('all')}</option>${L.STATUSES.map(s => `<option value="${s}" ${f.status === s ? 'selected' : ''}>${t(s)}</option>`).join('')}</select></div>
    <div class="field ${S.errors.range ? 'invalid' : ''}"><label for="ff">${t('from')}</label><input id="ff" type="date" name="from" value="${f.from}" data-a="filter"></div>
    <div class="field ${S.errors.range ? 'invalid' : ''}"><label for="ft">${t('to')}</label><input id="ft" type="date" name="to" value="${f.to}" data-a="filter">${S.errors.range ? `<span class="err" role="alert">${t('range')}</span>` : ''}</div>
    <button class="btn primary" type="submit">${t('apply')}</button><button class="btn" type="button" data-a="clearFilters">${t('clear')}</button></form>`;
  }
  const filtered = () => S.errors.range ? [] : L.search(S.assets, S.filters);

  function listView() {
    const res = filtered(), pg = L.paginate(res, S.filters.page, PAGE); S.filters.page = pg.page;
    const rows = pg.items.map(a => `<tr class="row" data-a="open" data-id="${a.id}" tabindex="0"><td data-l="${t('number')}">${a.number}</td><td data-l="${t('name')}"><b>${esc(a.name)}</b></td><td data-l="${t('category')}">${esc(catName(a.categoryId))}</td><td data-l="${t('status')}">${badge(a.status)}</td><td data-l="${t('registered')}">${L.formatDate(a.created)}</td></tr>`).join('');
    return `<h1>${t('assets')}</h1>${isAdmin() ? `<p><a class="btn primary" href="#/asset/new">+ ${t('newAsset')}</a></p>` : ''}${filtersBar('f1')}
    ${pg.total ? `<table class="resp"><thead><tr><th>${t('number')}</th><th>${t('name')}</th><th>${t('category')}</th><th>${t('status')}</th><th>${t('registered')}</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="pager"><span>${t('results', pg.from, pg.to, pg.total)}</span><span><button class="btn small" data-a="page" data-d="-1" ${pg.page <= 1 ? 'disabled' : ''}>${t('prev')}</button> <button class="btn small" data-a="page" data-d="1" ${pg.page >= pg.pages ? 'disabled' : ''}>${t('next')}</button></span></div>`
      : `<div class="empty">${t('none')}</div>`}`;
  }
  const legend = () => `<div class="legend" aria-label="${t('legend')}">${L.STATUSES.map(s => badge(s)).join('')}</div>`;
  function mapView() {
    const sel = S.assets.find(a => a.id === S.selected && !a.deleted);
    return `<h1>${t('map')}</h1>${filtersBar('f2')}<div class="mapwrap"><canvas id="map" role="img" aria-label="${t('map')}"></canvas><span class="maptag">${t('schematic')}</span>
    <div class="zoom"><button data-a="zoom" data-f=".5" aria-label="+">+</button><button data-a="zoom" data-f="2" aria-label="−">−</button></div>${legend()}</div>
    ${sel ? `<div class="card" style="margin-block-start:12px">${assetCard(sel)}<p><a class="btn" href="#/asset/${sel.id}">${t('details')}</a></p></div>` : ''}`;
  }
  const assetCard = a => `<dl class="kv"><dt>${t('number')}</dt><dd>${a.number}</dd><dt>${t('name')}</dt><dd><b>${esc(a.name)}</b></dd><dt>${t('category')}</dt><dd>${esc(catName(a.categoryId))}</dd><dt>${t('status')}</dt><dd>${badge(a.status)}</dd><dt>${t('registered')}</dt><dd>${L.formatDate(a.created)}</dd><dt>${t('notes')}</dt><dd>${a.notes ? esc(a.notes) : '—'}</dd></dl>`;
  function detailView(id) {
    const a = S.assets.find(x => x.id === +id && !x.deleted); if (!a) return `<div class="empty">${t('notFound')}</div>`;
    return `<p><a href="#/assets">← ${t('backList')}</a></p><h1>${esc(a.name)}</h1><div class="grid2"><div class="card">${assetCard(a)}<dl class="kv"><dt>${t('location')}</dt><dd dir="ltr" style="text-align:start">${a.lat.toFixed(6)}, ${a.lon.toFixed(6)}</dd></dl>
    <p><a class="btn" href="#/map" data-a="showOnMap" data-id="${a.id}">${t('showOnMap')}</a> ${isAdmin() ? `<a class="btn" href="#/asset/${a.id}/edit">${t('edit')}</a> <button class="btn danger" data-a="askDelete" data-id="${a.id}">${t('del')}</button>` : ''}</p></div>
    <div>${a.image ? `<img class="photo" alt="${esc(a.name)}" src="${a.image}">` : `<div class="photo">${t('noImage')}</div>`}</div></div>`;
  }
  const fld = (k, label, input, err, extra = '') => `<div class="field ${S.errors[k] ? 'invalid' : ''}"><label for="d_${k}">${label}</label>${input}${extra}${S.errors[k] ? `<span class="err" role="alert">${S.errors[k]}</span>` : ''}</div>`;
  const msg = e => e === 'required' ? t('eRequired') : e === 'tooLong' ? '' : e === 'outsideKsa' ? t('eOut') : e;
  function formView(id) {
    const isNew = id === 'new', cur = isNew ? null : S.assets.find(x => x.id === +id && !x.deleted); if (!isNew && !cur) return `<div class="empty">${t('notFound')}</div>`;
    const d = S.draft || (S.draft = isNew ? { name: '', notes: '', categoryId: '', status: 'good', lat: null, lon: null, image: null } : { name: cur.name, notes: cur.notes, categoryId: cur.categoryId, status: cur.status, lat: cur.lat, lon: cur.lon, image: cur.image });
    const er = S.errors, nameErr = er.name === 'tooLong' ? t('eTooLong', 100) : msg(er.name), notesErr = er.notes === 'tooLong' ? t('eTooLong', 1000) : '';
    const E = Object.assign({}, er, { name: nameErr, notes: notesErr, category: msg(er.category), status: msg(er.status), location: er.location === 'required' ? t('eLoc') : msg(er.location), image: er.image === 'type' ? t('eImgType') : er.image === 'size' ? t('eImgSize') : '' }); const sv = S.errors; S.errors = E;
    const html = `<p><a href="#/${isNew ? 'assets' : 'asset/' + id}">← ${t('cancel')}</a></p><h1>${isNew ? t('newAsset') : t('editAsset')}</h1>${Object.keys(sv).length ? `<div class="err" role="alert" style="margin-block-end:8px">${t('fixErrors')}</div>` : ''}
    <form data-form="asset" data-id="${id}" class="grid2" novalidate><div>
      ${fld('name', t('name') + ' *', `<input id="d_name" data-draft="name" value="${esc(d.name)}" autocomplete="off">`, 0, `<span class="counter" id="c_name">${Array.from(d.name).length}/100</span>`)}
      ${fld('category', t('category') + ' *', `<select id="d_category" data-draft="categoryId"><option value="">—</option>${S.cats.filter(c => c.id !== 'c4' || d.categoryId === 'c4').map(c => `<option value="${c.id}" ${d.categoryId === c.id ? 'selected' : ''}>${esc(c[S.lang])}</option>`).join('')}</select>`)}
      ${fld('status', t('status') + ' *', `<select id="d_status" data-draft="status">${L.STATUSES.map(s => `<option value="${s}" ${d.status === s ? 'selected' : ''}>${t(s)}</option>`).join('')}</select>`)}
      ${fld('notes', t('notes'), `<textarea id="d_notes" data-draft="notes">${esc(d.notes)}</textarea>`, 0, `<span class="counter" id="c_notes">${Array.from(d.notes).length}/1000</span>`)}
      ${fld('image', t('image'), `<input id="d_image" type="file" accept="image/jpeg,image/png" data-a="file">${d.image ? `<img class="photo" alt="" src="${d.image}" style="max-width:160px"><button class="btn small" type="button" data-a="rmImg">${t('removeImg')}</button>` : `<span class="hint">${t('chooseImg')}</span>`}`)}
    </div><div>
      ${fld('location', t('location') + ' *', `<div class="mapwrap small"><canvas id="pick" role="img" aria-label="${t('location')}"></canvas><span class="maptag">${t('schematic')}</span><div class="zoom"><button type="button" data-a="zoomPick" data-f=".5">+</button><button type="button" data-a="zoomPick" data-f="2">−</button></div></div>
        <span class="hint">${t('pick')}</span><span dir="ltr" style="text-align:start" id="coords">${d.lat == null ? '—' : d.lat.toFixed(6) + ', ' + d.lon.toFixed(6)}</span>
        <span><button type="button" class="btn small" data-a="gps">${t('useGps')}</button> <button type="button" class="btn small" data-a="demoOut">${t('demoOut')}</button></span>${S.gpsMsg ? `<span class="hint" role="status">${S.gpsMsg}</span>` : ''}`)}
      <p><button class="btn primary" type="submit">${t('save')}</button> <a class="btn" href="#/${isNew ? 'assets' : 'asset/' + id}">${t('cancel')}</a></p></div></form>`;
    S.errors = sv; return html;
  }
  function dashView() {
    const d = L.dashboard(S.assets, S.cats), max = Math.max(1, ...d.byCategory.map(x => x.n), ...d.byStatus.map(x => x.n));
    const bar = (l, n, extra = '') => `<div class="bar"><span class="lbl">${l}</span><span class="track"><span class="fill" style="width:${n / max * 100}%;display:block;${extra}"></span></span><span class="n">${n}</span></div>`;
    return `<h1>${t('dashboard')}</h1><div class="tiles"><div class="tile">${t('total')}<b>${d.total}</b></div>${d.byStatus.map(x => `<div class="tile">${badge(x.s)}<b>${x.n}</b></div>`).join('')}</div>
    <div class="grid2"><div class="card"><h2>${t('byCat')}</h2>${d.byCategory.map(x => bar(esc(catName(x.id)), x.n)).join('')}</div><div class="card"><h2>${t('byStatus')}</h2>${d.byStatus.map(x => bar(t(x.s), x.n, `background:${STATUS_COLOR[x.s]}`)).join('')}</div></div>`;
  }
  function catView() {
    return `<h1>${t('categories')}</h1><p><button class="btn primary" data-a="catForm">+ ${t('addCat')}</button></p><table class="resp"><thead><tr><th>${t('catAr')}</th><th>${t('catEn')}</th><th></th></tr></thead><tbody>${S.cats.map(c => `<tr><td data-l="${t('catAr')}">${esc(c.ar)}</td><td data-l="${t('catEn')}">${esc(c.en)}</td><td><button class="btn small" data-a="catForm" data-id="${c.id}">${t('edit')}</button> <button class="btn small danger" data-a="askDelCat" data-id="${c.id}">${t('del')}</button></td></tr>`).join('')}</tbody></table>`;
  }
  function usersView() {
    return `<h1>${t('users')}</h1><p><button class="btn primary" data-a="userForm">+ ${t('newUser')}</button></p><table class="resp"><thead><tr><th>${t('uName')}</th><th>${t('uDisplay')}</th><th>${t('role')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>${S.users.map(u => `<tr><td data-l="${t('uName')}" dir="ltr" style="text-align:start">${esc(u.username)}</td><td data-l="${t('uDisplay')}">${esc(u.display)}</td>
    <td data-l="${t('role')}"><select data-a="setRole" data-id="${u.id}" aria-label="${t('role')}"><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>${t('admin')}</option><option value="viewer" ${u.role === 'viewer' ? 'selected' : ''}>${t('viewer')}</option></select></td><td data-l="${t('status')}">${u.active ? t('active') : '<b>' + t('inactive') + '</b>'}</td>
    <td><button class="btn small" data-a="toggleUser" data-id="${u.id}">${u.active ? t('deactivate') : t('activate')}</button> <button class="btn small" data-a="pwForm" data-id="${u.id}">${t('resetPw')}</button></td></tr>`).join('')}</tbody></table>`;
  }
  function loginView() {
    return `<main style="max-width:420px"><h1>${t('app')}</h1><form data-form="login" class="card"><div class="field ${S.errors.login ? 'invalid' : ''}"><label for="lu">${t('username')}</label><input id="lu" name="u" autocomplete="username" dir="ltr"></div>
    <div class="field" style="margin-block-start:8px"><label for="lp">${t('password')}</label><input id="lp" name="p" type="password" autocomplete="current-password" dir="ltr">${S.errors.login ? `<span class="err" role="alert">${t('loginErr')}</span>` : ''}</div>
    <p><button class="btn primary" type="submit">${t('signIn')}</button> <button class="btn" type="button" data-a="lang">${t('lang')}</button></p><p class="hint">${t('hint')}</p></form></main>`;
  }
  function modalView() {
    const m = S.modal; if (!m) return '';
    const wrap = h => `<div class="overlay" role="dialog" aria-modal="true"><div class="dialog">${h}</div></div>`;
    if (m.type === 'near') return wrap(`<h2>${t('nearTitle')}</h2><p>${t('nearBody')}</p><ul>${m.list.map(x => `<li><b>${x.a.number}</b> — ${esc(x.a.name)} — ${x.d.toFixed(1)} ${t('meters')}</li>`).join('')}</ul><div class="actions"><button class="btn" data-a="closeModal">${t('cancel')}</button><button class="btn primary" data-a="commit">${t('cont')}</button></div>`);
    if (m.type === 'delAsset') return wrap(`<h2>${t('delTitle')}</h2><p>${t('delBody')}</p><div class="actions"><button class="btn" data-a="closeModal">${t('cancel')}</button><button class="btn danger" data-a="doDelete" data-id="${m.id}">${t('del')}</button></div>`);
    if (m.type === 'catInUse') return wrap(`<h2>${t('delCatTitle')}</h2><p>${t('catInUse')}</p><div class="actions"><button class="btn primary" data-a="closeModal">${t('close')}</button></div>`);
    if (m.type === 'delCat') return wrap(`<h2>${t('delCatTitle')}</h2><p>${esc(catName(m.id))}</p><div class="actions"><button class="btn" data-a="closeModal">${t('cancel')}</button><button class="btn danger" data-a="doDelCat" data-id="${m.id}">${t('del')}</button></div>`);
    if (m.type === 'cat') { const c = m.id ? S.cats.find(x => x.id === m.id) : { ar: '', en: '' }, e = m.err || {};
      return wrap(`<h2>${m.id ? t('edit') : t('addCat')}</h2><form data-form="cat" data-id="${m.id || ''}"><div class="field ${e.ar ? 'invalid' : ''}"><label for="ca">${t('catAr')} *</label><input id="ca" name="ar" value="${esc(m.v ? m.v.ar : c.ar)}">${e.ar ? `<span class="err" role="alert">${e.ar}</span>` : ''}</div>
      <div class="field ${e.en ? 'invalid' : ''}" style="margin-block-start:8px"><label for="ce">${t('catEn')} *</label><input id="ce" name="en" dir="ltr" value="${esc(m.v ? m.v.en : c.en)}">${e.en ? `<span class="err" role="alert">${e.en}</span>` : ''}</div><div class="actions"><button type="button" class="btn" data-a="closeModal">${t('cancel')}</button><button class="btn primary">${t('save')}</button></div></form>`); }
    if (m.type === 'user') { const e = m.err || {};
      return wrap(`<h2>${t('newUser')}</h2><form data-form="user"><div class="field ${e.u ? 'invalid' : ''}"><label for="nu">${t('uName')} *</label><input id="nu" name="u" dir="ltr" value="${esc(m.v ? m.v.u : '')}">${e.u ? `<span class="err" role="alert">${e.u}</span>` : ''}</div>
      <div class="field" style="margin-block-start:8px"><label for="nd">${t('uDisplay')}</label><input id="nd" name="d"></div><div class="field" style="margin-block-start:8px"><label for="np">${t('password')} *</label><input id="np" name="p" type="password" dir="ltr"></div>
      <div class="field" style="margin-block-start:8px"><label for="nr">${t('role')}</label><select id="nr" name="r"><option value="viewer">${t('viewer')}</option><option value="admin">${t('admin')}</option></select></div><div class="actions"><button type="button" class="btn" data-a="closeModal">${t('cancel')}</button><button class="btn primary">${t('save')}</button></div></form>`); }
    if (m.type === 'pw') return wrap(`<h2>${t('resetPw')}</h2><form data-form="pw" data-id="${m.id}"><div class="field"><label for="rp">${t('newPw')}</label><input id="rp" name="p" type="password" dir="ltr"></div><div class="actions"><button type="button" class="btn" data-a="closeModal">${t('cancel')}</button><button class="btn primary">${t('save')}</button></div></form>`);
    return '';
  }
  function shell(inner) {
    const nav = [['assets', t('assets')], ['map', t('map')], ['dashboard', t('dashboard')]].concat(isAdmin() ? [['categories', t('categories')], ['users', t('users')]] : []), cur = route()[0] === 'asset' ? 'assets' : route()[0];
    const links = (cls) => nav.map(([k, l]) => `<a href="#/${k}" ${cur === k ? 'aria-current="page"' : ''}>${l}</a>`).join('');
    return `<div class="demo"><b>DEMO</b><label>${t('gps')} <select data-a="gpsMode"><option value="granted" ${S.gps === 'granted' ? 'selected' : ''}>${t('granted')}</option><option value="denied" ${S.gps === 'denied' ? 'selected' : ''}>${t('denied')}</option></select></label></div>
    <header class="appbar"><span class="brand">GeoAssets</span><nav class="nav" aria-label="main">${links()}</nav><span class="right"><button class="btn small" data-a="lang">${t('lang')}</button><span>${esc(S.user.display)} <small>(${t(S.user.role)})</small></span><button class="btn small" data-a="logout">${t('signOut')}</button></span></header>
    <main>${inner}</main><nav class="tabbar" aria-label="main">${links()}</nav>${modalView()}${S.toast ? `<div class="toast" role="status">${esc(S.toast)}</div>` : ''}`;
  }

  // ---------- render / routing
  function render() {
    document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; document.title = t('app');
    maps = [];
    if (S.user) { const u = S.users.find(x => x.id === S.user.id); if (!u.active) { S.user = null; S.errors = {}; S.toast = t('deactivated'); } else S.user = u; }   // FR-USR-07: effective at the next protected request
    const app = $('#app');
    if (!S.user) { app.innerHTML = loginView() + (S.toast ? `<div class="toast" role="status">${esc(S.toast)}</div>` : ''); S.toast = ''; return; }
    const [r, a, b] = route(); let inner;
    const adminOnly = ['categories', 'users'].includes(r) || (r === 'asset' && (a === 'new' || b === 'edit'));
    if (adminOnly && !isAdmin()) inner = `<div class="empty">${t('forbidden')}</div>`;
    else if (r === 'map') inner = mapView(); else if (r === 'dashboard') inner = dashView(); else if (r === 'categories') inner = catView(); else if (r === 'users') inner = usersView();
    else if (r === 'asset' && a === 'new') inner = formView('new'); else if (r === 'asset' && b === 'edit') inner = formView(a); else if (r === 'asset') inner = detailView(a); else inner = listView();
    app.innerHTML = shell(inner);
    const mv = $('#map'); if (mv) { S.mapView.scale = S.mapView.scale || 12; const m = new MapView(mv, { view: S.mapView, assets: filtered, onSelect: id => { S.selected = id; render(); } }); maps.push(m); $$('[data-a=zoom]').forEach(b => b.onclick = () => m.zoom(+b.dataset.f)); }
    const pk = $('#pick'); if (pk) { const m = new MapView(pk, { view: S.pickView, pick: true, assets: () => S.assets.filter(x => !x.deleted && x.categoryId === (S.draft && S.draft.categoryId) && x.id !== +(route()[1])), pin: () => S.draft && S.draft.lat != null ? S.draft : null, onPick: (lat, lon) => { S.draft.lat = lat; S.draft.lon = lon; S.gpsMsg = ''; delete S.errors.location; render(); } }); maps.push(m); $$('[data-a=zoomPick]').forEach(b => b.onclick = () => m.zoom(+b.dataset.f)); }
    if (S.toast) { const msg = S.toast; S.toast = ''; setTimeout(() => { $('.toast') && $('.toast').remove(); }, 3200); void msg; }
  }
  const toast = m => { S.toast = m; };
  const go = h => { if (location.hash === h) render(); else location.hash = h; };

  function commit() {
    const d = S.draft, id = S.editing, val = L.validateAsset(d).value;
    if (id === 'new') { const a = { id: S.nextAssetId++, number: S.nextNumber++, name: val.name, notes: val.notes, categoryId: d.categoryId, status: d.status, lat: d.lat, lon: d.lon, image: d.image, created: new Date().toISOString(), deleted: false }; S.assets.push(a); S.selected = a.id; }
    else Object.assign(S.assets.find(a => a.id === +id), { name: val.name, notes: val.notes, categoryId: d.categoryId, status: d.status, lat: d.lat, lon: d.lon, image: d.image });
    S.modal = null; S.draft = null; S.errors = {}; toast(t('saved')); go('#/assets');
  }

  function act(a, el, e) {
    const id = el.dataset.id;
    switch (a) {
      case 'lang': S.lang = S.lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('lang', S.lang); return render();
      case 'logout': S.user = null; S.draft = null; S.errors = {}; return render();
      case 'gpsMode': S.gps = el.value; return;
      case 'open': return go('#/asset/' + id);
      case 'showOnMap': { const x = S.assets.find(z => z.id === +id); S.selected = x.id; S.mapView.lat = x.lat; S.mapView.lon = x.lon; S.mapView.scale = 2; return; }
      case 'filter': return applyFilters(el.form);
      case 'clearFilters': S.filters = { text: '', category: '', status: '', from: '', to: '', page: 1 }; S.errors = {}; return render();
      case 'page': S.filters.page += +el.dataset.d; return render();
      case 'gps': if (S.gps === 'denied') S.gpsMsg = t('gpsDenied'); else { S.draft.lat = CENTER.lat + .0004; S.draft.lon = CENTER.lon + .0003; S.pickView.lat = S.draft.lat; S.pickView.lon = S.draft.lon; S.pickView.scale = 1; S.gpsMsg = ''; delete S.errors.location; } return render();
      case 'demoOut': S.draft.lat = 30.0444; S.draft.lon = 31.2357; S.gpsMsg = ''; delete S.errors.location; return render();
      case 'rmImg': S.draft.image = null; delete S.errors.image; return render();
      case 'file': { const f = el.files[0]; if (!f) return; const er = L.checkImage(f); if (er) { S.errors.image = er; el.value = ''; return render(); } const rd = new FileReader(); rd.onload = () => { S.draft.image = rd.result; delete S.errors.image; render(); }; rd.readAsDataURL(f); return; }
      case 'closeModal': S.modal = null; return render();
      case 'commit': return commit();
      case 'askDelete': S.modal = { type: 'delAsset', id }; return render();
      case 'doDelete': S.assets.find(x => x.id === +id).deleted = true; S.modal = null; S.selected = null; toast(t('deleted')); return go('#/assets');
      case 'catForm': S.modal = { type: 'cat', id: id || '' }; return render();
      case 'askDelCat': S.modal = L.categoryDeleteBlocked(S.assets, id) ? { type: 'catInUse' } : { type: 'delCat', id }; return render();
      case 'doDelCat': S.cats = S.cats.filter(c => c.id !== id); S.modal = null; toast(t('deleted')); return render();
      case 'userForm': S.modal = { type: 'user' }; return render();
      case 'pwForm': S.modal = { type: 'pw', id }; return render();
      case 'setRole': { const err = L.userChangeError(S.users, S.user.id, +id, { role: el.value }); if (err) toast(err === 'self' ? t('uSelf') : t('uLast')); else S.users.find(u => u.id === +id).role = el.value; return render(); }
      case 'toggleUser': { const u = S.users.find(x => x.id === +id), err = u.active ? L.userChangeError(S.users, S.user.id, u.id, { active: false }) : null; if (err) toast(err === 'self' ? t('uSelf') : t('uLast')); else u.active = !u.active; return render(); }
      case 'zoom': case 'zoomPick': return;
    }
  }
  function applyFilters(form) {
    const f = new FormData(form); S.filters = { text: f.get('text') || '', category: f.get('category') || '', status: f.get('status') || '', from: f.get('from') || '', to: f.get('to') || '', page: 1 };
    S.errors = L.validateRange(S.filters.from, S.filters.to) ? { range: true } : {}; render();
  }
  document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || ['SELECT', 'INPUT'].includes(el.tagName) && el.dataset.a !== 'file') return; if (el.tagName === 'A' && el.dataset.a === 'showOnMap') act('showOnMap', el); else if (el.tagName !== 'A') act(el.dataset.a, el, e); });
  document.addEventListener('change', e => { const el = e.target.closest('[data-a]'); if (el && (el.tagName === 'SELECT' || el.dataset.a === 'file' || el.dataset.a === 'filter')) act(el.dataset.a, el, e); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr.row')) act('open', e.target); if (e.key === 'Escape' && S.modal) { S.modal = null; render(); } });
  document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.draft; if (!k || !S.draft) return; S.draft[k] = e.target.value; const c = $('#c_' + (k === 'name' ? 'name' : k === 'notes' ? 'notes' : '')); if (c) c.textContent = Array.from(e.target.value).length + '/' + (k === 'name' ? 100 : 1000); });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, kind = f.dataset.form, fd = new FormData(f);
    if (kind === 'login') { const u = L.login(S.users, fd.get('u') || '', fd.get('p') || ''); if (!u) { S.errors = { login: true }; return render(); } S.user = u; S.errors = {}; return go('#/assets'); }
    if (kind === 'filters') return applyFilters(f);
    if (kind === 'asset') {
      const id = f.dataset.id, d = S.draft, old = id === 'new' ? null : S.assets.find(a => a.id === +id), v = L.validateAsset(d); S.editing = id; S.errors = v.errors; if (S.errors.image) delete S.errors.image;
      if (Object.keys(v.errors).length) return render();
      if (L.needsProximityCheck(old, d)) { const near = L.nearby(S.assets, { lat: d.lat, lon: d.lon, categoryId: d.categoryId, excludeId: old && old.id }); if (near.length) { S.modal = { type: 'near', list: near }; return render(); } }
      return commit();
    }
    if (kind === 'cat') { const c = { ar: (fd.get('ar') || '').trim(), en: (fd.get('en') || '').trim() }, id = f.dataset.id, err = {}; if (!c.ar) err.ar = t('eRequired'); if (!c.en) err.en = t('eRequired');
      if (!err.ar && S.cats.some(x => x.id !== id && L.normalize(x.ar) === L.normalize(c.ar))) err.ar = t('catDup'); if (!err.en && S.cats.some(x => x.id !== id && L.normalize(x.en) === L.normalize(c.en))) err.en = t('catDup');
      if (err.ar || err.en) { S.modal = { type: 'cat', id, err, v: c }; return render(); } if (id) Object.assign(S.cats.find(x => x.id === id), c); else S.cats.push({ id: 'c' + (S.cats.length + 10), ...c }); S.modal = null; toast(t('saved')); return render(); }
    if (kind === 'user') { const u = (fd.get('u') || '').trim(), p = fd.get('p') || '', err = {}; if (!u) err.u = t('eRequired'); else if (S.users.some(x => L.sameUser(x.username, u))) err.u = t('uDup'); if (!p) err.p = 1;
      if (err.u || err.p) { S.modal = { type: 'user', err: { u: err.u || (err.p ? t('eRequired') : '') }, v: { u } }; return render(); } S.users.push({ id: S.nextUserId++, username: u, display: fd.get('d') || u, password: p, role: fd.get('r'), active: true }); S.modal = null; toast(t('saved')); return render(); }
    if (kind === 'pw') { const p = fd.get('p') || ''; if (p) { S.users.find(x => x.id === +f.dataset.id).password = p; S.modal = null; toast(t('pwDone')); } return render(); }
  });
  window.addEventListener('hashchange', () => { if (!/^#\/asset\/(new|\d+\/edit)/.test(location.hash)) { S.draft = null; S.gpsMsg = ''; } else if (S.draft && S.draft.__route !== location.hash) { S.draft = null; } S.errors = {}; if (route()[0] === 'asset' && route()[1] === 'new' && S.draft == null) { /* fresh draft */ } render(); });
  render();
})();
