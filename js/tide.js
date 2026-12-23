// The water. One tall drawing, made once per window size, that slides up the
// page as the sitting fills. Drawn like a chart: drying ground in green,
// shallows in blue, soundings scattered through it.
const chart = document.getElementById('chart');
const depths = document.getElementById('depths'); // soundings, faded back while there's text to read
const sea = document.getElementById('sea');
const tint = document.getElementById('tint').firstElementChild;
let level = 0, W = 0, H = 0;

function noise(seed) {
  const p = [1, 2.3, 3.7, 6.1].map((f, i) => [f, (seed * (i + 3) * 1.7) % 6.283, 1 / (i + 1.2)]);
  return x => p.reduce((a, [f, o, g]) => a + Math.sin(x * f * 6.283 + o) * g, 0) / 2;
}

export function draw() {
  W = innerWidth; H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2), h = Math.round(H * 1.5);
  const size = el => { el.width = W * dpr; el.height = h * dpr; el.style.width = W + 'px'; el.style.height = h + 'px'; const x = el.getContext('2d'); x.scale(dpr, dpr); return x; };
  let c = size(chart);
  const wide = Math.max(W, 700);
  const line = (seed, y, amp) => { const f = noise(seed); return x => y + f(x / wide) * amp; };
  const fill = (f, col) => { c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= W; x += 6) c.lineTo(x, f(x)); c.lineTo(W, h); c.fillStyle = col; c.fill(); };
  const stroke = (f, col, w, dash = []) => { c.beginPath(); for (let x = 0; x <= W; x += 6) x ? c.lineTo(x, f(x)) : c.moveTo(x, f(x)); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash); c.stroke(); };
  const shore = line(1, 70, 20), edge = line(2, 118, 26), d1 = line(3, 118 + H * .24, 46), d2 = line(4, 118 + H * .55, 60);
  fill(shore, '#bccd97'); fill(edge, '#b9e2ee'); fill(d1, '#a9d9e9'); fill(d2, '#99cfe3');
  stroke(shore, '#6d7d4b', 1, [2, 4]); stroke(edge, '#1f3a48', 1.4); stroke(d1, '#2f6c86', .8); stroke(d2, '#2f6c86', .8);
  for (let i = 1; i < 4; i++) stroke(line(3 + i * .13, 118 + H * .24 - i * 22, 40), '#2f6c8633', .7);
  // the same water again, laid over the page like a wash of ink
  c = size(tint); fill(edge, '#c8e7f0');
  // soundings: whole fathoms with the feet set small beside them
  let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  c = size(depths); c.fillStyle = '#24566c'; c.textBaseline = 'alphabetic';
  for (let y = 160; y < h; y += 62) for (let x = 20; x < W; x += 104) {
    const px = x + rnd() * 70, py = y + rnd() * 40, depth = Math.max(0, (py - edge(px)) / H * 14);
    if (py < edge(px) + 18) continue;
    const a = String(Math.floor(depth)), b = String(Math.floor(rnd() * 6));
    c.globalAlpha = .62;
    c.font = 'italic 15px "Old Standard TT", serif'; c.fillText(a, px, py);
    const w = c.measureText(a).width; c.font = 'italic 10px "Old Standard TT", serif'; c.fillText(b, px + w + 1, py + 4);
  }
  c.globalAlpha = 1;
  place();
}
function place() {
  // At nothing, a rim of water at the foot of the page. At full, it closes over the top.
  const y = H * .94 - level * (H * .94 + 150);
  sea.style.transform = `translateY(${y}px)`;
  tint.style.transform = `translateY(${y}px)`;
}
export function setTide(v) { level = Math.max(0, Math.min(1, v)); place(); }
let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (innerWidth !== W || Math.abs(innerHeight - H) > 120) draw(); }, 150); });
