#!/usr/bin/env node
/* Minimal time log: node tools/worklog.js start "<phase>" "<activity>"  |  node tools/worklog.js stop  |  node tools/worklog.js report
 * Writes docs/00-workflow/worklog.csv (tokens/cost are added by hand from the /cost output: columns tokens_in,tokens_out,cost_usd). */
const fs = require('fs'), path = require('path');
const file = path.join(process.cwd(), 'docs/00-workflow/worklog.csv'), state = path.join(process.cwd(), '.worklog-open');
const HEAD = 'start,end,minutes,phase,activity,tokens_in,tokens_out,cost_usd\n';
const [cmd, phase = '', ...act] = process.argv.slice(2), now = new Date();
if (!fs.existsSync(file)) fs.writeFileSync(file, HEAD);
if (cmd === 'start') { fs.writeFileSync(state, JSON.stringify({ start: now.toISOString(), phase, activity: act.join(' ') })); console.log('started', now.toISOString()); }
else if (cmd === 'stop') {
  const o = JSON.parse(fs.readFileSync(state, 'utf8')), min = Math.round((now - new Date(o.start)) / 60000);
  fs.appendFileSync(file, [o.start, now.toISOString(), min, o.phase, `"${o.activity}"`, '', '', ''].join(',') + '\n'); fs.unlinkSync(state); console.log(`logged ${min} min`);
} else if (cmd === 'report') {
  const rows = fs.readFileSync(file, 'utf8').trim().split('\n').slice(1).map(l => l.split(',')), by = {};
  for (const r of rows) by[r[3]] = (by[r[3]] || 0) + Number(r[2]); console.log(by);
} else console.log('usage: start <phase> <activity> | stop | report');
