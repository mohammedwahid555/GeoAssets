#!/usr/bin/env node
/* Documentation quality gate (no dependencies, Node >= 14). Reusable: project settings live in project/check-docs.config.json.
 * Usage: node tools/check-docs.js [--gate]     -> exit 1 on any failure (--gate: translation drift also fails)
 *        node tools/check-docs.js --selftest   -> proves the checks catch seeded defects
 * Checks: ID definitions & references, requirement -> feature and -> acceptance-scenario traceability, non-empty
 * acceptance criteria, design coverage (features -> screens, screens -> features), AR/EN drift (warning, error with --gate). */
const fs = require('fs'), path = require('path'), os = require('os');

const DEFAULTS = {
  baDir: 'docs/01-business-analysis',
  bilingualPattern: '^(\\d\\d-.*)\\.(en|ar)\\.md$',
  featureFile: '12-feature-inventory.md',
  acceptanceFile: '13-acceptance-criteria.md',
  idRegex: '\\b(?:FR-[A-Z]+-\\d+|NFR-[A-Z0-9]+-\\d+|BR-\\d+|OI-\\d+|DEC-\\d+|FE-\\d+|F-\\d+|AC-[A-Z0-9]+-\\d+|US-\\d+|S-\\d+|D-\\d+)\\b',
  defRowRegex: '^\\|\\s*((?:FR|NFR)-[A-Z0-9]+-\\d+|BR-\\d+|OI-\\d+|DEC-\\d+|FE-\\d+|F-\\d+|AC-[A-Z0-9]+-\\d+|US-\\d+|S-\\d+|D-\\d+)\\s*\\|',
  mustHaveFeature: ['^FR-', '^NFR-', '^BR-'],
  mustHaveAcceptance: ['^FR-', '^BR-'],
  minCriteriaLength: 10,
  engineeringCoverage: null,       // {"specFile": "docs/03-engineering-planning/02-technical-specification.md", "taskFile": "docs/03-engineering-planning/06-task-breakdown.md"}
  designCoverage: null,            // {"file": "docs/02-product-design/screens.md", "featureIds": "^F-(0[1-9]|1[0-4])$"}
};
function loadConfig(root) {
  const p = path.join(root, 'project', 'check-docs.config.json');
  return Object.assign({}, DEFAULTS, fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {});
}
const read = f => fs.readFileSync(f, 'utf8');
function expandRanges(text) {                              // FR-USR-01..04 / BR-13..16 -> every ID
  const out = [];
  for (const m of text.matchAll(/((?:N?FR)-[A-Z0-9]+-|BR-)(\d+)(?:\.\.|…)(\d+)/g)) {
    const w = m[2].length;
    for (let i = +m[2]; i <= +m[3]; i++) out.push(m[1] + String(i).padStart(w, '0'));
  }
  return out;
}

