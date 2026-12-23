// Sahne tuvali: haritaların tamamı buradaki malzeme desenleri ve el dizimi piksel haritalarıyla kurulur.
// Kural: yarım piksel, yumuşak geçiş, saydam bulaşma yok. Her renk altı yedi basamaklı bir rampadan seçilir.
const U = new Map();
export function u32(c) {
  if (typeof c === 'number') return c;
  let v = U.get(c); if (v === undefined) { const n = parseInt(c.slice(1, 7), 16); v = (0xff000000 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16 & 255) >>> 0; U.set(c, v); }
  return v;
}
const rgb = c => { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export function hash(x, y = 0, s = 0) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 974634777); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export function noise(x, y = 0, s = 0) {
  const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(X, Y, s), b = hash(X + 1, Y, s), c = hash(X, Y + 1, s), d = hash(X + 1, Y + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, y, s, o = 4) => { let v = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { v += noise(x, y, s + i) * a; t += a; a *= .5; x *= 2.03; y *= 2.03; } return v / t; };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + .5) / 16;

// Yedi basamak: 0 en koyu, 3 taban, 6 en parlak. Koyular soğuk mora, açıklar sıcak ışığa kayar.
export function rampOf(base, { dark = '#1a1030', light = '#fff0c8', haze = null, k = 0 } = {}) {
  let r = [mix(base, dark, .78), mix(base, dark, .55), mix(base, dark, .28), base, mix(base, light, .24), mix(base, light, .48), mix(base, light, .76)];
  if (haze) r = r.map(c => mix(c, haze, k));
  return r.map(u32);
}

// ---------- malzemeler: (x, y) → basamak farkı ----------
export const MAT = {
  ashlar: (bw = 14, bh = 7, wear = .035) => (x, y) => {
    const r = Math.floor(y / bh), o = (r & 1) * (bw >> 1) + Math.floor(hash(r, 7) * 3), c = Math.floor((x + o) / bw), lx = (x + o) - c * bw, ly = y - r * bh;
    if (ly === bh - 1 || lx === bw - 1) return -2;
    const h = hash(c, r, 3); let t = h < .2 ? -1 : h > .86 ? 1 : 0;
    if (ly === 0) t += 1; else if (ly === bh - 2) t -= hash(x >> 1, y, 5) < .4 ? 1 : 0;
    if (hash(x >> 1, y, 9) < wear) t -= 1;
    return t;
  },
  brick: (bw = 8, bh = 4) => (x, y) => {
    const r = Math.floor(y / bh), c = Math.floor((x + (r & 1) * (bw >> 1)) / bw), lx = (x + (r & 1) * (bw >> 1)) - c * bw, ly = y - r * bh;
    if (ly === bh - 1 || lx === bw - 1) return -2;
    const h = hash(c, r, 11); return (h < .22 ? -1 : h > .9 ? 1 : 0) + (ly === 0 ? 1 : 0);
  },
  planksV: (pw = 6) => (x, y) => {
    const c = Math.floor(x / pw), lx = x - c * pw; if (lx === pw - 1) return -2;
    const g = noise(lx * .9 + c * 9, y * .11, 4); return (hash(c, 0, 2) < .3 ? -1 : 0) + (lx === 0 ? 1 : 0) + (g > .72 ? -1 : 0);
  },
  planksH: (ph = 6, len = 60) => (x, y) => {
    const r = Math.floor(y / ph), ly = y - r * ph, X = x + Math.floor(hash(r, 5) * len), c = Math.floor(X / len), lx = X - c * len;
    if (ly === ph - 1 || lx === 0) return -2; if ((lx === 2 || lx === len - 2) && ly === (ph >> 1)) return -3;
    return (hash(c, r, 2) < .3 ? -1 : 0) + (ly === 0 ? 1 : 0) + (noise(x * .1, ly * .9 + r * 9, 4) > .72 ? -1 : 0);
  },
  shingle: (sw = 6, sh = 4) => (x, y) => {
    const r = Math.floor(y / sh), X = x + (r & 1) * (sw >> 1), c = Math.floor(X / sw), lx = X - c * sw, ly = y - r * sh;
    if (ly === sh - 1) return lx === 0 || lx === sw - 1 ? -3 : -2; if (lx === sw - 1) return -2;
    return (hash(c, r, 6) < .25 ? -1 : 0) + (ly === 0 ? -1 : lx === 0 || ly === sh - 2 ? 1 : 0);
  },
  barrel: (tw = 5, sh = 6) => (x, y) => { // oluklu kiremit (alaturka, Japon)
    const lx = ((x % tw) + tw) % tw, ly = ((y % sh) + sh) % sh; if (ly === sh - 1) return -2;
    return lx === 0 ? -2 : lx === 1 ? 1 : lx === tw - 1 ? -1 : 0;
  },
  plate: (pw = 24, ph = 14) => (x, y) => { // perçinli metal levha
    const c = Math.floor(x / pw), r = Math.floor(y / ph), lx = x - c * pw, ly = y - r * ph;
    if (lx === pw - 1 || ly === ph - 1) return -2; if (lx === 0 || ly === 0) return 1;
    if ((lx === 2 || lx === pw - 4) && (ly === 2 || ly === ph - 4)) return 2;
    return (hash(c, r, 8) < .25 ? -1 : 0) + (hash(x >> 2, y, 3) < .03 ? -1 : 0);
  },
  plaster: () => (x, y) => { const n = noise(x * .09, y * .12, 21); return hash(x >> 1, y, 4) < .02 ? -1 : n > .78 ? -1 : 0; },
  rough: (s = .14) => (x, y) => { const n = noise(x * s, y * s * 1.6, 31) + noise(x * s * 3, y * s * 3, 32) * .4; return n > 1.02 ? 1 : n < .42 ? -1 : 0; },
};

