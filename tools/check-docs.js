#!/usr/bin/env node
/* Documentation quality gate (no dependencies, Node >= 14).
 * Usage: node tools/check-docs.js [docsDir]      -> exit code 1 on any failure
 *        node tools/check-docs.js --selftest     -> proves the checks catch seeded defects
 * Project-specific values live in CONFIG below (reusable: change CONFIG only). */
const fs = require('fs'), path = require('path'), os = require('os');

const CONFIG = {
  baDir: 'docs/01-business-analysis',
  bilingualPattern: /^(\d\d-.*)\.(en|ar)\.md$/,          // files that must exist in both languages
  featureFile: '12-feature-inventory.md',
  acceptanceFile: '13-acceptance-criteria.md',
  idRegex: /\b(?:FR-[A-Z]+-\d+|NFR-[A-Z0-9]+-\d+|BR-\d+|OI-\d+|DEC-\d+|FE-\d+|F-\d+|AC-[A-Z0-9]+-\d+|US-\d+)\b/g,
  mustHaveFeature: [/^FR-/, /^NFR-/, /^BR-/],               // every such ID must belong to a feature
  mustHaveAcceptance: [/^FR-/, /^BR-/],                     // every such ID needs an acceptance scenario
  minCriteriaLength: 10,
};

const read = f => fs.readFileSync(f, 'utf8');
function expandRanges(text) {                              // FR-USR-01..04 / BR-13..16 -> every ID
  const out = [];
  for (const m of text.matchAll(/((?:N?FR)-[A-Z0-9]+-|BR-)(\d+)\.\.(\d+)/g)) {
    const w = m[2].length;
    for (let i = +m[2]; i <= +m[3]; i++) out.push(m[1] + String(i).padStart(w, '0'));
  }
  return out;
}
const idsIn = t => new Set([...(t.match(CONFIG.idRegex) || []), ...expandRanges(t)]);

function run(root) {
  const dir = path.join(root, CONFIG.baDir), errors = [];
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
  const text = Object.fromEntries(files.map(f => [f, read(path.join(dir, f))]));

  // 1. language parity: file pairs and identical ID sets
  const base = {};
  for (const f of files) { const m = f.match(CONFIG.bilingualPattern); if (m) (base[m[1]] ||= {})[m[2]] = f; }
  for (const [b, p] of Object.entries(base)) {
    if (!p.en || !p.ar) { errors.push(`parity: ${b} exists in only one language`); continue; }
    const en = idsIn(text[p.en]), ar = idsIn(text[p.ar]);
    for (const id of en) if (!ar.has(id)) errors.push(`parity: ${id} in ${p.en} but not in ${p.ar}`);
    for (const id of ar) if (!en.has(id)) errors.push(`parity: ${id} in ${p.ar} but not in ${p.en}`);
  }

  // 2. definitions = IDs at the start of a table row; every referenced ID must be defined
  const defined = new Set(), defRows = {};
  for (const f of files) for (const line of text[f].split('\n')) {
    const m = line.match(/^\|\s*((?:FR|NFR)-[A-Z0-9]+-\d+|BR-\d+|OI-\d+|DEC-\d+|FE-\d+|F-\d+|AC-[A-Z0-9]+-\d+|US-\d+)\s*\|/);
    if (m) { defined.add(m[1]); (defRows[m[1]] ||= []).push({ f, line }); }
  }
  for (const f of files) for (const id of idsIn(text[f]))
    if (!defined.has(id)) errors.push(`undefined: ${id} referenced in ${f}`);

  // 3. traceability: requirement -> feature, requirement -> acceptance scenario
  const feat = idsIn(text[CONFIG.featureFile] || ''), acc = idsIn(text[CONFIG.acceptanceFile] || '');
  for (const id of defined) {
    if (CONFIG.mustHaveFeature.some(r => r.test(id)) && !feat.has(id)) errors.push(`trace: ${id} not mapped to any feature`);
    if (CONFIG.mustHaveAcceptance.some(r => r.test(id)) && !acc.has(id)) errors.push(`trace: ${id} has no acceptance scenario`);
  }

  // 4. every FR row has a real acceptance-criteria cell (last column)
  for (const [id, rows] of Object.entries(defRows)) if (/^FR-/.test(id)) for (const { f, line } of rows) {
    const cells = line.split('|').slice(1, -1).map(s => s.trim());
    if (!(cells[cells.length - 1] || '').replace(/[—-]/g, '').trim() || cells[cells.length - 1].length < CONFIG.minCriteriaLength)
      errors.push(`criteria: ${id} in ${f} has no/too-short acceptance criteria`);
  }
  return { errors, counts: { files: files.length, ids: defined.size, features: [...defined].filter(i => /^F-\d+$/.test(i)).length, scenarios: [...defined].filter(i => /^AC-/.test(i)).length } };
}