function run(root, opts = {}) {
  const C = loadConfig(root), idRe = new RegExp(C.idRegex, 'g'), defRe = new RegExp(C.defRowRegex);
  const idsIn = t => new Set([...(t.match(idRe) || []), ...expandRanges(t)]);
  const dir = path.join(root, C.baDir), errors = [], warnings = [];
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
  const text = Object.fromEntries(files.map(f => [f, read(path.join(dir, f))]));
  const extra = {};                                         // design file participates in definitions/references
  if (C.designCoverage) { const p = path.join(root, C.designCoverage.file);
    if (fs.existsSync(p)) extra[C.designCoverage.file] = read(p); else errors.push(`design: ${C.designCoverage.file} is missing`); }
  const eng = {};
  if (C.engineeringCoverage) for (const k of ['specFile', 'taskFile']) { const p = path.join(root, C.engineeringCoverage[k]);
    if (fs.existsSync(p)) eng[k] = read(p); else errors.push(`engineering: ${C.engineeringCoverage[k]} is missing`); }
  const all = Object.assign({}, text, extra);

  // 1. translation drift (SSOT policy: warning; --gate makes it an error)
  const base = {}, pat = new RegExp(C.bilingualPattern);
  for (const f of files) { const m = f.match(pat); if (m) (base[m[1]] ||= {})[m[2]] = f; }
  const drift = opts.gate ? errors : warnings;
  for (const [b, p] of Object.entries(base)) {
    if (!p.en || !p.ar) { drift.push(`translation: ${b} exists in only one language`); continue; }
    const en = idsIn(text[p.en]), ar = idsIn(text[p.ar]);
    for (const id of en) if (!ar.has(id)) drift.push(`translation: ${id} in ${p.en} but not in ${p.ar}`);
    for (const id of ar) if (!en.has(id)) drift.push(`translation: ${id} in ${p.ar} but not in ${p.en}`);
  }

  // 2. definitions = IDs at the start of a table row; every referenced ID must be defined
  const defined = new Set(), defRows = {};
  for (const [f, t] of Object.entries(all)) for (const line of t.split('\n')) {
    const m = line.match(defRe); if (m) { defined.add(m[1]); (defRows[m[1]] ||= []).push({ f, line }); }
  }
  for (const [f, t] of Object.entries(all)) for (const id of idsIn(t))
    if (!defined.has(id)) errors.push(`undefined: ${id} referenced in ${f}`);

  // 3. traceability: requirement -> feature, requirement -> acceptance scenario
  const feat = idsIn(text[C.featureFile] || ''), acc = idsIn(text[C.acceptanceFile] || '');
  const any = (list, id) => list.some(r => new RegExp(r).test(id));
  for (const id of defined) {
    if (any(C.mustHaveFeature, id) && !feat.has(id)) errors.push(`trace: ${id} not mapped to any feature`);
    if (any(C.mustHaveAcceptance, id) && !acc.has(id)) errors.push(`trace: ${id} has no acceptance scenario`);
  }

  // 4. every FR row has a real acceptance-criteria cell (last column)
  for (const [id, rows] of Object.entries(defRows)) if (/^FR-/.test(id)) for (const { f, line } of rows) {
    const cells = line.split('|').slice(1, -1).map(s => s.trim()), last = cells[cells.length - 1] || '';
    if (!last.replace(/[—-]/g, '').trim() || last.length < C.minCriteriaLength) errors.push(`criteria: ${id} in ${f} has no/too-short acceptance criteria`);
  }

  // 5. design coverage: every UI feature appears in the design file; every screen row cites a feature
  if (C.designCoverage && extra[C.designCoverage.file]) {
    const dtext = extra[C.designCoverage.file], dids = idsIn(dtext), fre = new RegExp(C.designCoverage.featureIds);
    for (const id of defined) if (/^F-\d+$/.test(id) && fre.test(id) && !dids.has(id)) errors.push(`design: ${id} has no screen/flow in ${C.designCoverage.file}`);
    for (const line of dtext.split('\n')) { const m = line.match(/^\|\s*(S-\d+)\s*\|/);
      if (m && !/\bF-\d+\b/.test(line)) errors.push(`design: ${m[1]} cites no feature`); }
  }
  if (C.engineeringCoverage && eng.specFile) {
    const sids = idsIn(eng.specFile), spec = C.engineeringCoverage.specFile;
    for (const id of defined) if (/^N?FR-/.test(id) && !sids.has(id)) errors.push(`engineering: ${id} is not mapped to a design element in ${spec}`);
    for (const id of sids) if (/^(N?FR|BR)-/.test(id) && !defined.has(id)) errors.push(`undefined: ${id} referenced in ${spec}`);
  }
  if (C.engineeringCoverage && eng.taskFile) {
    const tids = idsIn(eng.taskFile), fre = new RegExp(C.engineeringCoverage.featureIds || '^F-\\d+$');
    for (const id of defined) if (/^F-\d+$/.test(id) && fre.test(id) && !tids.has(id)) errors.push(`engineering: ${id} has no task in ${C.engineeringCoverage.taskFile}`);
    for (const e of require('./plan-calc').readiness(eng.taskFile, { acIds: new Set([...defined].filter(i => /^AC-/.test(i))) })) errors.push('engineering: ' + e);
  }
  const n = re => [...defined].filter(i => re.test(i)).length;
  return { errors, warnings, counts: { files: files.length, ids: defined.size, features: n(/^F-\d+$/), scenarios: n(/^AC-/), screens: n(/^S-\d+$/) } };
}

