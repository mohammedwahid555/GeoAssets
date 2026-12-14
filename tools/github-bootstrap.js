#!/usr/bin/env node
// Builds the tracking hierarchy  Epic → Feature → Task → Subtasks  from the project documents.
//   Epic      1 issue  (type:epic)               body = checklist of feature issues
//   Feature   F-NN     (type:feature, feature:F-NN) body = requirements + checklist of its task issues
//   Task      T-MM-N   (type:task, feature:F-NN, ms:Mx) body = spec fields + SUBTASK CHECKLIST (task list items)
//   Gates     G2..G6   (type:gate)
// Parent↔child links: GitHub native sub-issues (best effort) AND task-list checklists (always visible, progress bar).
// Usage:  node tools/github-bootstrap.js                      dry-run: prints the hierarchy and counts, changes nothing
//         node tools/github-bootstrap.js --apply [--repo o/n] creates labels, milestones, issues (needs `gh` authenticated by the owner)
//         node tools/github-bootstrap.js --tracker <file>     writes the same hierarchy as a markdown checklist in the repo (refuses to overwrite)
const fs = require('fs'), cp = require('child_process'), path = require('path');
const { parse } = require('./plan-calc');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const apply = process.argv.includes('--apply'), repo = arg('--repo'), trackerFile = arg('--tracker');
const cfgP = 'project/check-docs.config.json', cfg = fs.existsSync(cfgP) ? JSON.parse(fs.readFileSync(cfgP, 'utf8')) : {};
const inv = fs.readFileSync(path.join(cfg.baDir || 'docs/01-business-analysis', cfg.featureFile || '12-feature-inventory.md'), 'utf8');
const features = [...inv.matchAll(/^\|\s*(F-\d+)\s*\|\s*([^|]+?)\s*\|\s*[^|]*\|\s*([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|/gm)].map(m => ({ id: m[1], title: m[2], fr: m[3].trim(), br: m[4].trim(), nfr: m[5].trim(), ac: m[6].trim() })).filter((f, i, a) => a.findIndex(x => x.id === f.id) === i);
const { tasks, blocks } = parse(fs.readFileSync(cfg.engineeringCoverage ? cfg.engineeringCoverage.taskFile : 'docs/03-engineering-planning/06-task-breakdown.md', 'utf8'));
const msName = { M0: 'M0 Foundations', M1: 'M1 Access', M2: 'M2 Catalogue', M3: 'M3 Discovery', M4: 'M4 Quality', QA: 'QA', Release: 'Release' };
const milestones = Object.values(msName);
const usable = v => v && !/^n\/a\b/i.test(v);
function subtasks(t) {
  const b = blocks[t.id] || {}, s = [];
  s.push(`Implement — ${b.Approach || t.title}`);
  if (usable(b.Components)) s.push(`Components — ${b.Components}`);
  if (usable(b.Data)) s.push(`Data — ${b.Data}`);
  if (usable(b.Rules)) s.push(`Business/validation rules — ${b.Rules}`);
  if (usable(b.Security)) s.push(`Security — ${b.Security}`);
  if (usable(b.Exceptions)) s.push(`Error/edge handling — ${b.Exceptions}`);
  s.push(`Tests written and passing — ${b.Tests || 'see task spec'}`);
  s.push('Code review by a human + documentation updated');
  s.push(`Acceptance evidence recorded — ${b.Done || 'see task spec'}`);
  return s;
}
const ownerOf = t => t.feature && t.feature !== '—' ? t.feature : null;
const groups = [['Foundations & release (no single feature)', null], ...features.map(f => [`${f.id} ${f.title}`, f.id])];
const gates = [['G3', 'Engineering Planning & Technical Specification (hard gate before Implementation)'], ['G4', 'Implementation milestone review'], ['G5', 'QA'], ['G6', 'Release & Deployment']];
const taskBody = t => { const b = blocks[t.id] || {}; return `**Task ${t.id}** · ${msName[t.ms]} · type ${t.type} · estimate (traditional baseline) ${t.o}/${t.m}/${t.p} h\nFeature: ${ownerOf(t) || 'none (cross-cutting)'}\nCode deps: ${t.code.join(', ') || '—'} · Completion deps: ${t.done.join(', ') || '—'}\nAcceptance scenarios owned: ${t.ac.length ? t.ac[0] + ' … ' + t.ac[t.ac.length - 1] + ` (${t.ac.length})` : '—'}\n\n### Subtasks\n${subtasks(t).map(x => '- [ ] ' + x).join('\n')}\n\nSpec: docs/03-engineering-planning/06-task-breakdown.md §${t.id}. Done = all boxes ticked, PR merged with \`Closes #\`, evidence linked. No auto-close of bugs (PROJECT-TRACKING §4).`; };
const featBody = f => `**Feature ${f.id}**\nFR: ${f.fr}\nBR: ${f.br}\nNFR: ${f.nfr}\nAcceptance: ${f.ac}\n\nSee docs/01-business-analysis/12-feature-inventory.md. Completion = generic DoD + feature conditions (PROJECT-TRACKING §4).`;
const epicTitle = 'EPIC: GeoAssets v1 — geographic asset management (KSA)';
const epicBody = 'Epic for the whole v1 scope. Follow progress from the checklists below (features → tasks → subtasks). Implementation starts only after explicit G3 approval recorded by a human in docs/00-workflow/phase-status.md.';
const tk = tasks.filter(t => groups.some(g => g[1] === ownerOf(t)) || !ownerOf(t));
const n = { subs: tasks.reduce((a, t) => a + subtasks(t).length, 0) };

function printOrWriteTracker() {
  const L = ['# Implementation Tracker — checklist (Epic → Feature → Task → Subtask)', '', 'Status: **not started — G3 not approved.** Generated from `12-feature-inventory.md` and `06-task-breakdown.md` by `node tools/github-bootstrap.js --tracker`. Tick a box only with evidence (commit/PR/test result). The same hierarchy is created as GitHub issues by `--apply`; where both exist the GitHub issues are the live source and this file is the offline copy.', '', `## Epic: ${epicTitle}`, ''];
  for (const [name, fid] of groups) {
    const ts = tasks.filter(t => ownerOf(t) === fid && (fid || true));
    const own = fid ? ts : tasks.filter(t => !ownerOf(t));
    L.push(`- [ ] **${name}**`);
    for (const t of own) { L.push(`  - [ ] **${t.id}** ${t.title} _(${msName[t.ms]}, ${t.m} h)_`); for (const s of subtasks(t)) L.push(`    - [ ] ${s}`); }
  }
  L.push('', '## Gates'); for (const [g, t] of gates) L.push(`- [ ] ${g}: ${t} — recorded by a human only`);
  return L.join('\n') + '\n';
}
if (trackerFile) { if (fs.existsSync(trackerFile)) { console.error(trackerFile + ' exists; refusing to overwrite recorded progress.'); process.exit(2); } fs.writeFileSync(trackerFile, printOrWriteTracker()); console.log('wrote ' + trackerFile); process.exit(0); }

const labelDefs = [...fs.readFileSync('.github/labels.yml', 'utf8').matchAll(/name: "([^"]+)", color: "([^"]+)"/g)].map(m => ({ name: m[1], color: m[2] }));
const extra = [{ name: 'type:epic', color: '3e4b9e' }, ...features.map(f => ({ name: 'feature:' + f.id, color: 'ededed' })), ...Object.keys(msName).map(k => ({ name: 'ms:' + k, color: 'bfdadc' }))];
const labels = [...labelDefs, ...extra].filter((l, i, a) => a.findIndex(x => x.name === l.name) === i);
const nFeatIssues = features.length, nTaskIssues = tasks.length;
console.log(`${apply ? 'APPLY' : 'DRY-RUN'}: ${labels.length} labels, ${milestones.length} milestones, 1 epic + ${nFeatIssues} features + ${nTaskIssues} tasks + ${gates.length} gates = ${1 + nFeatIssues + nTaskIssues + gates.length} issues, ${n.subs} subtask checkboxes${repo ? ' → ' + repo : ''}`);
if (!apply) {
  console.log('\n' + epicTitle);
  for (const [name, fid] of groups) { const own = fid ? tasks.filter(t => ownerOf(t) === fid) : tasks.filter(t => !ownerOf(t)); console.log(`  ${name}  (${own.length} tasks)`); for (const t of own) console.log(`    ${t.id} ${t.title}  [${subtasks(t).length} subtasks]`); }
  console.log('\nNo changes made. Re-run with --apply after installing and authenticating gh (owner action).'); process.exit(0);
}
try { cp.execFileSync('gh', ['auth', 'status'], { stdio: 'ignore' }); } catch { console.error('gh is not installed or not authenticated; nothing was changed.'); process.exit(2); }
const R = repo ? ['--repo', repo] : [];
const gh = (args, input) => cp.execFileSync('gh', [...args, ...R], { encoding: 'utf8', input });
const slug = repo || JSON.parse(cp.execFileSync('gh', ['repo', 'view', '--json', 'nameWithOwner'], { encoding: 'utf8' })).nameWithOwner;
const existing = new Map(JSON.parse(gh(['issue', 'list', '--state', 'all', '--limit', '1000', '--json', 'title,number'])).map(i => [i.title, i.number]));
for (const l of labels) gh(['label', 'create', l.name, '--color', l.color, '--force']);
for (const m of milestones) { try { cp.execFileSync('gh', ['api', `repos/${slug}/milestones`, '-f', 'title=' + m], { stdio: 'pipe' }); } catch (e) { if (!/already_exists|Validation/.test(String(e.stderr || e.message))) throw e; } }
function create(title, labelsCsv, body, ms) {
  if (existing.has(title)) { console.log('exists  ', title); return existing.get(title); }
  const a = ['issue', 'create', '--title', title, '--label', labelsCsv, '--body', body]; if (ms) a.push('--milestone', ms);
  const url = gh(a).trim(), num = +url.split('/').pop(); existing.set(title, num); console.log('created ', '#' + num, title); return num;
}
const link = (parent, child) => { try { const id = JSON.parse(cp.execFileSync('gh', ['api', `repos/${slug}/issues/${child}`], { encoding: 'utf8' })).id; cp.execFileSync('gh', ['api', '-X', 'POST', `repos/${slug}/issues/${parent}/sub_issues`, '-F', 'sub_issue_id=' + id], { stdio: 'pipe' }); } catch { /* native sub-issues unavailable: the checklist link remains */ } };
const epic = create(epicTitle, 'type:epic', epicBody);
const featNum = {}, taskNum = {};
for (const f of features) featNum[f.id] = create(`${f.id} ${f.title}`, `type:feature,feature:${f.id}`, featBody(f));
for (const t of tasks) taskNum[t.id] = create(`${t.id} ${t.title}`, ['type:task', ownerOf(t) ? 'feature:' + ownerOf(t) : null, 'ms:' + t.ms].filter(Boolean).join(','), taskBody(t), msName[t.ms]);
const edit = (num, body) => gh(['issue', 'edit', String(num), '--body', body]);
for (const f of features) { const ts = tasks.filter(t => ownerOf(t) === f.id); edit(featNum[f.id], featBody(f) + '\n\n### Tasks\n' + ts.map(t => `- [ ] #${taskNum[t.id]} ${t.id} ${t.title}`).join('\n')); for (const t of ts) link(featNum[f.id], taskNum[t.id]); link(epic, featNum[f.id]); }
const loose = tasks.filter(t => !ownerOf(t));
edit(epic, epicBody + '\n\n### Features\n' + features.map(f => `- [ ] #${featNum[f.id]} ${f.id} ${f.title}`).join('\n') + '\n\n### Foundations, QA and release tasks\n' + loose.map(t => `- [ ] #${taskNum[t.id]} ${t.id} ${t.title}`).join('\n') + '\n\n### Gates\nSee issues labelled type:gate.');
for (const t of loose) link(epic, taskNum[t.id]);
for (const [g, t] of gates) create(`Gate ${g}: ${t}`, 'type:gate', 'Three states tracked separately: document review / business-decision completeness / human approval. Approval is recorded by a human only.');
console.log('Done. Open the Epic issue to follow progress.');
