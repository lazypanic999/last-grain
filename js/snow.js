// Kar ve tipi: üç derinlikte taneler, esinti, dövüşçülerin savurduğu ve yere konup eriyen taneler. pixelfx karı her parlak
// tane için ekranı piksel piksel yeniden hesaplıyordu; burada taneler düz kare ve hazır küçük resim olarak basılır.
// makeSnow({...}) → { set(tür), step(), back(g, cam), front(g, cam), on }. Tür: 'snow', 'blizzard' ya da null.
const MAPS = [
  ['..o..', '.+o+.', 'ooOoo', '.+o+.', '..o..'],
  ['o...o', '.o.o.', '..O..', '.o.o.', 'o...o'],
  ['...o...', '.+.o.+.', '..+o+..', 'oooOooo', '..+o+..', '.+.o.+.', '...o...'],
  ['.oo', 'oOo', 'oo.'], ['.oO.', 'oOOo', '+oo.'],
];
const TONE = { O: '#ffffff', o: '#f2f7ff', '+': '#7f9ace' };
const mod = (a, n) => ((a % n) + n) % n;

export function makeSnow({ W, H, GROUND, fighters, rnd }) {
  const art = MAPS.map(m => { const c = document.createElement('canvas'); c.width = m[0].length; c.height = m.length; const g = c.getContext('2d'); m.forEach((r, y) => [...r].forEach((k, x) => { if (TONE[k]) { g.fillStyle = TONE[k]; g.fillRect(x, y, 1, 1); } })); return c; });
  const X = W + 40, far = [], mid = [], near = [], lying = []; let kind = null, t = 0, wind = 0, sheets = null;
  // tipi perdesi: dama taramalı, uçları dağılan savruntu şeritleri
  function sheet(seed, h) {
    const c = document.createElement('canvas'); c.width = W * 2; c.height = h; const g = c.getContext('2d'); let r = seed; const rand = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 26; n++) { const x0 = rand() * W * 2 | 0, y0 = rand() * h | 0, len = 60 + rand() * 180 | 0, th = 2 + rand() * 5 | 0;
      for (let y = 0; y < th; y++) for (let x = 0; x < len; x++) { const e = Math.min(x / 30, (len - x) / 60, 1) * (1 - Math.abs(y / th - .4)); const yy = y0 + y + Math.round(Math.sin(x / 38 + n) * 2);
        if (((x + yy) & 1) === 0 && (((x >> 1) * 7 + yy * 13 + n) % 10) / 10 < e) { g.fillStyle = y < 1 ? '#eaf2ff' : '#b4c8ec'; g.fillRect((x0 + x) % (W * 2), yy, 1, 1); } } }
    return c;
  }
  const seed = (A, n, f) => { A.length = 0; for (let i = 0; i < n; i++) A.push(f(i)); };
  function set(k) {
    if (k === kind) return; kind = k; lying.length = 0; if (!k) { far.length = mid.length = near.length = 0; return; }
    const B = k === 'blizzard'; if (B) sheets ||= [sheet(7, 90), sheet(23, 90)];
    seed(far, B ? 150 : 190, () => ({ x: rnd(0, X), y: rnd(0, GROUND), v: rnd(.25, .5), p: rnd(0, 6.28) }));
    seed(mid, B ? 110 : 150, () => ({ x: rnd(0, X), y: rnd(0, H), v: rnd(.45, .8), p: rnd(0, 6.28), s: Math.random() < .6 ? 2 : 1, vx: 0, vy: 0, f: rnd(-10, 22) }));
    seed(near, B ? 20 : 30, i => ({ x: rnd(0, X), y: rnd(0, H), v: rnd(.7, 1.15), p: rnd(0, 6.28), a: B ? 3 + (i & 1) : i % 5, vx: 0, vy: 0 }));
  }
  function step(cam) {
    if (!kind) return; t++; const B = kind === 'blizzard';
    wind = B ? 4.2 + 1.8 * Math.sin(t / 97) + 1.1 * Math.sin(t / 31) : .28 + .3 * Math.sin(t / 190) + .16 * Math.sin(t / 61);
    for (const f of far) { f.x += wind * .45; f.y += f.v * (B ? 1.6 : 1); if (f.y > GROUND - 30) { f.y = -2; f.x = rnd(0, X); } }
    const E = fighters();
    for (const [A, px] of [[mid, 1], [near, 1.25]]) for (const f of A) {
      const sx = mod(f.x - cam * px, X) - 20;
      for (const F of E) { const dx = sx - (F.x - cam), dy = f.y - (GROUND - 30); if (Math.abs(F.vx) > .8 && Math.abs(dx) < 26 && Math.abs(dy) < 34) { f.vx += F.vx * .16; f.vy -= .1 + Math.abs(F.vx) * .04; } }   // hızlı hareket taneleri savurur
      f.vx *= .93; f.vy *= .93; f.x += (wind + f.vx) * (px > 1 ? 1.35 : 1) + Math.sin(t / 34 + f.p) * (B ? .1 : .22); f.y += f.v * (B ? 1.9 : 1) + f.vy;
      const end = px > 1 ? H + 4 : GROUND + f.f;
      if (f.y > end) { if (px === 1 && lying.length < 70) lying.push({ x: mod(f.x - cam, X) - 20 + cam, y: end, l: 70 }); f.y = -6 - rnd(0, 20); f.x = rnd(0, X); f.vx = f.vy = 0; }
    }
    for (let i = lying.length - 1; i >= 0; i--) if (--lying[i].l <= 0) lying.splice(i, 1);
  }
  function back(g, cam) {                            // dövüşçülerin arkasında: uzak zerreler ve yere konanlar
    if (!kind) return; const L = kind === 'blizzard' ? 5 : 1;
    g.fillStyle = '#b4c8ee'; for (const f of far) g.fillRect(mod(f.x - cam * .4, X) - 20 | 0, f.y | 0, L, 1);
    g.fillStyle = '#ffffff'; for (const q of lying) g.fillRect(q.x - cam | 0, q.y | 0, q.l > 30 ? 2 : 1, 1);
  }
  function front(g, cam) {
    if (!kind) return; const B = kind === 'blizzard';
    if (B) sheets.forEach((s, i) => { for (const y of [26, 128]) { const o = mod(t * (i ? 7 : 4.6) + y * 3 - cam, W * 2) | 0, yy = y + i * 30 + Math.sin(t / 50 + i) * 6 | 0; g.drawImage(s, o - W * 2, yy); if (o > 0 && o < W) g.drawImage(s, o, yy); } });
    if (!B) { g.fillStyle = '#6f88bb'; for (const f of mid) if (f.s > 1) { const x = mod(f.x - cam, X) - 20 | 0, y = f.y | 0; g.fillRect(x + 1, y + 1, 2, 2); } }   // alt kenar gölgesi: beyaz zeminde de seçilsin
    g.fillStyle = B ? '#e6efff' : '#ffffff'; for (const f of mid) { const x = mod(f.x - cam, X) - 20 | 0, y = f.y | 0; if (B) { g.fillRect(x, y, 5 + f.s * 2, 1); if (f.s > 1) g.fillRect(x + 4, y + 1, 5, 1); } else g.fillRect(x, y, f.s, f.s); }
    for (const f of near) { const a = art[!B && f.a < 2 ? (f.a + (t / 26 + f.p | 0)) & 1 : f.a], x = mod(f.x - cam * 1.25, X) - 20 | 0; if (B) { g.fillStyle = '#c4d6f6'; g.fillRect(x - 8, f.y + 1 | 0, 8, 1); } g.drawImage(a, x, f.y | 0); }
  }
  return { set, step, back, front, get on() { return !!kind; }, get kind() { return kind; } };
}