function selftest(root) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'checkdocs-'));
  const copy = () => { const t = fs.mkdtempSync(path.join(tmp, 'c-')); fs.mkdirSync(path.join(t, CONFIG.baDir), { recursive: true });
    for (const f of fs.readdirSync(path.join(root, CONFIG.baDir))) fs.copyFileSync(path.join(root, CONFIG.baDir, f), path.join(t, CONFIG.baDir, f)); return t; };
  const cases = [
    ['missing Arabic file', t => fs.unlinkSync(path.join(t, CONFIG.baDir, '04-business-rules.ar.md')), /only one language/],
    ['ID only in English', t => fs.appendFileSync(path.join(t, CONFIG.baDir, '09-future-enhancements.en.md'), '\n| FE-99 | x | y |\n'), /parity: FE-99/],
    ['undefined reference', t => fs.appendFileSync(path.join(t, CONFIG.baDir, '09-future-enhancements.en.md'), '\nSee BR-99.\n'), /undefined: BR-99/],
    ['requirement without feature', t => { const p = path.join(t, CONFIG.baDir, CONFIG.featureFile); fs.writeFileSync(p, read(p).replace(/FR-DSH-02, /, '')); }, /FR-DSH-02 not mapped/],
    ['requirement without scenario', t => { const p = path.join(t, CONFIG.baDir, CONFIG.acceptanceFile); fs.writeFileSync(p, read(p).split('\n').filter(l => !l.includes('FR-DSH-02')).join('\n')); }, /FR-DSH-02 has no acceptance/],
    ['empty acceptance criteria', t => { for (const l of ['en', 'ar']) { const p = path.join(t, CONFIG.baDir, `03-functional-requirements.${l}.md`); fs.writeFileSync(p, read(p).replace(/^(\| FR-DSH-03 \|.*\| )[^|]+\|$/m, '$1 |')); } }, /criteria: FR-DSH-03/],
  ];
  let failed = 0;
  const clean = run(root); console.log(`baseline: ${clean.errors.length === 0 ? 'clean' : 'NOT CLEAN'}`); if (clean.errors.length) failed++;
  for (const [name, mutate, expect] of cases) {
    const t = copy(); mutate(t); const r = run(t);
    const ok = r.errors.some(e => expect.test(e)); console.log(`${ok ? 'PASS' : 'FAIL'}  detects: ${name}`); if (!ok) failed++;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return failed;
}

const arg = process.argv[2], root = process.cwd();
if (arg === '--selftest') process.exit(selftest(root) ? 1 : 0);
const { errors, counts } = run(arg && arg !== '--selftest' ? path.resolve(arg) : root);
console.log(`checked ${counts.files} BA files · ${counts.ids} IDs · ${counts.features} features · ${counts.scenarios} acceptance scenarios`);
if (errors.length) { console.error(errors.map(e => ' ✗ ' + e).join('\n')); console.error(`\n${errors.length} problem(s)`); process.exit(1); }
console.log('✔ all documentation checks passed');
