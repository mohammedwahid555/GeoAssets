#!/usr/bin/env node
// Task readiness + planning math for a task-breakdown file (generic: reads the table and "### T-xx" spec blocks).
// Usage: node tools/plan-calc.js [taskFile] [--ai aiPlanFile] [--perDay 6] [--lanes 2]
// Exported: parse(text), readiness(text, ctx), plan(tasks, opts), aiPlan(tasks, typeTable, opts), parseTypes(text)
// Size limits are a PROJECT setting (project/check-docs.config.json -> taskLimits), not a rule of the tool: none are enforced by default.
const fs = require('fs'), path = require('path');
const FIELDS = ['Approach', 'Components', 'Data', 'Rules', 'Security', 'Exceptions', 'Tests', 'Done'];
const cfg = () => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'project', 'check-docs.config.json'), 'utf8')); } catch { return {}; } };
const list = s => (!s || s === '—') ? [] : s.split(/[, ]+/).filter(Boolean);
function expandAc(cell) { const out = []; for (const m of cell.matchAll(/(AC-[A-Z0-9]+-)(\d+)(?:…|\.\.)(\d+)/g)) for (let i = +m[2]; i <= +m[3]; i++) out.push(m[1] + String(i).padStart(m[2].length, '0')); for (const m of cell.matchAll(/AC-[A-Z0-9]+-\d+(?![\d…])/g)) out.push(m[0]); return out; }
function parse(text) {
  const tasks = [];
  for (const line of text.split('\n')) {
    const c = line.split('|').slice(1, -1).map(s => s.trim());
    if (c.length >= 11 && /^T-\d+-\d+$/.test(c[0])) tasks.push({ id: c[0], feature: c[1], ms: c[2], type: c[3], title: c[4], o: +c[5], m: +c[6], p: +c[7], code: list(c[8]), done: list(c[9]), ac: expandAc(c[10]) });
  }
  for (const t of tasks) t.deps = [...new Set([...t.code, ...t.done])];   // completion graph = code ∪ completion deps
  const blocks = {}; let cur = null;
  for (const line of text.split('\n')) { const h = line.match(/^### (T-\d+-\d+)\b/); if (h) { cur = blocks[h[1]] = {}; continue; } if (/^#{1,3} /.test(line)) { cur = null; continue; }
    const f = cur && line.match(/^- \*\*([A-Za-z]+):\*\*\s*(.*)$/); if (f) cur[f[1]] = f[2].trim(); }
  return { tasks, blocks };
}
function reach(byId, id, seen = new Set()) { for (const d of (byId[id] ? byId[id].deps : [])) if (!seen.has(d)) { seen.add(d); reach(byId, d, seen); } return seen; }
function readiness(text, ctx = {}) {
  const { tasks, blocks } = parse(text), errors = [], ids = new Set(tasks.map(t => t.id)), byId = Object.fromEntries(tasks.map(t => [t.id, t]));
  const lim = ctx.limits !== undefined ? ctx.limits : cfg().taskLimits;               // e.g. {likelyHours:16, pessimisticHours:22}; absent = no numeric cap
  if (!tasks.length) return ['tasks: no task table found'];
  for (const t of tasks) {
    if (!(t.o > 0 && t.m >= t.o && t.p >= t.m)) errors.push(`tasks: ${t.id} estimates must satisfy 0 < O ≤ M ≤ P`);
    if (lim && (t.m > lim.likelyHours || t.p > lim.pessimisticHours)) errors.push(`tasks: ${t.id} is too large for this project's setting (M ${t.m} > ${lim.likelyHours} or P ${t.p} > ${lim.pessimisticHours}); split it`);
    if (!t.type) errors.push(`tasks: ${t.id} has no type`);
    for (const d of t.deps) if (!ids.has(d)) errors.push(`tasks: ${t.id} depends on unknown ${d}`);
    const b = blocks[t.id]; if (!b) { errors.push(`tasks: ${t.id} has no technical specification block`); continue; }
    for (const f of FIELDS) if (!b[f] || b[f].replace(/n\/a/i, '').replace(/[—\-–\s.()]/g, '').length < 3) errors.push(`tasks: ${t.id} spec field "${f}" is missing or empty (write "n/a — reason" if truly not applicable)`);
  }
  for (const id of Object.keys(blocks)) if (!ids.has(id)) errors.push(`tasks: spec block ${id} has no row in the task table`);
  const color = {}; const dfs = id => { if (color[id] === 2) return false; if (color[id] === 1) return true; color[id] = 1; for (const d of byId[id].deps) if (byId[d] && dfs(d)) return true; color[id] = 2; return false; };
  for (const t of tasks) if (dfs(t.id)) { errors.push(`tasks: dependency cycle involving ${t.id}`); break; }
  // release gate: a Release task must (transitively) follow every QA task; QA tasks must follow every implementation milestone task that they do not exclude
  const qa = tasks.filter(t => t.ms === 'QA'), rel = tasks.filter(t => t.ms === 'Release');
  for (const r of rel) { const R = reach(byId, r.id); for (const q of qa) if (!R.has(q.id)) errors.push(`tasks: Release task ${r.id} does not depend on QA task ${q.id} (mandatory tests must finish before release)`); }
  const impl = tasks.filter(t => /^M\d$/.test(t.ms));
  for (const t of impl) if (qa.length && !qa.some(q => reach(byId, q.id).has(t.id))) errors.push(`tasks: ${t.id} is not covered by any QA task (QA must follow the work it verifies)`);
  if (ctx.acIds) { const owned = new Map(); for (const t of tasks) for (const a of t.ac) owned.set(a, (owned.get(a) || []).concat(t.id));
    for (const a of ctx.acIds) if (!owned.has(a)) errors.push(`tasks: ${a} is not owned by any task`);
    for (const [a, o] of owned) { if (o.length > 1) errors.push(`tasks: ${a} is owned by several tasks (${o.join(', ')}); one owner only`); if (ctx.acIds.size && !ctx.acIds.has(a)) errors.push(`tasks: ${a} does not exist in the acceptance file`); }
    // an AC owner must (transitively) follow the tasks that deliver the behaviour it verifies: the owner's feature tasks are the feature owner's responsibility, so only flag an owner that has no dependency path from its own feature's earlier tasks when it is a test-only task
  }
  return errors;
}
function schedule(tasks, dur, graph = 'deps') {                       // longest path; returns {finish, path, end}
  const byId = Object.fromEntries(tasks.map(t => [t.id, t])), memo = {};
  const fin = id => memo[id] ??= (byId[id][graph].length ? Math.max(...byId[id][graph].map(fin)) : 0) + dur(byId[id]);
  for (const t of tasks) fin(t.id);
  const end = tasks.reduce((a, t) => memo[t.id] > memo[a.id] ? t : a), path = []; let cur = end;
  while (cur) { path.unshift(cur.id); const g = cur[graph], prev = g.length ? g.reduce((a, d) => memo[d] > memo[a] ? d : a) : null; cur = prev && byId[prev]; }
  return { finish: memo, path, end: memo[end.id] };
}
function waves(tasks) { const lvl = {}, byId = Object.fromEntries(tasks.map(t => [t.id, t])); const L = id => lvl[id] ??= (byId[id].deps.length ? 1 + Math.max(...byId[id].deps.map(L)) : 0); tasks.forEach(t => L(t.id)); const w = []; for (const t of tasks) (w[lvl[t.id]] ||= []).push(t.id); return w; }
function plan(tasks, o = {}) {
  const bugfix = o.bugfix ?? 0.25, retest = o.retest ?? 0.30, perDay = o.perDay ?? 6;
  for (const t of tasks) { t.mean = (t.o + 4 * t.m + t.p) / 6; t.sd = (t.p - t.o) / 6; }
  const impl = tasks.filter(t => /^M\d$/.test(t.ms)), implH = impl.reduce((s, t) => s + t.mean, 0), qa = tasks.filter(t => t.ms === 'QA').reduce((s, t) => s + t.mean, 0), rel = tasks.filter(t => t.ms === 'Release').reduce((s, t) => s + t.mean, 0);
  const fix = implH * bugfix, rt = fix * retest, total = implH + qa + fix + rt + rel;
  // completion graph with the bug-fix and retest allowances inserted between QA and Release
  const qaIds = tasks.filter(t => t.ms === 'QA').map(t => t.id), g = tasks.map(t => ({ ...t, deps: t.ms === 'Release' ? [...t.deps, 'T-05-R'] : t.deps }));
  g.push({ id: 'T-05-F', ms: 'QA', mean: fix, deps: qaIds, code: [] }, { id: 'T-05-R', ms: 'QA', mean: rt, deps: ['T-05-F'], code: [] });
  const done = schedule(g, t => t.mean, 'deps'), build = schedule(tasks.map(t => ({ ...t, deps: t.code })), t => t.mean, 'deps');
  const byMs = {}; for (const t of tasks) byMs[t.ms] = (byMs[t.ms] || 0) + t.mean;
  return { byMs, implH, qa, fix, rt, rel, total, sd: Math.sqrt(tasks.reduce((s, t) => s + t.sd ** 2, 0)), done, build, waves: waves(tasks), perDay, bugfix, retest };
}
function parseTypes(text) {  // | A | description | aiO | aiM | aiP | huO | huM | huP |
  const T = {}; for (const line of text.split('\n')) { const c = line.split('|').slice(1, -1).map(s => s.trim()); if (c.length >= 8 && /^[A-Z]$/.test(c[0]) && !isNaN(+c[2])) T[c[0]] = { ai: [+c[2], +c[3], +c[4]], hu: [+c[5], +c[6], +c[7]] }; } return T;
}
function aiPlan(tasks, T, o = {}) {
  const lanes = o.lanes ?? 2, perDay = o.perDay ?? 6, bugfix = o.bugfix ?? 0.25, retest = o.retest ?? 0.30, out = {};
  const pert = a => (a[0] + 4 * a[1] + a[2]) / 6;
  for (const [name, idx] of [['low', 0], ['likely', 1], ['high', 2]]) {
    const ai = t => (T[t.type] || { ai: [0, 0, 0] }).ai[idx], hu = t => (T[t.type] || { hu: [0, 0, 0] }).hu[idx];
    const impl = tasks.filter(t => /^M\d$/.test(t.ms)), aiImpl = impl.reduce((s, t) => s + ai(t), 0), huImpl = impl.reduce((s, t) => s + hu(t), 0);
    const aiRest = tasks.filter(t => !/^M\d$/.test(t.ms)).reduce((s, t) => s + ai(t), 0), huRest = tasks.filter(t => !/^M\d$/.test(t.ms)).reduce((s, t) => s + hu(t), 0);
    const fixA = aiImpl * bugfix, fixH = huImpl * bugfix, rtA = fixA * retest, rtH = fixH * retest;
    const AI = aiImpl + aiRest + fixA + rtA, HU = huImpl + huRest + fixH + rtH;
    const qaIds = tasks.filter(t => t.ms === 'QA').map(t => t.id), g = tasks.map(t => ({ ...t, w: ai(t) + hu(t), deps: t.ms === 'Release' ? [...t.deps, 'T-05-R'] : t.deps }));
    g.push({ id: 'T-05-F', w: fixA + fixH, deps: qaIds }, { id: 'T-05-R', w: rtA + rtH, deps: ['T-05-F'] });
    const cp = schedule(g, t => t.w, 'deps');
    out[name] = { AI, HU, cp: cp.end, path: cp.path, elapsedLow: Math.max(cp.end, (AI + HU) / lanes, HU), elapsedHigh: AI / lanes + HU };
  }
  return Object.assign(out, { lanes, perDay });
}
module.exports = { parse, readiness, plan, aiPlan, parseTypes, expandAc, waves };
if (require.main === module) {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const file = a[0] && !a[0].startsWith('--') ? a[0] : 'docs/03-engineering-planning/06-task-breakdown.md', text = fs.readFileSync(file, 'utf8'), { tasks } = parse(text), errs = readiness(text), f = x => x.toFixed(1);
  const perDay = +(opt('--perDay') || 6), lanes = +(opt('--lanes') || 2);
  if (errs.length) console.log(errs.map(e => ' ✗ ' + e).join('\n'));
  const r = plan(tasks, { perDay });
  console.log(`tasks: ${tasks.length}; readiness errors: ${errs.length}`);
  console.log('TRADITIONAL DEVELOPMENT BASELINE (one developer, no AI; PERT mean hours)');
  console.log('by milestone: ' + Object.entries(r.byMs).map(([k, v]) => `${k} ${f(v)}`).join(' · '));
  console.log(`implementation ${f(r.implH)} + QA execution ${f(r.qa)} + bug-fix allowance ${f(r.fix)} (${r.bugfix * 100}%) + retest ${f(r.rt)} (${r.retest * 100}% of fix) + release ${f(r.rel)} = TOTAL ${f(r.total)} h (task-error σ ≈ ${f(r.sd)} h; allowances are assumptions)`);
  console.log(`build path (code dependencies only, ${f(r.build.end)} h): ${r.build.path.join(' → ')}`);
  console.log(`completion path (code + integration/test dependencies + bug-fix + retest, ${f(r.done.end)} h): ${r.done.path.join(' → ')}`);
  console.log('parallel waves (completion graph): ' + r.waves.map((w, i) => `W${i}[${w.length}]`).join(' '));
  for (const n of [1, 2, 3]) console.log(`≈ ${f(Math.max(r.total / n, r.done.end) / perDay)} working days with ${n} developer(s) at ${perDay} productive h/day (lower bound)`);
  const aiFile = opt('--ai');
  if (aiFile) {
    const T = parseTypes(fs.readFileSync(aiFile, 'utf8')), A = aiPlan(tasks, T, { lanes, perDay });
    console.log(`\nAI-ASSISTED PLAN (HYPOTHESIS TO CALIBRATE; ${lanes} lanes, human ${perDay} h/day)`);
    for (const k of ['low', 'likely', 'high']) { const s = A[k]; console.log(`${k.padEnd(6)}: AI active ${f(s.AI)} h · human review/decision ${f(s.HU)} h · critical path ${f(s.cp)} h · elapsed ${f(s.elapsedLow)}–${f(s.elapsedHigh)} h ≈ ${f(s.elapsedLow / perDay)}–${f(s.elapsedHigh / perDay)} working days`); }
  }
  process.exit(errs.length ? 1 : 0);
}
