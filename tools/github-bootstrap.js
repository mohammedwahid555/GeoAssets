#!/usr/bin/env node
// Plans (default, dry-run) or creates (--apply, needs `gh` installed and authenticated by the owner) the GitHub tracking set:
// labels (.github/labels.yml + feature:F-NN), milestones, one issue per feature, one issue per gate. Idempotent by title/name.
// Usage: node tools/github-bootstrap.js [--apply] [--repo owner/name]
const fs = require('fs'), cp = require('child_process'), path = require('path');
const apply = process.argv.includes('--apply'), ri = process.argv.indexOf('--repo'), repo = ri > 0 ? process.argv[ri + 1] : null;
const cfgP = 'project/check-docs.config.json', cfg = fs.existsSync(cfgP) ? JSON.parse(fs.readFileSync(cfgP, 'utf8')) : {};
const inv = fs.readFileSync(path.join(cfg.baDir || 'docs/01-business-analysis', cfg.featureFile || '12-feature-inventory.md'), 'utf8');
const features = [...inv.matchAll(/^\|\s*(F-\d+)\s*\|\s*([^|]+?)\s*\|\s*[^|]*\|\s*([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|/gm)].map(m => ({ id: m[1], title: m[2], fr: m[3].trim(), br: m[4].trim(), nfr: m[5].trim(), ac: m[6].trim() })).filter((f, i, a) => a.findIndex(x => x.id === f.id) === i);
const labels = [...fs.readFileSync('.github/labels.yml', 'utf8').matchAll(/name: "([^"]+)", color: "([^"]+)"/g)].map(m => ({ name: m[1], color: m[2] }))
  .concat(features.map(f => ({ name: 'feature:' + f.id, color: 'ededed' })));
const milestones = ['M0 Foundations', 'M1 Access', 'M2 Catalogue', 'M3 Discovery', 'M4 Quality'];
const gates = [['G2', 'Design (soft gate)'], ['G3', 'Engineering Planning & Technical Specification (hard gate before Implementation)'], ['G4', 'Implementation milestone review'], ['G5', 'QA'], ['G6', 'Release & Deployment']];
const R = repo ? ['--repo', repo] : [];
const gh = (args, input) => cp.execFileSync('gh', [...args, ...R], { encoding: 'utf8', input });
const plan = [];
for (const l of labels) plan.push({ kind: 'label', key: l.name, run: () => gh(['label', 'create', l.name, '--color', l.color, '--force']) });
for (const m of milestones) plan.push({ kind: 'milestone', key: m, run: () => { try { gh(['api', 'repos/{owner}/{repo}/milestones', '-f', 'title=' + m]); } catch (e) { if (!/already_exists|Validation/.test(String(e.stderr || e.message))) throw e; } } });
for (const f of features) plan.push({ kind: 'issue', key: `${f.id} ${f.title}`, run: () => gh(['issue', 'create', '--title', `${f.id} ${f.title}`, '--label', `type:feature,feature:${f.id}`, '--body', `Feature ${f.id}\n\nFR: ${f.fr}\nBR: ${f.br}\nNFR: ${f.nfr}\nAcceptance: ${f.ac}\n\nSee docs/01-business-analysis/12-feature-inventory.md. Completion = generic DoD + feature conditions (PROJECT-TRACKING §4).`]) });
for (const [g, t] of gates) plan.push({ kind: 'issue', key: `Gate ${g}: ${t}`, run: () => gh(['issue', 'create', '--title', `Gate ${g}: ${t}`, '--label', 'type:gate', '--body', 'Three states tracked separately: document review / business-decision completeness / human approval. Approval is recorded by a human only.']) });
const count = k => plan.filter(p => p.kind === k).length;
console.log(`${apply ? 'APPLY' : 'DRY-RUN'}: ${count('label')} labels, ${count('milestone')} milestones, ${count('issue')} issues (${features.length} features + ${gates.length} gates)${repo ? ' → ' + repo : ''}`);
if (!apply) { for (const p of plan) console.log(`  would create ${p.kind}: ${p.key}`); console.log('No changes made. Re-run with --apply after installing and authenticating gh.'); process.exit(0); }
try { cp.execFileSync('gh', ['--version'], { stdio: 'ignore' }); } catch { console.error('gh is not installed/authenticated; nothing was changed.'); process.exit(2); }
const existing = new Set(JSON.parse(gh(['issue', 'list', '--state', 'all', '--limit', '500', '--json', 'title'])).map(i => i.title));
for (const p of plan) { if (p.kind === 'issue' && existing.has(p.key)) { console.log('exists  ', p.key); continue; } p.run(); console.log('created ', p.kind, p.key); }
