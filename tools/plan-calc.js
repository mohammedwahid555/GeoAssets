#!/usr/bin/env node
// Task readiness + planning math for the task breakdown file (generic: reads the table and "### T-xx" spec blocks).
// Usage: node tools/plan-calc.js [file] [--rates 6] ; also exported: parse(text), readiness(text, {acIds}), plan(tasks, opts)
const fs = require('fs');
const FIELDS = ['Approach', 'Components', 'Data', 'Rules', 'Security', 'Exceptions', 'Tests', 'Done'];
const LIMIT = { m: 16, p: 22 };
function expandAc(cell) { const out = []; for (const m of cell.matchAll(/(AC-[A-Z0-9]+-)(\d+)(?:…|\.\.)(\d+)/g)) for (let i = +m[2]; i <= +m[3]; i++) out.push(m[1] + String(i).padStart(m[2].length, '0')); for (const m of cell.matchAll(/AC-[A-Z0-9]+-\d+(?![\d…])/g)) out.push(m[0]); return out; }
function parse(text) {
  const tasks = [];
  for (const line of text.split('\n')) {
    const c = line.split('|').slice(1, -1).map(s => s.trim());
    if (c.length >= 9 && /^T-\d+-\d+$/.test(c[0])) tasks.push({ id: c[0], feature: c[1], ms: c[2], title: c[3], o: +c[4], m: +c[5], p: +c[6], deps: c[7] === '—' ? [] : c[7].split(/[, ]+/).filter(Boolean), ac: expandAc(c[8]) });
  }
  const blocks = {}; let cur = null;
  for (const line of text.split('\n')) { const h = line.match(/^### (T-\d+-\d+)\b/); if (h) { cur = blocks[h[1]] = {}; continue; } if (/^#{1,3} /.test(line)) { cur = null; continue; }
    const f = cur && line.match(/^- \*\*([A-Za-z]+):\*\*\s*(.*)$/); if (f) cur[f[1]] = f[2].trim(); }
  return { tasks, blocks };
}
function readiness(text, ctx = {}) {
  const { tasks, blocks } = parse(text), errors = [], ids = new Set(tasks.map(t => t.id));
  if (!tasks.length) return ['tasks: no task table found'];
  for (const t of tasks) {
    if (!(t.o > 0 && t.m >= t.o && t.p >= t.m)) errors.push(`tasks: ${t.id} estimates must satisfy 0 < O ≤ M ≤ P`);
    if (t.m > LIMIT.m || t.p > LIMIT.p) errors.push(`tasks: ${t.id} is too large (M ${t.m} h > ${LIMIT.m} or P ${t.p} h > ${LIMIT.p}); split it`);
    for (const d of t.deps) if (!ids.has(d)) errors.push(`tasks: ${t.id} depends on unknown ${d}`);
    const b = blocks[t.id]; if (!b) { errors.push(`tasks: ${t.id} has no technical specification block`); continue; }
    for (const f of FIELDS) if (!b[f] || b[f].replace(/n\/a/i, '').replace(/[—\-–\s.()]/g, '').length < 3) errors.push(`tasks: ${t.id} spec field "${f}" is missing or empty (write "n/a — reason" if truly not applicable)`);
  }
  for (const id of Object.keys(blocks)) if (!ids.has(id)) errors.push(`tasks: spec block ${id} has no row in the task table`);
  const color = {}, byId = Object.fromEntries(tasks.map(t => [t.id, t]));   // cycle detection
  const dfs = id => { if (color[id] === 2) return false; if (color[id] === 1) return true; color[id] = 1; for (const d of byId[id].deps) if (byId[d] && dfs(d)) return true; color[id] = 2; return false; };
  for (const t of tasks) if (dfs(t.id)) { errors.push(`tasks: dependency cycle involving ${t.id}`); break; }
  if (ctx.acIds) { const owned = new Map(); for (const t of tasks) for (const a of t.ac) owned.set(a, (owned.get(a) || []).concat(t.id));
    for (const a of ctx.acIds) if (!owned.has(a)) errors.push(`tasks: ${a} is not owned by any task`);
    for (const [a, o] of owned) { if (o.length > 1) errors.push(`tasks: ${a} is owned by several tasks (${o.join(', ')}); one owner only`); if (ctx.acIds.size && !ctx.acIds.has(a)) errors.push(`tasks: ${a} does not exist in the acceptance file`); } }
  return errors;
}
function plan(tasks, o = {}) {
  const bugfix = o.bugfix ?? 0.25, retest = o.retest ?? 0.30, perDay = o.perDay ?? 6;
  const byId = Object.fromEntries(tasks.map(t => [t.id, t]));
  for (const t of tasks) { t.mean = (t.o + 4 * t.m + t.p) / 6; t.sd = (t.p - t.o) / 6; }
  const memo = {}, fin = id => memo[id] ||= (byId[id].deps.length ? Math.max(...byId[id].deps.map(fin)) : 0) + byId[id].mean;
  for (const t of tasks) fin(t.id);
  const end = tasks.reduce((a, t) => memo[t.id] > memo[a.id] ? t : a), path = []; let cur = end;
  while (cur) { path.unshift(cur.id); const prev = cur.deps.length ? cur.deps.reduce((a, d) => memo[d] > memo[a] ? d : a) : null; cur = prev && byId[prev]; }
  const impl = tasks.filter(t => /^M\d$/.test(t.ms)), implH = impl.reduce((s, t) => s + t.mean, 0), qa = tasks.filter(t => t.ms === 'QA').reduce((s, t) => s + t.mean, 0), rel = tasks.filter(t => t.ms === 'Release').reduce((s, t) => s + t.mean, 0);
  const fix = implH * bugfix, rt = fix * retest, total = implH + qa + fix + rt + rel;
  const sd = Math.sqrt(tasks.reduce((s, t) => s + t.sd ** 2, 0));
  const byMs = {}; for (const t of tasks) byMs[t.ms] = (byMs[t.ms] || 0) + t.mean;
  return { byMs, implH, qa, fix, rt, rel, total, sd, path, cpHours: memo[end.id], perDay, bugfix, retest, memo };
}
module.exports = { parse, readiness, plan, expandAc };
if (require.main === module) {
  const file = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'docs/03-engineering-planning/06-task-breakdown.md';
  const ri = process.argv.indexOf('--rates'), text = fs.readFileSync(file, 'utf8'), { tasks } = parse(text), errs = readiness(text);
  if (errs.length) { console.log(errs.map(e => ' ✗ ' + e).join('\n')); }
  const r = plan(tasks, { perDay: ri > 0 ? +process.argv[ri + 1] : 6 }), f = x => x.toFixed(1);
  console.log(`tasks: ${tasks.length}; readiness errors: ${errs.length}`);
  console.log('PERT mean hours by milestone: ' + Object.entries(r.byMs).map(([k, v]) => `${k} ${f(v)}`).join(' · '));
  console.log(`implementation ${f(r.implH)} h + QA execution ${f(r.qa)} h + bug-fix allowance ${f(r.fix)} h (${r.bugfix * 100}%) + retest ${f(r.rt)} h (${r.retest * 100}% of fix) + release ${f(r.rel)} h = TOTAL ${f(r.total)} h (σ of task estimates ≈ ${f(r.sd)} h; allowances are assumptions)`);
  console.log(`critical path (${f(r.cpHours)} h of task time): ${r.path.join(' → ')}`);
  for (const n of [1, 2, 3]) { const days = Math.max(r.total / n, (r.cpHours + r.fix * (r.cpHours / r.implH) + r.rt) ) / r.perDay; console.log(`≈ ${f(days)} working days with ${n} developer(s) at ${r.perDay} productive h/day (lower bound: max of shared work and critical path)`); }
  process.exit(errs.length ? 1 : 0);
}
