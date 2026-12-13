// fps per stop + keyboard walk + link inventory against the running server (scripts/serve.mjs on 8780).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
  const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto('http://localhost:8780/', { waitUntil: 'networkidle' });
  await page.waitForSelector('.stage.ready', { timeout: 60000 });
  const res = [];
  for (const id of ['hero', 'open-source', 'experience', 'synapse', 'aether', 'amari']) {
    await page.evaluate((id) => window.scrollTo(0, document.getElementById(id).getBoundingClientRect().top + window.scrollY), id);
    await page.waitForTimeout(2500);
    const fps = await page.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));
    res.push(`${id} ${fps.toFixed(1)}`);
  }
  console.log(`${tag} fps (software GL): ${res.join(' | ')}`);
  if (tag === 'desktop') {
    await page.evaluate(() => window.scrollTo(0, 0));
    const links = await page.locator('a[href], input').count();
    const seen = new Set(); let noRing = 0;
    for (let i = 0; i < links + 3; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return null; const cs = getComputedStyle(el); return { key: (el.getAttribute('href') || el.id || el.tagName) + '|' + el.textContent.trim().slice(0, 30), ring: cs.outlineStyle !== 'none' && cs.outlineWidth !== '0px' }; });
      if (info) { seen.add(info.key); if (!info.ring) noRing++; }
    }
    console.log(`keyboard: ${seen.size} distinct focus stops for ${links} focusable elements, ${noRing} without a visible ring`);
    const hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => a.href))]);
    console.log('LINKS ' + JSON.stringify(hrefs));
  }
  await page.close();
}
await b.close();
