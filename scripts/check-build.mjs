// Post-build guard: the exported HTML must carry the content and never a phone number.
import { readFileSync, existsSync } from 'node:fs';

const fail = (m) => { console.error('check-build: ' + m); process.exit(1); };
const pages = { 'out/index.html': ['Kushagra Shukla', 'Aether', 'Synapse', 'Amari'], 'out/resume/index.html': ['Kushagra Shukla', 'SmoothedTVPrior'] };
for (const [file, needles] of Object.entries(pages)) {
  if (!existsSync(file)) fail(`${file} missing`);
  const html = readFileSync(file, 'utf8');
  for (const n of needles) if (!html.includes(n)) fail(`${file} lacks "${n}"`);
  if (/8290501512/.test(html)) fail(`${file} contains a phone number`);
}
console.log('check-build: ok');
