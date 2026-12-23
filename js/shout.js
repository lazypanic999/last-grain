// Büyük dövüş yazıları: TUR, DÖVÜŞ!, SON DARBE, K.O. Harfler piksel piksel boyanır (metal bantları, parlak kenar, çatlak, kan),
// arkalarında yırtık bir fırça darbesi durur. Kelime bir kez boyanıp saklanır; karede yalnız resim ve birkaç damla basılır.
// say(kelime, tür, kare, y, alt satır): hiDraw içinde çağrılır, koordinatlar gerçek ekran pikselidir.
import { type, typeW, capH } from './lettering.js';
const OUT = '#0a0608';
const KIND = {
  round: { ramp: ['#fff6cc', '#ffe08a', '#e8b24a', '#b87a28', '#7a4a18'], u: 2, blood: 0 },
  fight: { ramp: ['#ffffff', '#ffe9a0', '#ffc23c', '#e08a1c', '#94480e'], u: 3, blood: .3 },
  last: { ramp: ['#ffffff', '#ffe9a0', '#e8b24a', '#b87a28', '#7a4a18'], u: 2, blood: .45 },
  ko: { ramp: ['#ff9a78', '#f04a34', '#d22a24', '#a3141c', '#6e0c14'], u: 3, blood: 0, cut: 14, drip: 1 },
};
const BLOOD = ['#ff5a3a', '#d22a24', '#a3141c', '#6e0c14'];
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255, 255]; };

