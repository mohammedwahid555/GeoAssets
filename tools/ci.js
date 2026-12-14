#!/usr/bin/env node
// One pipeline for local and CI (T-00-2). Usage: node tools/ci.js [--no-db] [--only <step-prefix>] | --selftest
// Rule: a failing OR not-run mandatory step fails the pipeline (exit 1 failed, exit 3 incomplete). Nothing is silently skipped.
//   exit 0  every step ran and passed
//   exit 1  at least one step failed
//   exit 3  no failure, but a mandatory step did not run (e.g. database tests without GEOASSETS_TEST_DB / with --no-db)
const cp = require('child_process'), path = require('path'), fs = require('fs');
const root = path.resolve(__dirname, '..');
const norm = p => (process.platform === 'win32' ? p.replace(/^[a-z]:/, m => m.toUpperCase()) : p);   // vitest breaks on lower-case drive letters
const R = norm(root);
const sh = (cmd, cwd = R, env = {}) => { const r = cp.spawnSync(cmd, { shell: true, cwd, stdio: 'inherit', env: { ...process.env, ...env } }); return r.status === 0; };
const hasDb = () => !!process.env.GEOASSETS_TEST_DB && !process.argv.includes('--no-db');

const STEPS = [
  { name: 'docs: check-docs', run: () => sh('node tools/check-docs.js') },
  { name: 'docs: check-docs selftest', run: () => sh('node tools/check-docs.js --selftest') },
  { name: 'docs: test-case matrix is fresh', run: () => sh('node tools/gen-test-matrix.js --check') },
  { name: 'docs: plan readiness', run: () => sh('node tools/plan-calc.js docs/03-engineering-planning/06-task-breakdown.md --ai docs/03-engineering-planning/08-ai-assisted-delivery-plan.md > ' + (process.platform === 'win32' ? 'NUL' : '/dev/null')) },
  { name: 'prototype: logic tests', run: () => sh('node docs/02-product-design/prototype/logic.test.js') },
  { name: 'backend: build (warnings are errors)', run: () => sh('dotnet build -warnaserror -nologo -v q') },
  { name: 'backend: unit tests', run: () => sh('dotnet test tests/Unit --no-build -nologo') },
  { name: 'backend: integration tests (no database)', run: () => sh('dotnet test tests/Integration --no-build -nologo --filter "Category!=Db"') },
  { name: 'backend: database tests (real PostGIS)', mandatoryDb: true, run: () => sh('dotnet test tests/Integration --no-build -nologo --filter "Category=Db"') },
  { name: 'web: install', run: () => sh('npm ci --no-audit --no-fund', path.join(R, 'web')) },
  { name: 'web: typecheck', run: () => sh('npm run typecheck', path.join(R, 'web')) },
  { name: 'web: unit tests', run: () => sh('npm test', path.join(R, 'web')) },
  { name: 'web: production build', run: () => sh('npm run build', path.join(R, 'web')) },
];

function runPipeline(steps, { dbAvailable }) {
  const results = [];
  for (const s of steps) {
    if (s.mandatoryDb && !dbAvailable) { results.push({ name: s.name, status: 'NOT RUN' }); continue; }
    console.log(`\n=== ${s.name}`); let ok = false; try { ok = s.run(); } catch { ok = false; }
    results.push({ name: s.name, status: ok ? 'PASS' : 'FAIL' });
  }
  return results;
}
const verdict = results => results.some(r => r.status === 'FAIL') ? 1 : results.some(r => r.status === 'NOT RUN') ? 3 : 0;
function summary(results) {
  console.log('\n──────── pipeline summary ────────');
  for (const r of results) console.log(`${r.status.padEnd(7)} ${r.name}`);
  const v = verdict(results);
  console.log(v === 0 ? 'RESULT: PASS (all steps ran)' : v === 1 ? 'RESULT: FAIL' : 'RESULT: INCOMPLETE — mandatory step(s) NOT RUN (not a pass). Set GEOASSETS_TEST_DB or run in CI.');
  return v;
}

if (process.argv.includes('--selftest')) {   // proves the pipeline goes red for a broken step and does not call a not-run step a pass
  const assert = require('assert');
  const ok = { name: 'ok', run: () => true }, bad = { name: 'deliberately failing', run: () => false }, db = { name: 'db', mandatoryDb: true, run: () => true };
  assert.strictEqual(verdict(runPipeline([ok], { dbAvailable: true })), 0);
  assert.strictEqual(verdict(runPipeline([ok, bad], { dbAvailable: true })), 1);
  assert.strictEqual(verdict(runPipeline([ok, db], { dbAvailable: false })), 3);
  assert.strictEqual(verdict(runPipeline([bad, db], { dbAvailable: false })), 1);
  console.log('\nci selftest: PASS (green=0, failing step=1, not-run mandatory step=3)'); process.exit(0);
}
const oi = process.argv.indexOf('--only'), only = oi > 0 ? process.argv[oi + 1] : null;
process.exit(summary(runPipeline(only ? STEPS.filter(s => s.name.startsWith(only)) : STEPS, { dbAvailable: hasDb() })));
