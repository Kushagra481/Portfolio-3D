// Still-frame point cloud sketcher for the direction stills (2D canvas, not the real renderer).
// Points converge on a target shape; residual = distance from target drives the "error" colour.
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { const u = Math.max(r(), 1e-9), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

function sampleText(text, font, w, h, n, r) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.font = font; g.textBaseline = 'middle';
  const lines = text.split('\n'); const lh = h / lines.length;
  lines.forEach((l, i) => g.fillText(l, 0, lh * (i + 0.5)));
  const d = g.getImageData(0, 0, w, h).data; const pts = [];
  while (pts.length < n) { const x = Math.floor(r() * w), y = Math.floor(r() * h); if (d[(y * w + x) * 4 + 3] > 128) pts.push([x / w, y / h]); }
  return pts;
}

function samplePhantom(n, r) {
  // Shepp-Logan style ellipses: [cx, cy, a, b, angle, intensity]
  const E = [[0, 0, .69, .92, 0, 1], [0, -.0184, .6624, .874, 0, -.8], [.22, 0, .11, .31, -18, -.2], [-.22, 0, .16, .41, 18, -.2],
    [0, .35, .21, .25, 0, .1], [0, .1, .046, .046, 0, .1], [0, -.1, .046, .046, 0, .1], [-.08, -.605, .046, .023, 0, .1], [.06, -.605, .023, .046, 0, .1]];
  const val = (x, y) => E.reduce((s, [cx, cy, a, b, t, v]) => { const k = t * Math.PI / 180, dx = x - cx, dy = y - cy;
    const u = dx * Math.cos(k) + dy * Math.sin(k), w = -dx * Math.sin(k) + dy * Math.cos(k); return s + ((u * u) / (a * a) + (w * w) / (b * b) <= 1 ? v : 0); }, 0);
  const pts = [];
  while (pts.length < n) { const x = r() * 2 - 1, y = r() * 2 - 1, v = val(x, -y); if (v > 0.05 && r() < v * 0.9 + 0.1) pts.push([(x + 1) / 2, (y + 1) / 2, v]); }
  return pts;
}

// draw(ctx, pts, opts): opts.box [x,y,w,h], noise (0..1), depthColor(z01)->css, errColor(e01)->css|null, size, tilt
function drawCloud(ctx, pts, o) {
  const r = rng(o.seed || 7); const [bx, by, bw, bh] = o.box; const items = [];
  for (const p of pts) {
    const z = (o.depth ? o.depth(p) : r()) ; // 0 near .. 1 far
    const n = o.noise * (0.35 + 0.65 * Math.abs(gauss(r)));
    const dx = gauss(r) * n * 0.18, dy = gauss(r) * n * 0.18;
    const px = p[0] + dx, py = p[1] + dy;
    // light perspective: far points shrink toward centre
    const s = 1 - 0.08 * z; const X = bx + bw * (0.5 + (px - 0.5) * s), Y = by + bh * (0.5 + (py - 0.5) * s) + (o.tilt || 0) * (z - 0.5) * bh;
    const err = Math.min(1, Math.hypot(dx, dy) / 0.06);
    items.push({ X, Y, z, err });
  }
  items.sort((a, b) => b.z - a.z);
  for (const it of items) {
    const ec = o.errColor && it.err > (o.errThresh ?? 0.35) ? o.errColor(it.err) : null;
    ctx.fillStyle = ec || o.depthColor(it.z);
    const sz = (o.size || 1.6) * (1.25 - 0.5 * it.z);
    ctx.fillRect(it.X - sz / 2, it.Y - sz / 2, sz, sz);
  }
}

function lerpHex(stops, t) {
  t = Math.max(0, Math.min(1, t)); const k = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(k)), f = k - i;
  const a = stops[i], b = stops[i + 1]; const h = (s, j) => parseInt(s.slice(1 + 2 * j, 3 + 2 * j), 16);
  return `rgb(${[0, 1, 2].map(j => Math.round(h(a, j) + (h(b, j) - h(a, j)) * f)).join(',')})`;
}