export function makeShout(ctx, W) {
  const words = new Map(), M = 6;
  function word(s, kind) {
    const key = kind + s; if (words.has(key)) return words.get(key); if (words.size > 24) words.clear();
    const K = KIND[kind], H0 = capH('title'), w = Math.ceil(typeW(s, 'title')) + M * 2, h = H0 + 34, top = 16, [m, mg] = cv(w, h);
    type(mg, s, M, top, 'title', '#ffffff'); const A = mg.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && A[(y * w + x) * 4 + 3] > 127;
    const [c, g] = cv(w, h), im = g.createImageData(w, h), D = im.data, put = (x, y, k) => { const v = rgb(k), i = (y * w + x) * 4; D[i] = v[0]; D[i + 1] = v[1]; D[i + 2] = v[2]; D[i + 3] = 255; };
    const crack = new Set(); for (let n = 0; n < Math.max(2, w / 34); n++) { let x = M + hash(n, w) * (w - M * 2) | 0, y = top + (n & 1 ? H0 - 1 : 0), d = n & 1 ? -1 : 1; for (let i = 0; i < H0 * .55; i++) { crack.add(y * w + x); y += d; const r = hash(i + n * 31, 7); x += r < .3 ? -1 : r > .7 ? 1 : 0; } }
    const feet = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!on(x, y)) { let near = false; for (let j = -2; j <= 2 && !near; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4 && on(x + i, y + j)) { near = true; break; } if (near) put(x, y, OUT); continue; }
      const q = Math.max(0, Math.min(.999, (y - top) / H0)) * K.ramp.length, b = Math.min(K.ramp.length - 1, (q | 0) + (q % 1 > .72 && (x + y & 1) ? 1 : 0));
      let k = K.ramp[b]; const wet = K.blood && y > top + H0 * (1 - K.blood) + Math.sin(x * .32) * 3 + hash(x >> 1, 3) * 7;
      if (wet) k = BLOOD[Math.min(3, 1 + ((x + y) % 7 === 0 ? 0 : (y - top) / H0 > .85 ? 2 : 1))];
      if (!on(x, y - 1)) k = wet ? BLOOD[0] : b < 2 ? '#ffffff' : K.ramp[Math.max(0, b - 2)]; else if (!on(x + 1, y) || !on(x, y + 1)) k = wet ? BLOOD[3] : K.ramp[Math.min(K.ramp.length - 1, b + 1)];
      if (crack.has(y * w + x)) k = '#2a0a0c'; put(x, y, k);
      if (!on(x, y + 1) && y > top + H0 - 4 && hash(x, 91) < .16) feet.push([x, y + 1, 5 + hash(x, 17) * 26 | 0, hash(x, 5) * 30 | 0]);
    }
    g.putImageData(im, 0, 0); const W0 = { c, w, h, top, H0, feet, K };
    if (K.cut) { // eğik kesik: üst ve alt yarı ayrı resim
      const line = x => top + H0 * .74 - x / w * H0 * .5; W0.line = line;
      for (const part of ['up', 'lo']) { const [q, z] = cv(w, h); z.drawImage(c, 0, 0); for (let x = 0; x < w; x++) { const y = Math.round(line(x)); if (part === 'up') z.clearRect(x, y, 1, h); else z.clearRect(x, 0, 1, y); } W0[part] = q; }
    }
    words.set(key, W0); return W0;
  }
  // yırtık fırça darbesi: her satırın ucu ayrı uzunlukta, kenarda dama taramalı
  const strokes = new Map();
  function stroke(w, h, edge) {
    const key = w + ',' + h + edge; if (strokes.has(key)) return strokes.get(key); if (strokes.size > 16) strokes.clear();
    const [c, g] = cv(w, h);
    for (let y = 0; y < h; y++) {
      const mid = Math.abs(y / h - .5) * 2, a = mid ** 3 * 34 + hash(y, 1) * 22 + hash(y >> 2, 4) * 26 | 0, b = mid ** 3 * 34 + hash(y, 2) * 22 + hash(y >> 2, 8) * 26 | 0;
      g.fillStyle = y === 2 || y === h - 3 ? edge : y & 7 ? '#120a0e' : '#1c1014'; g.fillRect(a, y, w - a - b, 1);
      for (let i = 0; i < 16; i++) { if (hash(i, y) < i / 16) continue; g.fillRect(a - i, y, 1, 1); g.fillRect(w - b + i, y, 1, 1); }
      if (hash(y, 33) < .12) g.clearRect(a + hash(y, 9) * 60, y, 10 + hash(y, 12) * 40, 1);
    }
    strokes.set(key, c); return c;
  }
  // boyama 30-80 ms sürer: yüklemede ve dil değişince yapılır (main.js shoutWarm)
  const size = (Q, W0, K, sub) => { let u = K.u; while (u > 1 && Q.w * u > W0) u--; return [u, Math.ceil(Q.w * u / 2) + 70, Math.ceil(Q.H0 * u / 2) + (sub ? 22 : 12)]; };
  function warm(s, kind, sub, edge = '#7a1a16') { const Q = word(s, kind), [, w, h] = size(Q, W - 40, KIND[kind], sub); stroke(w, h, edge); }
  function say(s, kind, t, y, sub, edge = '#7a1a16') {
    const K = KIND[kind], Q = word(s, kind), [u, sw, sh] = size(Q, W - 40, K, sub);
    const pop = kind === 'round' || kind === 'last' ? 0 : Math.max(0, 5 - t), uu = u + pop, w = Q.w * uu, x = Math.round((W - w) / 2), cy = y - Math.round(Q.H0 * (uu - u) / 2), jolt = kind !== 'round' && t >= 5 && t < 14 ? ((t & 1) * 2 - 1) * Math.ceil((14 - t) / 3) : 0;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    const S = stroke(sw, sh, edge), open = Math.min(1, t / 9), vis = Math.round(sw * (1 - (1 - open) ** 3));
    if (vis > 0) ctx.drawImage(S, 0, 0, vis, sh, W / 2 - sw, y - 12, vis * 2, sh * 2);
    const put = (c, dx, dy) => ctx.drawImage(c, x + dx * uu + jolt, cy - Q.top * uu + dy * uu, w, Q.h * uu);
    if (kind === 'round') { const n = Math.min(1, Math.max(0, t - 3) / 10), cw = Math.ceil(Q.w * n); if (cw) ctx.drawImage(Q.c, 0, 0, cw, Q.h, x, cy - Q.top * u, cw * u, Q.h * u); }
    else if (K.cut && t > K.cut) {
      const e = Math.min(1, (t - K.cut) / 5), d = Math.round(e * 3); put(Q.lo, d, Math.min(1, d)); put(Q.up, -d, 0);
      const f = t - K.cut; if (f < 9) for (let i = -8; i < Q.w + 8; i++) { const p = (i + 8) / (Q.w + 16); if (p > f / 4 || p < (f - 5) / 4) continue; const yy = cy + (Math.round(Q.line(i)) - Q.top) * u; ctx.fillStyle = '#ff6a4a'; ctx.fillRect(x + i * u, yy - u, u, u * 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + i * u, yy, u, u); }
    } else put(Q.c, 0, 0);
    if (K.drip || K.blood) { const t0 = (K.cut || 8) + 2, off = K.cut ? 3 : 0;
      for (const [fx, fy, len, wait] of Q.feet) { const n = Math.min(len, Math.max(0, t - t0 - wait) >> 1); if (n <= 0) continue; const X = x + (fx + off) * u, Y = cy + (fy - Q.top + (off ? 1 : 0)) * u;
        ctx.fillStyle = OUT; ctx.fillRect(X - u, Y, u * 3, n * u + u); ctx.fillStyle = BLOOD[2]; ctx.fillRect(X, Y - u, u, n * u + u); ctx.fillStyle = BLOOD[1]; ctx.fillRect(X, Y + (n - 1) * u, u, u); if (n > 6) { ctx.fillStyle = BLOOD[0]; ctx.fillRect(X, Y + (n - 2) * u, u, u); } } }
    if (sub && t > 10) type(ctx, sub, W / 2, y + Q.H0 * u + 13, 'ui', '#f0cc78', { align: 'c', shadow: OUT, n: (t - 10) * 1.5 | 0 });
    ctx.restore();
  }
  return { say, warm };
}
