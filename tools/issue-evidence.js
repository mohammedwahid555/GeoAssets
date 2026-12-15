#!/usr/bin/env node
// Records machine evidence on a task issue (process tool, M1): ticks every subtask EXCEPT "Code review by a human" (and any --keep prefix),
// adds the label status:awaiting-review and posts the evidence comment. Never closes the issue (closing needs the human review).
// Usage: node tools/issue-evidence.js <issue#> "<evidence text>" [--keep "<subtask prefix>"]... [--repo owner/name]
const cp = require('child_process');
const a = process.argv.slice(2), num = a[0], text = a[1];
const keep = a.flatMap((x, i) => x === '--keep' ? [a[i + 1]] : []), ri = a.indexOf('--repo'), R = ['--repo', ri > 0 ? a[ri + 1] : 'mohammedwahid555/GeoAssets'];
if (!num || !text) { console.error('usage: issue-evidence.js <issue#> "<evidence>" [--keep "<prefix>"]'); process.exit(2); }
const gh = (args, input) => cp.execFileSync('gh', [...args, ...R], { encoding: 'utf8', input });
const body = JSON.parse(gh(['issue', 'view', num, '--json', 'body'])).body.split('\n')
  .map(l => /^- \[ \] /.test(l) && !/^- \[ \] Code review by a human/.test(l) && !keep.some(k => l.startsWith('- [ ] ' + k)) ? l.replace('- [ ] ', '- [x] ') : l).join('\n');
gh(['issue', 'edit', num, '--body-file', '-', '--add-label', 'status:awaiting-review'], body);
gh(['issue', 'comment', num, '--body', `${text}\n\nNot ticked: **Code review by a human**${keep.length ? ' and: ' + keep.join('; ') : ''}. Issue stays open (label \`status:awaiting-review\`) until the human review.`]);
console.log('evidence recorded on #' + num);
