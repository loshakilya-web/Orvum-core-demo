// T-07: zero changes to the public first screen (planet), Brand Performance and anything they share, against the baseline
// commit on `main` (the demo exactly as deployed). Every change must lie inside mockups/; nothing outside may import it.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const base = process.argv[2] || 'main';
const changed = git('diff', '--name-only', `${base}...HEAD`).split('\n').filter(Boolean)
  .concat(git('diff', '--name-only').split('\n').filter(Boolean), git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean));
const outside = [...new Set(changed)].filter((f) => !f.startsWith('mockups/'));
const READ_ONLY = ['public/index.html', 'public/assets/', 'src/modules.js', 'public/canon/vendor/', 'public/canon/orbit/', 'public/patches/',
  'public/canon/index.html', 'public/canon/index.1.js', 'public/canon/index.2.js', 'public/canon/demo.js', 'public/canon/pwa.js', 'public/canon/sw.js',
  'public/canon/manifest.webmanifest', 'public/canon/m/', 'prod-output/', 'build-prod.mjs', 'vercel.json', 'variant.json'];
const touched = outside.filter((f) => READ_ONLY.some((r) => f === r || f.startsWith(r)));
// And nothing in mockups/ may reference the demo's files.
const refs = git('ls-files', 'mockups').split('\n').filter((f) => /\.(js|mjs|html|css)$/.test(f) && !f.includes('/tests/'))
  .filter((f) => /\/canon\/|prod-output|public\/assets|globe\.js|three\.min\.js|platform\.css|platform\.js/.test(readFileSync(f, 'utf8')));
console.log(`base ${base}: changed files ${[...new Set(changed)].length}, outside mockups/ ${outside.length}, READ-ONLY touched ${touched.length}, mockups referencing the demo ${refs.length}`);
if (outside.length || touched.length || refs.length) { console.error({ outside, touched, refs }); process.exit(1); }
console.log('T-07 PASS');