export class Surf {
  constructor(w, h = 270) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  px(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = u32(c); }
  at(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  box(x, y, w, h, c) { x = Math.round(x); y = Math.round(y); c = u32(c); for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.d[j * this.w + i] = c; }
  clear(x, y, w, h) { this.box(x, y, w, h, 0); }
  // malzeme dolgusu: shade(x,y) ek basamak, mask(x,y) dışarıda bırakır
  mat(x, y, w, h, m, r, shade = 0, mask = null) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      if (mask && !mask(i, j)) continue;
      const t = 3 + m(x + i, y + j) + (typeof shade === 'function' ? shade(i, j) : shade); this.px(x + i, y + j, r[t < 0 ? 0 : t > 6 ? 6 : Math.round(t)]);
    }
  }
  line(x0, y0, x1, y1, c, th = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) this.box(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th, th, c);
  }
  // sarkan ip
  sag(x0, y0, x1, y1, s, c) { let px = x0, py = y0; for (let i = 1; i <= 24; i++) { const t = i / 24, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + s * 4 * t * (1 - t); this.line(px, py, x, y, c); px = x; py = y; } }
  // piksel haritası: rakam = 1. rampa, küçük harf a-g = 2. rampa, büyük harf A-G = 3. rampa, diğerleri pal
  stamp(map, x, y, r1, r2, r3, pal, flip) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < map.length; j++) { const L = map[j]; for (let i = 0; i < L.length; i++) {
      const ch = L[flip ? L.length - 1 - i : i]; if (ch === '.' || ch === ' ') continue; const k = ch.charCodeAt(0);
      const c = pal && pal[ch] !== undefined ? pal[ch] : k >= 48 && k <= 54 ? r1[k - 48] : k >= 97 && k <= 103 ? r2[k - 97] : k >= 65 && k <= 71 ? r3[k - 65] : null;
      if (c !== null) this.px(x + i, y + j, c);
    } }
  }
  // gökyüzü: düz bantlar, sadece bant sınırında 2 satırlık dama
  sky(cols, y0 = 0, y1 = 200, ease = 1) {
    const n = cols.length, C = cols.map(u32);
    for (let y = y0; y < y1; y++) { const t = Math.pow((y - y0) / (y1 - y0), ease) * n; for (let x = 0; x < this.w; x++) {
      const i = Math.floor(t), f = t - i, nx = f > .72 && bay(x, y) < (f - .72) / .28 ? 1 : 0; this.d[y * this.w + x] = C[Math.min(n - 1, i + nx)]; } }
  }
  stars(n, y1, cols, seed = 1) { for (let i = 0; i < n; i++) { const x = hash(i, 1, seed) * this.w | 0, y = hash(i, 2, seed) * hash(i, 5, seed) ** .3 * y1 | 0, c = cols[hash(i, 3, seed) * cols.length | 0]; this.px(x, y, c); if (hash(i, 4, seed) < .05) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) this.px(x + a, y + b, mix(c, '#203060', .55)); } }
  disc(cx, cy, r, f) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) { const c = f(x, y); if (c) this.px(cx + x, cy + y, c); } }
  // güneş/ay çevresi: dama halkaları
  halo(cx, cy, r0, r1, cols) { const n = cols.length; for (let y = -r1; y <= r1; y++) for (let x = -r1; x <= r1; x++) { const d = Math.hypot(x, y); if (d < r0 || d > r1) continue; const t = (d - r0) / (r1 - r0) * n, i = Math.min(n - 1, Math.floor(t)); if (bay(cx + x, cy + y) > (t - i) * .9 || i < n - 1) this.px(cx + x, cy + y, cols[bay(cx + x, cy + y) < t - i ? Math.min(n - 1, i + 1) : i]); } }
  moon(cx, cy, r, ra) { this.disc(cx, cy, r, (x, y) => { const n = fbm(x * .16 + 9, y * .16, 77, 3), l = (x + y) / (r * 1.5); return ra[Math.max(1, Math.min(6, Math.round(5.4 - (n > .56 ? 1.3 : 0) - (l > .45 ? 1.2 : 0) - (l > .8 ? 1 : 0))))]; }); }
  // kümülüs: gürültü alanı, sert dört ton, düz alt kenar
  clouds({ y = 60, h = 40, sx = .02, sy = .055, cut = .52, ramp, seed = 3, tones = [2, 3, 5, 6] }) {
    const F = (x, yy) => { const v = (yy - y) / h; return fbm(x * sx, yy * sy, seed, 4) - (v < 0 ? v * v * .32 : v * v * .75); };
    for (let yy = Math.max(0, Math.round(y - h)); yy < y + h; yy++) for (let x = 0; x < this.w; x++) {
      const f = F(x, yy); if (f < cut) continue; const l = f - F(x - 2, yy - 4), e = f - cut;
      this.px(x, yy, ramp[l > .035 ? tones[3] : l > .0 ? tones[2] : l > -.05 || e < .02 ? tones[1] : tones[0]]);
    }
  }
  // dağ: sırt çizgisi + ışık alan ve gölgede kalan yamaçlar
  ridge({ base, amp, sx = .012, seed = 1, ramp, snow = null, cap = .35, to = 212, rough = 1 }) {
    const H = x => { const n = fbm(x * sx, 0, seed, 5); return base - amp * (1 - Math.abs(2 * n - 1)) ** 1.3 - rough * hash(x >> 1, 0, seed) * 1.6; };
    const hs = []; for (let x = -2; x < this.w + 4; x++) hs.push(Math.round(H(x)));
    for (let x = 0; x < this.w; x++) { const top = hs[x + 2]; for (let y = top; y < to; y++) {
      const d = y - top, a = noise((x - d * .6) * .085, d * .012, seed + 5), b = noise((x - d * .6 + 3) * .085, d * .012, seed + 5), lit = b - a;
      let t = lit > .05 ? 4 : lit < -.06 ? 1 : lit < -.01 ? 2 : 3; if (d < 1) t += 1; if (y > base) t = Math.min(t, 3);
      const sn = snow && d < amp * cap * (.35 + noise(x * .16, 1, seed) * 1.1) * Math.max(0, (base - top) / amp);
      this.px(x, y, (sn ? snow : ramp)[Math.min(6, sn ? t + 1 : t)]);
    } }
  }
  water(y0, y1, r, { glint = null, gx = 0, gw = 40, seed = 1 } = {}) {
    for (let y = y0; y < y1; y++) { const k = (y - y0) / (y1 - y0), len = 3 + k * 9; for (let x = 0; x < this.w; x++) {
      const n = noise(x / len + hash(y, 0, seed) * 40, y * .9, seed); let t = n > .74 ? 4 : n < .3 ? 2 : 3; if (y === y0) t = 5; let c = r[t];
      if (glint && Math.abs(x - gx) < gw * (.35 + k * .8) * (.4 + hash(y, 3, seed)) && n > .5) c = glint[n > .68 ? 6 : 5];
      this.px(x, y, c); } }
  }
  // yaprak kümesi: el dizimi 8x6 yaprak deseni, üstten sol ışık
  leaves(blobs, r, seed = 1) {
    for (const [cx, cy, rx, ry, dk = 0] of blobs) for (let y = -ry - 3; y <= ry + 3; y++) for (let x = -rx - 3; x <= rx + 3; x++) {
      const X = cx + x | 0, Y = cy + y | 0, v = 1 - (x * x) / (rx * rx) - (y * y) / (ry * ry) + (noise(X * .33, Y * .4, seed) - .5) * .95; if (v <= 0) continue;
      const p = LEAF[((Y % 6) + 6) % 6][(((X + (Y / 6 | 0) * 3) % 8) + 8) % 8], q = p === '+' ? 1 : p === '-' ? -1 : 0;
      const l = -x / rx * .7 - y / ry * 1.25; let t = 3 + l * 1.25 + q + (noise(X * .14, Y * .16, seed + 3) - .5) * 1.6 - dk; if (v < .1 && y > 0) t -= 1;
      this.px(X, Y, r[Math.max(0, Math.min(6, Math.round(t)))]);
    }
  }
  pine(x, base, h, r, snow) {
    this.box(x, base - 4, 2, 5, r[0]); const tier = 5;
    for (let i = 0; i < h; i++) { const y = base - 3 - h + i, k = i / h, step = i % tier, w = Math.round(1 + k * h * .3 * (.62 + step / tier * .55)); for (let a = -w; a <= w; a++) {
      const e = Math.abs(a) === w; if (e && hash(x + a, y, 4) < .35) continue; let t = a < -w * .3 ? 4 : a < w * .25 ? 3 : 1; if (step === tier - 1) t -= 1; if (step === 0) t = Math.max(0, t - 1); let c = r[Math.max(0, t)];
      if (snow && step <= 1 + (hash(x + a, i / tier | 0, 6) > .6 ? 1 : 0) && i > 1 && a < w * .5 && hash(a + x, y, 8) < .8) c = snow[a < 0 ? 6 : 4]; this.px(x + a, y, c); } }
  }
  trunk(pts, w, r) { for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) { const t = (i + k / n) / (pts.length - 1), ww = Math.max(1, Math.round(w * (1 - t * .6))), X = Math.round(x0 + (x1 - x0) * k / n), Y = Math.round(y0 + (y1 - y0) * k / n); for (let a = 0; a < ww; a++) this.px(X + a - (ww >> 1), Y, r[a === 0 ? 5 : a >= ww - 1 && ww > 1 ? 1 : hash(X + a, Y >> 1, 3) < .25 ? 2 : 3]); } } }
  // sütun: yivli gövde
  column(x, y0, y1, w, r, { flute = 2, cap = 'doric', capR = r } = {}) {
    for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const u = i / (w - 1); let t = u < .12 ? 4 : u < .4 ? 5 : u < .62 ? 4 : u < .85 ? 3 : 2; if (flute && i % flute === flute - 1) t -= 1; if (y < y0 + 4) t -= 1; if (hash(x + i, y >> 1, 9) < .02) t -= 1; this.px(x + i, y, r[t]); }
    const R = capR; if (cap === 'doric') { this.box(x - 1, y0 - 2, w + 2, 2, R[4]); this.box(x - 2, y0 - 5, w + 4, 3, R[5]); this.box(x - 2, y0 - 3, w + 4, 1, R[2]); }
    if (cap === 'lotus') { for (let j = 0; j < 9; j++) { const e = Math.round((9 - j) * .55); for (let i = -e; i < w + e; i++) this.px(x + i, y0 - 9 + j, (j === 8 ? r : (i + e) % 4 < 2 ? R : capR)[(i + e) % 4 === 1 ? 5 : i > w * .7 ? 2 : (i + e) % 4 === 3 ? 2 : 4]); } this.box(x + 1, y0 - 12, w - 2, 3, r[5]); }
    if (cap === 'ionic') { this.box(x - 2, y0 - 3, w + 4, 3, R[5]); for (const s of [x - 3, x + w]) { this.box(s, y0 - 3, 3, 4, R[5]); this.px(s + 1, y0 - 1, R[1]); this.px(s + (s < x ? 0 : 2), y0, R[2]); } this.box(x - 3, y0 - 5, w + 6, 2, R[6]); this.box(x - 3, y0 - 3, w + 6, 1, R[2]); }
    this.box(x - 1, y1 - 3, w + 2, 1, r[5]); this.box(x - 2, y1 - 2, w + 4, 2, r[3]);
  }
  // üçgen alınlık
  pediment(x, y, w, h, r, inner) { for (let j = 0; j < h; j++) { const e = Math.round((j + 1) * (w / 2) / h), cx = x + w / 2; for (let i = -e; i < e; i++) { const edge = i < -e + 5 || i >= e - 5 || j > h - 3; this.px(cx + i, y - h + j, (edge ? r : inner)[edge ? (i < 0 ? 6 : 4) - (j === h - 2 ? 2 : 0) : (i < -e + 7 || j < 4 ? 1 : 2)]); } } }
  dome(cx, by, rx, ry, r, rib = 0) { for (let y = 0; y < ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2)); for (let i = -w; i <= w; i++) { const u = i / (w || 1), l = u * .8 - y / ry * .5; let t = l < -.75 ? 5 : l < -.3 ? 4 : l < .25 ? 3 : l < .6 ? 2 : 1; if (rib && Math.abs(Math.round(Math.asin(Math.max(-1, Math.min(1, u))) * rib)) % 2 === 1 && y > 1) t -= 1; if (y < 1) t = 2; this.px(cx + i, by - y, r[Math.max(0, t)]); } } }
  arch(x, y, w, h, c, edge) { const r = w / 2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = i + .5 - r, dy = j - r; if (j < r && dx * dx + dy * dy > r * r) continue; this.px(x + i, y + j, typeof c === 'function' ? c(i, j) : c); } if (edge) for (let a = 0; a <= 24; a++) { const t = Math.PI * a / 24, X = x + r - Math.cos(t) * (r + .6) - .5, Y = y + r - Math.sin(t) * (r + .6); this.px(Math.round(X), Math.round(Y), edge[a < 14 ? 5 : 3]); } }
  // bayrak kumaşı (durağan): kıvrım gölgeli
  cloth(x, y, w, h, f) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const fold = Math.sin(i * .7 + j * .12); const c = f(i, j, fold > .5 ? 1 : fold < -.55 ? -1 : 0); if (c) this.px(x + i, y + j, c); } }
  // zemin: aşağı indikçe büyüyen sıralar
  floor(y0, m, r, { ratio = 3.4, first = 4, grow = 1.26, joint = -2, seed = 1, wear = .03, checker = 0 } = {}) {
    let y = y0, h = first, row = 0; while (y < this.h) { const hh = Math.round(h), len = Math.round(h * ratio), off = Math.floor(hash(row, 1, seed) * len); for (let j = 0; j < hh && y + j < this.h; j++) for (let x = 0; x < this.w; x++) {
      const X = x + off + (row & 1) * (len >> 1), c = Math.floor(X / len), lx = X - c * len; let t = (hash(c, row, seed) < .22 ? -1 : hash(c, row, seed) > .85 ? 1 : 0) + (checker && (c + row) & 1 ? checker : 0);
      if (j === hh - 1 || lx === 0) t = joint; else { if (j === 0) t += 1; t += m ? m(x, y + j) : 0; if (hash(x >> 2, y + j, seed + 2) < wear) t -= 1; } this.px(x, y + j, r[Math.max(0, Math.min(6, 3 + t))]); }
      y += hh; h *= grow; row++; }
  }
  // toprak/kum/kar/çimen: yatay kümeler
  soil(y0, r, { seed = 1, dash = .10, light = .16, dark = .14, bumpy = 0, tufts = null, pebbles = null } = {}) {
    for (let x = 0; x < this.w; x++) { const top = y0 + (bumpy ? Math.round((noise(x * .06, 0, seed) - .5) * bumpy) : 0); for (let y = top; y < this.h; y++) { const k = (y - y0) / (this.h - y0), L = 5 + k * 10, n = noise(x / L, y * (.75 - k * .35), seed), b = fbm(x * .012, y * .05, seed + 4, 2); let t = 3 + (n > 1 - light ? 1 : n < dark ? -1 : 0) + (b > .62 ? 1 : b < .36 ? -1 : 0); if (y === top) t = 5; if (hash(x >> 1, y, seed + 7) < dash * .25) t += hash(x, y, 1) < .5 ? 1 : -1; this.px(x, y, r[Math.max(1, Math.min(6, t))]); } }
    if (pebbles) for (let i = 0; i < 90; i++) { const x = hash(i, 1, seed) * this.w | 0, y = y0 + 8 + hash(i, 2, seed) * (this.h - y0 - 10) | 0, w = 2 + hash(i, 3, seed) * 3 | 0; this.box(x, y, w, 1, pebbles[5]); this.box(x, y + 1, w, 1, pebbles[2]); this.box(x + 1, y + 2, w, 1, r[1]); }
    if (tufts) for (let i = 0; i < 150; i++) { const x = hash(i, 4, seed) * this.w | 0, y = y0 + 2 + hash(i, 5, seed) ** 1.6 * (this.h - y0) | 0; this.stamp(TUFT[i % 3], x, y - 4, tufts); }
  }
  shadeBox(x, y, w, h, map) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = this.at(x + i, y + j); if (c && map(i, j)) this.px(x + i, y + j, dk(c)); } }
  word(font, s, x, y, c, k = 1) { for (const ch of s) { const g = font[ch] || font[' ']; for (let i = 0; i < 15; i++) if (g[i] === '1') this.box(x + (i % 3) * k, y + (i / 3 | 0) * k, k, k, c); x += 4 * k; } return x; }
  to(g, k = 2) { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const im = new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h); c.getContext('2d').putImageData(im, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, this.w * k, this.h * k); g.restore(); }
}
const dkc = new Map();
export function dk(c) { let v = dkc.get(c); if (v === undefined) { const r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255; v = (0xff000000 | (b * .74 + 14 | 0) << 16 | (g * .6 + 4 | 0) << 8 | (r * .62 + 8 | 0)) >>> 0; dkc.set(c, v); } return v; }
const LEAF = ['..++..-.', '.+++-...', '-++-..+.', '..-..+++', '.-..+++-', '+..-++-.'];
export const TUFT = [['..5..', '5.4.5', '.443.', '.333.', '.121.'], ['.5...', '.4.5.', '4343.', '.332.', '.21..'], ['...5', '5.4.', '.43.', '.32.']];

