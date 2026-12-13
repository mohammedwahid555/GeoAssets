#!/usr/bin/env node
/* Measured token usage and wall-clock span per git-commit window, from the Claude Code session transcript.
 * Usage: node tools/usage-report.js [transcript.jsonl] [--rates project/pricing.json]
 *   default transcript: newest *.jsonl in ~/.claude/projects/<cwd with separators replaced by ->/
 * Cost is computed ONLY if a rates file is given ({"input":x,"output":y,"cache_write":z,"cache_read":w} USD per 1M tokens);
 * no price is assumed. Main-session assistant messages only (sub-agent usage is reported by the harness per task).
 * Messages are de-duplicated by message id (a message is logged once per content block). */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const args = process.argv.slice(2), ri = args.indexOf('--rates');
const rates = ri >= 0 ? JSON.parse(fs.readFileSync(args[ri + 1], 'utf8')) : null;
let file = args.find((a, i) => !a.startsWith('--') && i !== ri + 1);
if (!file) {
  const dir = path.join(os.homedir(), '.claude', 'projects', process.cwd().replace(/[:\\/]/g, '-').replace(/^-+/, ''));
  const alt = fs.readdirSync(path.dirname(dir)).find(d => d.toLowerCase() === path.basename(dir).toLowerCase());
  const d = path.join(path.dirname(dir), alt);
  file = fs.readdirSync(d).filter(f => f.endsWith('.jsonl')).map(f => path.join(d, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
}
const msgs = new Map();
for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
  if (!l) continue; let o; try { o = JSON.parse(l); } catch { continue; }
  if (o.type !== 'assistant' || !o.message || !o.message.usage) continue;
  const id = o.message.id || o.uuid, u = o.message.usage, t = new Date(o.timestamp).getTime(), prev = msgs.get(id);
  if (!prev || u.output_tokens >= prev.u.output_tokens) msgs.set(id, { t, u });
}
const commits = cp.execSync('git log --format=%ct%x09%h%x09%s --reverse', { encoding: 'utf8' }).trim().split('\n').map(l => { const [s, h, ...m] = l.split('\t'); return { t: +s * 1000, h, m: m.join(' ') }; });
const wins = [{ label: 'up to ' + (commits[0] || {}).h, from: 0, to: (commits[0] || { t: Infinity }).t }];
commits.forEach((c, i) => wins.push({ label: `${c.h} → ${(commits[i + 1] || { h: 'now' }).h}`, from: c.t, to: (commits[i + 1] || { t: Infinity }).t }));
const rows = wins.map(w => ({ label: w.label, n: 0, inp: 0, out: 0, cw: 0, cr: 0, prev: null, act: 0, wait: 0 }));
const GAP = 10 * 60000; // gaps above 10 min between consecutive API calls are counted as waiting (client/owner review), not work
for (const { t, u } of [...msgs.values()].sort((a, b) => a.t - b.t)) {
  const i = wins.findIndex(w => t >= w.from && t < w.to); if (i < 0) continue; const r = rows[i];
  r.n++; r.inp += u.input_tokens || 0; r.out += u.output_tokens || 0; r.cw += u.cache_creation_input_tokens || 0; r.cr += u.cache_read_input_tokens || 0;
  if (r.prev !== null) { const g = t - r.prev; if (g > GAP) r.wait += g; else r.act += g; } r.prev = t;
}
const tot = { n: 0, inp: 0, out: 0, cw: 0, cr: 0 }, cost = r => rates ? ((r.inp * rates.input + r.out * rates.output + r.cw * (rates.cache_write || 0) + r.cr * (rates.cache_read || 0)) / 1e6).toFixed(2) : 'n/a';
console.log('window | api calls | active min | waiting min | input | output | cache write | cache read | cost USD');
for (const r of rows) { if (!r.n) continue; for (const k of Object.keys(tot)) tot[k] += r[k];
  console.log(`${r.label} | ${r.n} | ${Math.round(r.act / 60000)} | ${Math.round(r.wait / 60000)} | ${r.inp} | ${r.out} | ${r.cw} | ${r.cr} | ${cost(r)}`); }
console.log(`TOTAL | ${tot.n} | | ${tot.inp} | ${tot.out} | ${tot.cw} | ${tot.cr} | ${cost(tot)}`);
