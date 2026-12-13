// Screenshot the static export: node scripts/shoot.mjs <outDir> [scale]
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve('out');
const outDir = process.argv[2] || '.shots';
const scale = Number(process.argv[3] || 1);
const ids = (process.argv[4] || 'hero,open-source,experience,synapse,aether,amari,achievements,contact').split(',');
fs.mkdirSync(outDir, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(root, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  else if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
}).listen(8770);

const stills = process.env.STILLS === '1';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [];
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && errors.push(`${tag}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${tag}: ${e.message}`));
  await page.goto('http://localhost:8770/', { waitUntil: 'networkidle' });
  await page.waitForSelector('.stage.ready', { timeout: 60000 });
  await page.mouse.move(stills ? w * 0.5 : w * 0.7, h * 0.5);
  for (const id of ids) {
    await page.evaluate((id) => window.scrollTo(0, document.getElementById(id).getBoundingClientRect().top + window.scrollY), id);
    await page.waitForTimeout(3500);
    if (stills) {
      if (id === 'achievements') continue;
      await page.addStyleTag({ content: 'header,main,.skip{visibility:hidden!important}' });
      await page.screenshot({ path: `public/stills/${id}-${tag === 'desktop' ? 'd' : 'p'}.jpg`, type: 'jpeg', quality: 78 });
      await page.addStyleTag({ content: 'header,main,.skip{visibility:visible!important}' });
    } else await page.screenshot({ path: `${outDir}/${tag}-${id}.png` });
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) errors.push(`${tag}: horizontal overflow ${overflow}px`);
  await ctx.close();
}
await b.close();
srv.close();
console.log(errors.length ? errors.join('\n') : 'no console errors, no overflow');
