// Piksel harf dizgisi: type.js'teki 1 bit harfleri renklendirip önbelleğe alır. Koordinatlar çağıranın birimindedir; u = bir harf pikselinin boyu.
import { FONTS } from './type.js';
const sheets = {}, tints = new Map();
function sheet(f) {
  if (sheets[f]) return sheets[f];
  const F = FONTS[f], raw = atob(F.d); let w = 0, h = 0; for (const k in F.g) { w += F.g[k][0] + 1; h = Math.max(h, F.g[k][1]); }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), px = new Uint32Array(im.data.buffer), pos = {}; let x = 0;
  for (const k in F.g) { const [gw, gh, , , , o] = F.g[k]; pos[k] = x; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const n = j * gw + i; if (raw.charCodeAt(o + (n >> 3)) & (128 >> (n & 7))) px[j * w + x + i] = 0xffffffff; } x += gw + 1; }
  g.putImageData(im, 0, 0); return sheets[f] = { c, F, pos, cap: F.g.H[3], capH: F.g.H[1] };
}
function tinted(f, col) {
  const key = f + col; let t = tints.get(key); if (t) return t;
  if (tints.size > 260) tints.clear();
  const S = sheet(f); t = document.createElement('canvas'); t.width = S.c.width; t.height = S.c.height; const g = t.getContext('2d'); g.drawImage(S.c, 0, 0); g.globalCompositeOperation = 'source-in';
  if (Array.isArray(col)) { const q = g.createLinearGradient(0, 0, 0, S.capH); col.forEach((c, i) => { q.addColorStop(i / col.length, c); q.addColorStop((i + 1) / col.length - .001, c); }); g.fillStyle = q; } else g.fillStyle = col; // dizi: altın varak gibi yatay bantlar
  g.fillRect(0, 0, t.width, t.height); tints.set(key, t); return t;
}
const glyph = (S, ch) => S.F.g[ch] ? ch : S.F.g[ch.normalize('NFD')[0]] ? ch.normalize('NFD')[0] : null;
export function typeW(s, f, track = 0) { const S = sheet(f); let w = 0, p = ''; for (const ch of s) { const k = glyph(S, ch); w += (k ? S.F.g[k][4] : S.F.sp) + track - kern(S, p, ch); p = ch; } return w - track; }
// Q'nun kuyruğu sonraki harfin altına uzanır
const kern = (S, a, b) => a === 'Q' && /[A-ZÇĞİÖŞÜ]/.test(b) ? Math.max(0, S.F.g.Q[4] - S.F.g.O[4]) : 0;
export const capH = f => sheet(f).capH;
// y = büyük harfin tepesi. o: align c/r, shadow renk, n görünecek harf sayısı, track harf aralığı, u birim, sd gölge kayması
export function type(g, s, x, y, f, col, o = {}) {
  const S = sheet(f), u = o.u || 1, tr = o.track || 0, w = typeW(s, f, tr) * u; if (o.align === 'c') x -= w / 2; else if (o.align === 'r') x -= w;
  x = Math.round(x / u) * u; y = Math.round(y / u) * u; const sd = (o.sd || 1) * u;
  for (const pass of o.shadow ? [1, 0] : [0]) {
    const T = tinted(f, pass ? o.shadow : col); let X = x + (pass ? sd : 0), n = 0, p = ''; const Y = y + (pass ? sd : 0);
    for (const ch of s) { if (o.n != null && n++ >= o.n) break; const k = glyph(S, ch); X -= kern(S, p, ch) * u; p = ch; if (!k) { X += (S.F.sp + tr) * u; continue; } const q = S.F.g[k]; g.drawImage(T, S.pos[k], 0, q[0], q[1], X + q[2] * u, Y + (q[3] - S.cap) * u, q[0] * u, q[1] * u); X += (q[4] + tr) * u; }
  }
  return w;
}
export function wrapType(s, f, max) { const out = []; let l = ''; for (const w of s.split(/\s+/)) { const t = l ? l + ' ' + w : w; if (l && typeW(t, f) > max) { out.push(l); l = w; } else l = t; } if (l) out.push(l); return out; }
