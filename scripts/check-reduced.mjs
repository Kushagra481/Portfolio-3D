// Reduced motion: no canvas, still frames as section backgrounds. node scripts/check-reduced.mjs
import { createRequire } from 'node:module';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve('out');
const srv = http.createServer((req, res) => { let f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); else if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html'; fs.readFile(f, (e, d) => { res.writeHead(e ? 404 : 200); res.end(d); }); }).listen(8771);
const b = await chromium.launch();
const out = [];
for (const [w, h, tag] of [[1440, 900, 'd'], [390, 844, 'p']]) {
  const page = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const bad = []; page.on('response', (r) => r.status() >= 400 && bad.push(r.url()));
  await page.goto('http://localhost:8771/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.getElementById('aether').scrollIntoView());
  await page.waitForTimeout(800);
  await page.screenshot({ path: `.shots/reduced-${tag}.png` });
  const canvases = await page.locator('canvas').count();
  const still = await page.evaluate(() => document.documentElement.classList.contains('still-mode'));
  out.push(`${tag}: canvas=${canvases} stillMode=${still} 4xx=${bad.length}`);
  await page.close();
}
await b.close(); srv.close(); console.log(out.join('\n'));