// ---------- el dizimi eşyalar ----------
export const PROP = {
  barrel: ['..2222222..', '.254444421.', 'b4555444321', 'bbbccbbbbba', '24455444321', '24455434321', '24455444321', '24445434321', 'bbbccbbbbba', '24455444321', '.244544321.', '..2222221..'],
  crate: ['55555555555555', '54444444444442', '54222222222242', '54253333332242', '54235333322242', '54233533232242', '54233353332242', '54232335332242', '54222333533242', '54222233353242', '54222222222242', '54444444444442', '22222222222221'],
  amphora: ['..5554..', '..3332..', '.545432.', '5.4543.2', '5.4543.2', '.545432.', '.5454321', '54545432', 'babababa', '54545432', 'babababa', '.545432.', '.545432.', '..5432..', '..5432..', '..3221..'],
  cannon: ['....................222.', '..............2222223432', '.....2222222223334443321', '..22233344444444433322.1', '.2333444433333333222....', '2344433332222222........', '.2222211b1b1b1b.........', '...bcddddddddddb........', '..bcddccccccccdcb.......', '..bbbbbbbbbbbbbbbb......', '...2332......2332.......', '..234432....234432......', '..243342....243342......', '...2332......2332.......'],
  toro: ['.......55.......', '......5443......', '......4432......', '....54444322....', '..544444433322..', '5444444443333221', '.22222222222221.', '...5432222432...', '...54LlLlL432...', '...54lLLLl432...', '...54LlLlL432...', '...5433333432...', '..544444433322..', '.54444444333321.', '...2222222221...', '.....554321.....', '.....554321.....', '.....554321.....', '.....554321.....', '.....554321.....', '.....554321.....', '....54443321....', '...5444433321...', '..544444333221..', '..222222222221..'],
  gaslamp: ['.....2.....', '....242....', '..2244422..', '.244444322.', '..2LLLLL2..', '..2LlllL2..', '..2LlllL2..', '..2LlllL2..', '...2LlL2...', '...22222...', '....242....', '.....4.....', '...22422...', '.....4.....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '....242....', '...24432...', '...24432...', '..2444332..', '.244443332.'],
  brazier: ['5444444444443', '.24333333332.', '..223333322..', '....22222....', '.....242.....', '.....242.....', '....24432....', '...242.232...', '..242...232..', '.242.....232.'],
  lantern: ['..2..', '.242.', '25552', '2LlL2', '2lLl2', '2LlL2', '25552', '.222.'],
  chochin: ['..111..', '.24442.', '2454542', '4LLLLL3', '2lLLLl2', '4LLLLL3', '2lLLLl2', '4LLLLL3', '2454542', '.24442.', '..111..', '...1...', '...1...'],
  statue: ['....5543....', '...554432...', '...554432...', '....5532....', '...554432...', '.5555544332.', '555544443332', '554.5443.332', '55..5443..32', '55..5443..32', '55.554432.32', '.5.554432.2.', '...5544322..', '...55443321.', '..554544321.', '..554544332.', '..545443232.', '..545443232.', '..545443232.', '..545443232.', '..54443322..', '...5443322..', '.5555444333.', '555554444333', '222222222221', '.5444433332.', '.5444433332.', '.5444433332.', '.5444433332.', '.5444433332.', '555544443333', '222222222221'],
  colossus: ['.......bbbbbb.......', '......bcdbcdbb......', '.....bcdbcdbcdb.....', '.....bc5544432b.....', '.....bc5143142b.....', '.....bc5544432b.....', '.....bcd54432cb.....', '....bbcd.55.2cbb....', '...55bcd544322cb....', '..5555bc54432b4333..', '.55554bbAAAAbb44332.', '.555544AEDEDA444332.', '.55454444444444.332.', '.554.544444443..332.', '.554.544444443..332.', '.554.554444432..332.', '.554.AEAEAEAEA..332.', '.5555555444444443332', '.5555555544444444332', '..555555544444444332', '..222222222222222221', '..5543354433.5443321', '..5543354433.5443321', '..5543354433.5443321', '..5543354433.5443321', '..5543354433.5443321', '..5543354433.5443321', '..5543354433.5443321', '.55543554433.5443321', '55554355544335444321', '22222222222222222221', '54444444444444444331', '54444444444444444331', '22222222222222222221'],
  trireme: ['..................2..................', '..................4..................', '.......bccccccccccccccccccccc........', '.......cddddddddddddddddddddb........', '........cdddddddCCCCddddddddb........', '........cddddddCDDDDCdddddddb........', '........cdddddddCCCCddddddddb........', '........bcddddddddddddddddcb.........', '.........bbbbbbbbbbbbbbbbbb..........', '4.................4..................', '44................4................55', '.44...............4...............55.', '..4454444444444444444444444444444543.', '..2333A33A33A33A33A33A33A33A33A333321', '...2222222222222222222222222222222221', '....1.1.1.1.1.1.1.1.1.1.1.1.1.1.1....', '...1.1.1.1.1.1.1.1.1.1.1.1.1.1.1.....'],
  longship: ['................2...............', '................4...............', '.......bcdcbCDCbcdcbCDCbcdc.....', '.......bcdcbCDCbcdcbCDCbcdc.....', '.......bcdcbCDCbcdcbCDCbcdc.....', '.......bcdcbCDCbcdcbCDCbcdc.....', '........cdcbCDCbcdcbCDCbcd......', '........cdcbCDCbcdcbCDCbcd......', '44.......bbbbbbbbbbbbbbbb......44', '.4..............4.............44.', '.43.............4............34..', '..43...........................34', '..344D44B44D44B44D44B44D44B44433..', '...3333333333333333333333333332...', '....22222222222222222222222222....'],
  felucca: ['...........2......', '..........4d......', '.........4dd......', '........4ddd......', '.......4dddd......', '......4ddddc......', '.....4dddddc......', '....4ddddddc......', '...4dddddddc......', '..4ddddddddc......', '.4ccccccccc4......', '...........4......', '5444444444444445..', '.33333333333332...', '..222222222222....'],
  galleon: ['.............2.........2............', '............Aa.........4............', '.....2......4...........4.....2.....', '.....4...dddddddd...dddddddd..4.....', '..ddddd..cdddddddc..cdddddddc.dddd..', '..cddddc.cdddddddc..cdddddddc.cdddc.', '..cddddc.bcccccccb..bcccccccb.cdddc.', '..bccccb.....4..........4.....bcccb.', '.....4..ddddddddddddddddddddd..4....', '.....4..cdddddddddccddddddddc..4....', '.....4..cdddddddddccddddddddc..4....', '.....4..bcccccccccbbccccccccb..4....', '44...4.......4..........4......4..55', '344444444444444444444444444444444444', '.33L33L33L33L33L33L33L33L33L33L3333.', '.2222222222222222222222222222222222.', '..11111111111111111111111111111111..'],
  yurt: ['................1111................', '..............11555511..............', '...........1555555555433............', '........155555555544444333..........', '......55555b55555b44444b3333........', '....5555555b55555b44444b333333......', '..555555555b55555b44444b33333322....', '.555555555bb5555bb4444bb3333333222..', '.aabaabaabaabaabaabaabaabaabaabaaba.', '.bccbccbccbccbccbccbccbccbccbccbccb.', '..555545545545AAAAAAAA443343343322..', '..555545545545ACCBCCBA443343343322..', '..555455455455ACDBCDBA434433433422..', '..555455455455ACDBCDBA434433433422..', '..554554554554ACDBCDBA343343343222..', '..554554554554ACCBCCBA343343343222..', '..545545545545ACDBCDBA433433433222..', '..545545545545ACDBCDBA433433433222..', '..555545545545ACDBCDBA443343343322..', '..555545545545ACCBCCBA443343343322..', '..222222222222AAAAAAAA222222222222..'],
  camera: ['....2222222222......', '...244444444432.....', '..22455555443322233.', '.23245L5554433232443', '.2324555554433232443', '..224444444433322233', '...22222222222......', '......2432..........', '......2432..........', '.....243.32.........', '....243...32........', '...243.....32.......', '..243.......32......', '.243.........32.....'],
  ac: ['5555555555555555', '5444444444444442', '5422222243333342', '5423113242222242', '5421331243333342', '5421331242222242', '5423113243333342', '5422222242222242', '5444444444444442', '2222222222222221', '.22..........22.'],
  dish: ['..555.....', '.54443....', '544443..2.', '54443.22..', '544432....', '.5443.....', '..5432....', '....42....', '...4432...', '..222222..'],
  runestone: ['.....555......', '....554443....', '...55444433...', '..5544444433..', '..54bbbbb433..', '.554b444b4332.', '.54b4bb4b4332.', '.54b4b44b4332.', '.54b4bbbb4332.', '.54b4444bb332.', '.54bb4b44b332.', '.544b4bb4b332.', '.544b44b4b332.', '.5444bbb4b332.', '.54444444b332.', '.5444b4bbb322.', '.5444bb4433322', '.54444b4433322', '554444444333221', '544444443333221', '222222222222211'],
  anvil: ['....22....', '22444444422', '.2455444432', '..22444322.', '....2432...', '...244432..', '..22222222.'],
  rack: ['..5.......5.......5..', '..4...5...4...5...4..', '.545.545.545.545.545.', '..4..555..4..555..4..', '..b...4...b...4...b..', 'cccccccccccccccccccccc', 'bbbbbbbbbbbbbbbbbbbbbb', '..b...b...b...b...b..', '..b...b...b...b...b..', '..b...b...b...b...b..', '..b...b...b...b...b..', 'cccccccccccccccccccccc', 'bbbbbbbbbbbbbbbbbbbbbb', '.cb................cb.', '.cb................cb.'],
};