function selftest(root) {
  const C = loadConfig(root), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'checkdocs-'));
  const copy = () => { const t = fs.mkdtempSync(path.join(tmp, 'c-'));
    const cp = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) { const s = path.join(from, f); if (fs.statSync(s).isFile()) fs.copyFileSync(s, path.join(to, f)); } };
    cp(path.join(root, C.baDir), path.join(t, C.baDir)); cp(path.join(root, 'project'), path.join(t, 'project'));
    if (C.designCoverage) cp(path.join(root, path.dirname(C.designCoverage.file)), path.join(t, path.dirname(C.designCoverage.file)));
    if (C.engineeringCoverage) cp(path.join(root, path.dirname(C.engineeringCoverage.specFile)), path.join(t, path.dirname(C.engineeringCoverage.specFile))); return t; };
  const ba = (t, f) => path.join(t, C.baDir, f);
  const cases = [
    ['missing Arabic file (gate mode)', t => fs.unlinkSync(ba(t, '04-business-rules.ar.md')), /only one language/, { gate: true }],
    ['ID only in English (gate mode)', t => fs.appendFileSync(ba(t, '09-future-enhancements.en.md'), '\n| FE-99 | x | y |\n'), /translation: FE-99/, { gate: true }],
    ['undefined reference', t => fs.appendFileSync(ba(t, '09-future-enhancements.en.md'), '\nSee BR-99.\n'), /undefined: BR-99/, {}],
    ['requirement without feature', t => { const p = ba(t, C.featureFile); fs.writeFileSync(p, read(p).replace(/FR-DSH-02, /, '')); }, /FR-DSH-02 not mapped/, {}],
    ['requirement without scenario', t => { const p = ba(t, C.acceptanceFile); fs.writeFileSync(p, read(p).split('\n').filter(l => !l.includes('FR-DSH-02')).join('\n')); }, /FR-DSH-02 has no acceptance/, {}],
    ['empty acceptance criteria', t => { for (const l of ['en', 'ar']) { const p = ba(t, `03-functional-requirements.${l}.md`); fs.writeFileSync(p, read(p).replace(/^(\| FR-DSH-03 \|.*\| )[^|]+\|$/m, '$1 |')); } }, /criteria: FR-DSH-03/, {}],
  ];
  if (C.designCoverage) cases.push(
    ['feature without screen', t => { const p = path.join(t, C.designCoverage.file); fs.writeFileSync(p, read(p).replace(/\bF-13\b/g, 'F-xx')); }, /design: F-13 has no screen/, {}],
    ['screen without feature', t => fs.appendFileSync(path.join(t, C.designCoverage.file), '\n| S-99 | Orphan screen | none |\n'), /design: S-99 cites no feature/, {}]);
  if (C.engineeringCoverage) cases.push(
    ['requirement missing from technical spec', t => { const p = path.join(t, C.engineeringCoverage.specFile); fs.writeFileSync(p, read(p).replace(/FR-DSH-01/g, 'FR-xx').replace(/FR-DSH-01…04/g, 'x')); }, /engineering: FR-DSH-0\d is not mapped/, {}],
    ['task too large to estimate', t => { const p = path.join(t, C.engineeringCoverage.taskFile); fs.writeFileSync(p, read(p).replace('| 3 | 4 | 6 | — | — | — |', '| 30 | 40 | 60 | — | — | — |')); }, /too large/, {}],
    ['task without technical spec field', t => { const p = path.join(t, C.engineeringCoverage.taskFile); fs.writeFileSync(p, read(p).replace(/- \*\*Exceptions:\*\* [^\n]*/, '- **Exceptions:**')); }, /spec field "Exceptions" is missing/, {}],
    ['acceptance scenario owned by no task', t => { const p = path.join(t, C.engineeringCoverage.taskFile); fs.writeFileSync(p, read(p).replace('AC-DSH-01…06', '—')); }, /AC-DSH-01 is not owned/, {}],
    ['release before QA', t => { const p = path.join(t, C.engineeringCoverage.taskFile); fs.writeFileSync(p, read(p).replace('| T-05-1, T-05-2 | — | — |\n| T-06-2', '| T-05-1 | — | — |\n| T-06-2')); }, /Release task T-06-1 does not depend on QA task T-05-2/, {}],
    ['feature without task', t => { const p = path.join(t, C.engineeringCoverage.taskFile); fs.writeFileSync(p, read(p).replace(/\bF-13\b/g, 'F-xx')); }, /engineering: F-13 has no task/, {}]);
  let failed = 0;
  const clean = run(root); console.log(`baseline: ${clean.errors.length === 0 ? 'clean' : 'NOT CLEAN: ' + clean.errors[0]}`); if (clean.errors.length) failed++;
  for (const [name, mutate, expect, o] of cases) {
    const t = copy(); mutate(t); const r = run(t, o);
    const ok = r.errors.some(e => expect.test(e)); console.log(`${ok ? 'PASS' : 'FAIL'}  detects: ${name}`); if (!ok) failed++;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return failed;
}

const arg = process.argv[2], root = process.cwd();
if (arg === '--selftest') process.exit(selftest(root) ? 1 : 0);
const { errors, warnings, counts } = run(root, { gate: process.argv.includes('--gate') });
console.log(`checked ${counts.files} BA files · ${counts.ids} IDs · ${counts.features} features · ${counts.scenarios} acceptance scenarios · ${counts.screens} screens`);
if (warnings.length) console.log(`⚠ ${warnings.length} translation drift warning(s) (use --gate to enforce)`);
if (errors.length) { console.error(errors.map(e => ' ✗ ' + e).join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log('✔ all documentation checks passed');
