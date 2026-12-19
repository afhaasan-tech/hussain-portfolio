// Builds the site and publishes dist/ to the gh-pages branch (GitHub Pages source), keeping the same URL.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const run = (c, o = {}) => execSync(c, { stdio: 'inherit', ...o });
run('npm run build');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ghp-'));
const url = execSync('git remote get-url origin').toString().trim();
run(`git clone --branch gh-pages --single-branch ${url} "${tmp}"`);
for (const f of fs.readdirSync(tmp)) if (f !== '.git') fs.rmSync(path.join(tmp, f), { recursive: true, force: true });
fs.cpSync('dist', tmp, { recursive: true });
fs.writeFileSync(path.join(tmp, '.nojekyll'), '');
if (process.env.PORTRAIT === '1') fs.copyFileSync('private/hussain.webp', path.join(tmp, 'img/hussain.webp')); // only with consent
run('git add -A', { cwd: tmp });
try { run(`git commit -m "نشر النسخة الجديدة: الكويت بعدسة حسين (Director's Cut)"`, { cwd: tmp }); run('git push origin gh-pages', { cwd: tmp }); }
catch { console.log('nothing to publish'); }
