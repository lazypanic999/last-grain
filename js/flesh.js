// Işıklı beden: fx/body.png her parça için yüzey yönü (kırmızı yatay, yeşil dikey) ve oyukluk (mavi) tutar. Parça kemiğin
// üstüne döndürülüp ince piksel ızgarasına basılır, ışık her karede yeniden hesaplanır, renk portrelerle aynı rampadan seçilir.
// Üretici: vendor/faces/bodyparts.py (MakeHuman bedeni, CC0).
import { toLab, ramp, ownTones, ownId, outlined } from './portrait.js';
import { PARTS } from './bodydata.js';
import { HEAD_AT, BUILD } from './headdata.js';
const LX = .5, LY = -.58, LZ = .64, BAY = [-.375, .125, .375, -.125];
let px = null, W = 0; { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = W = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); px = g.getImageData(0, 0, W, i.height).data; }; i.src = 'fx/body.png'; }
let hx = null, HW = 0; let atlas = null, W2 = 0; { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = HW = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); hx = atlas = new Uint32Array(g.getImageData(0, 0, HW, i.height).data.buffer); W2 = HW; }; i.src = 'fx/heads.png'; }
const ramps = new Map();
export function tones(c) { // '#rrggbb' ya da 0xAABBGGRR → 8 ton
  if (!c || typeof c === 'string' && c[0] !== '#') c = '#808080'; let r = ramps.get(c); if (r) return r; if (ramps.size > 6000) ramps.clear();
  const h = typeof c === 'number' ? '#' + ((c & 255) << 16 | (c >> 8 & 255) << 8 | c >> 16 & 255).toString(16).padStart(6, '0') : c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(0, 7);
  r = Uint32Array.from(ramp(toLab(h)), q => (0xff000000 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0); ramps.set(c, r); return r;
}
// ışık portrelerdeki gibi savaşçının yüzünün baktığı yönden ve yukarıdan gelir; kafa ile beden aynı ışıkta durur
let lit = LX; export const light = face => { lit = LX * face; };
const lvl = (nx, ny, nz, ao, X, Y) => { const d = Math.max(0, nx * lit + ny * LY + nz * LZ), s = (.13 + .8 * d) * (.55 + ao * .9) * 6 + BAY[(X & 1) + (Y & 1) * 2] * .22; return s < 0 ? 0 : s > 7 ? 7 : s + .5 | 0; };
const SN = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 1024 * Math.PI * 2)), sn = a => SN[a * 162.97466 & 1023]; const HK = new Uint32Array(8192), HT = []; export const hatted = id => !!BUILD[id]?.[3]; const PC = new Array(320); export const ready = () => !!px;
// a, b: kemik uçları (dünya). o: { set, face, wide, pat, fold, gloss }
export function part(g, name, a, b, col, o = {}) {
  const D = PARTS[o.set || 'm'][name]; if (!px || !D) return false; const [sx0, sy0, sw, sh, pw, e0, bone] = D, gx = g.ox * 2, gy = g.oy * 2, FW = g.fw, FH = g.fh;
  const ax = a.x * 2 - gx, ay = a.y * 2 - gy, dx = (b.x - a.x) * 2, dy = (b.y - a.y) * 2, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, f = o.face || 1, vx = uy * f, vy = -ux * f, s = len / bone, wd = o.wide || 1;
  const l = -pw * wd, r = (sw - pw) * wd, t = -e0 * s, m = (sh - e0) * s; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [c, k] of [[l, t], [r, t], [l, m], [r, m]]) { const X = ax + vx * c + ux * k, Y = ay + vy * c + uy * k; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  x0 = Math.max(1, x0 | 0); y0 = Math.max(1, y0 | 0); x1 = Math.min(FW - 2, Math.ceil(x1)); y1 = Math.min(FH - 2, Math.ceil(y1)); if (x1 < x0 || y1 < y0) return true;
  if (o.pat) PC.fill(undefined); const top = name === 'torso' ? 10 : name === 'th' ? 5 : 0, T = tones(col), L = g.L, lay = g.lay, n = bone >> 1, Wc = o.cells || 5; let l0 = L[0], l1 = L[1], l2 = L[2], l3 = L[3];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const qx = x + .5 - ax, qy = y + .5 - ay, k = (qx * ux + qy * uy) / s, c = (qx * vx + qy * vy) / wd, u = Math.floor(pw + c), v = Math.floor(e0 + k); if (u < 0 || v < top || u >= sw || v >= sh || top > 5 && v < 20 && c < -5 - (v - 9) * 1.1) continue;
    const i = ((sy0 + v) * W + sx0 + u) * 4; if (!px[i + 3]) continue;
    let nx = (px[i] - 128) / 127, ny = (px[i + 1] - 128) / 127; const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); let ao = px[i + 2] / 255;
    if (o.fold) { const w = sn(k * .52 + c * .34) + .6 * sn(k * .23 - c * .5); nx += w * .2; ny += w * .24; ao = .5 + (ao - .5) * .4; } if (o.gloss) { nx *= 1.2; ny *= 1.2; }
    let R = T; if (o.pat) { const pi = Math.min(39, Math.max(0, k / 2 | 0)), pj = Math.max(0, Math.min(Wc - 1, (c / (sw * .62) + .5) * Wc | 0)), z = pi * 8 + pj; R = PC[z]; if (R === undefined) { const q = o.pat(pi, pj, n, Wc); R = PC[z] = q ? tones(q) : T; } }
    if (x < l0) l0 = x; if (y < l1) l1 = y; if (x >= l2) l2 = x + 1; if (y >= l3) l3 = y + 1;
    lay[y * FW + x] = R[lvl(nx * vx + ny * ux, nx * vy + ny * uy, nz, ao, x, y)];
  }
  L[0] = l0; L[1] = l1; L[2] = l2; L[3] = l3; return true;
}
// iki kemikli uzuv tek parça: dirsek ve diz açıortaydan paylaşılır, dış köşe yuvarlanır, yüzey yönü eklemde birinden ötekine akar
// Bütün sayılar tipli dizilerde durur: piksel başına nesne ya da kutulanmış sayı üretilmez, çöp toplayıcı kareyi durdurmaz.
let NX = null, NY, AO; // fx/body.png bir kez sayıya çevrilir
const unpack = () => { const n = px.length / 4; NX = new Float32Array(n); NY = new Float32Array(n); AO = new Float32Array(n); for (let i = 0; i < n; i++) { NX[i] = (px[i * 4] - 128) / 127; NY[i] = (px[i * 4 + 1] - 128) / 127; AO[i] = px[i * 4 + 3] ? px[i * 4 + 2] / 255 : -1; } };
const AX = 0, AY = 1, UX = 2, UY = 3, VX = 4, VY = 5, LEN = 6, SC = 7, IS = 8, IW = 9, WW = 10, GL = 11, FD = 12, SX = 13, SY = 14, SW = 15, SH = 16, PW = 17, E0 = 18, BONE = 19, LO = 20, HI = 21, KC = 22, WC = 23, NP = 24;
const P = new Float64Array(NP * 2), O = new Float64Array(12), ST = [null, null], SM = [null, null]; // P: iki kemik, O: örnek (nx, ny, ao, k, c)
function bone(z, g, name, a, b, col, o) { const D = PARTS[o.set || 'm'][name], q = z * NP, dx = (b.x - a.x) * 2, dy = (b.y - a.y) * 2, len = Math.hypot(dx, dy) || 1, f = o.face || 1, wd = o.wide || 1, ux = dx / len, uy = dy / len;
  P[q] = (a.x - g.ox) * 2; P[q + AY] = (a.y - g.oy) * 2; P[q + UX] = ux; P[q + UY] = uy; P[q + VX] = uy * f; P[q + VY] = -ux * f; P[q + LEN] = len; P[q + SC] = len / D[6]; P[q + IS] = D[6] / len; P[q + IW] = 1 / wd; P[q + WW] = Math.max(D[4], D[2] - D[4]) * wd + 1; P[q + GL] = o.gloss ? 1.2 : 1; P[q + FD] = o.fold ? 1 : 0;
  P[q + SX] = D[0]; P[q + SY] = D[1]; P[q + SW] = D[2]; P[q + SH] = D[3]; P[q + PW] = D[4]; P[q + E0] = D[5]; P[q + BONE] = D[6]; const Wc = o.cells || 5; P[q + WC] = Wc; P[q + KC] = Wc / (D[2] * .62); ST[z] = tones(col); SM[z] = null; if (o.pat) { const m = o.memo || {}; SM[z] = m[o.key] ||= { t: new Array(320).fill(null), pat: o.pat, n: D[6] >> 1 }; } }
// (x, y) pikselinde z kemiğinin yüzeyi; sonuç O[w..]. 0. kemiğin ucu, 1. kemiğin başı eklemdir
function pick(z, x, y, w) {
  const q = z * NP, qx = x + .5 - P[q], qy = y + .5 - P[q + AY], bn = P[q + BONE]; let k = (qx * P[q + UX] + qy * P[q + UY]) * P[q + IS], c = (qx * P[q + VX] + qy * P[q + VY]) * P[q + IW]; const v0 = z ? -k : k - bn; if (v0 > 0) { const e = v0 * P[q + SC] * P[q + IW], h = Math.sqrt(c * c + e * e); c = c < 0 ? -h : h; k = z ? 0 : bn; }
  const u = Math.floor(P[q + PW] + c), v = Math.floor(P[q + E0] + k); if (u < 0 || v < 0 || u >= P[q + SW] || v >= P[q + SH]) return false; const i = (P[q + SY] + v) * W + P[q + SX] + u; let ao = AO[i]; if (ao < 0) return false; let nx = NX[i] * P[q + GL], ny = NY[i] * P[q + GL];
  if (P[q + FD]) { const f = SN[(k * .52 + c * .34) * 162.97466 & 1023] + .6 * SN[(k * .23 - c * .5) * 162.97466 & 1023]; nx += f * .2; ny += f * .24; ao = .5 + (ao - .5) * .4; }
  O[w] = nx * P[q + VX] + ny * P[q + UX]; O[w + 1] = nx * P[q + VY] + ny * P[q + UY]; O[w + 2] = ao; O[w + 3] = k; O[w + 4] = c; return true;
}
function cell(z) { const m = SM[z], q = z * NP, Wc = P[q + WC], pi = Math.min(39, Math.max(0, O[3] / 2 | 0)), pj = Math.max(0, Math.min(Wc - 1, O[4] * P[q + KC] + .5 * Wc | 0)), i = pi * 8 + pj; let r = m.t[i]; if (r === null) { const e = m.pat(pi, pj, m.n, Wc); r = m.t[i] = e ? tones(e) : ST[z]; } return r; }
// satırda bu kemiğin şeridine giren aralık
function span(z, y) { const q = z * NP, qy = y + .5 - P[q + AY], w = P[q + WW], vx = P[q + VX], ux = P[q + UX]; let l = -1e6, r = 1e6; const e = qy * P[q + VY]; if (vx > .02 || vx < -.02) { const a = (-w - e) / vx, b = (w - e) / vx; l = a < b ? a : b; r = a < b ? b : a; } else if (e > w || e < -w) { l = 1e6; r = -1e6; }
  if (ux > .02 || ux < -.02) { const k0 = z ? -w : -P[q + E0] * P[q + SC] - 1, k1 = z ? (P[q + SH] - P[q + E0]) * P[q + SC] + 1 : P[q + LEN] + w, h = qy * P[q + UY], a = (k0 - h) / ux, b = (k1 - h) / ux, lo = a < b ? a : b, hi = a < b ? b : a; if (lo > l) l = lo; if (hi < r) r = hi; } if (l > r) { l = 1e6; r = -1e6; } P[q + LO] = l + P[q] - 1.5; P[q + HI] = r + P[q] + .5; }
export function limb(g, nA, nB, a, j, b, cA, cB, oA, oB) {
  if (!px) return false; if (!NX) unpack(); bone(0, g, nA, a, j, cA, oA); bone(1, g, nB, j, b, cB, oB); const B = NP, FW = g.fw, jx = P[B], jy = P[B + AY]; let hx = P[UX] + P[B + UX], hy = P[UY] + P[B + UY]; const hl = Math.hypot(hx, hy), fold = hl < .5; if (fold) { hx = P[B + UX]; hy = P[B + UY]; } else { hx /= hl; hy /= hl; }
  let y0 = 1e6, y1 = -1e6; for (let q = 0; q <= B; q += B) { const m = P[q + WW] + Math.max(P[q + E0], P[q + SH] - P[q + E0] - P[q + BONE]) * P[q + SC], e = P[q + AY] + P[q + UY] * P[q + LEN]; y0 = Math.min(y0, P[q + AY] - m, e - m); y1 = Math.max(y1, P[q + AY] + m, e + m); }
  y0 = Math.max(1, y0 | 0); y1 = Math.min(g.fh - 2, Math.ceil(y1)) | 0; const L = g.L, lay = g.lay, lx = lit; let l0 = L[0], l1 = L[1], l2 = L[2], l3 = L[3];
  for (let y = y0; y <= y1; y++) { span(0, y); span(1, y); const x0 = Math.max(1, Math.min(P[LO], P[B + LO])) | 0, x1 = Math.min(FW - 2, Math.ceil(Math.max(P[HI], P[B + HI]))) | 0, sy = (y + .5 - jy) * hy;
    for (let x = x0; x <= x1; x++) {
      const s = (x + .5 - jx) * hx + sy; let z = s > 0 ? 1 : 0, ok = x >= P[z * B + LO] && x <= P[z * B + HI] && pick(z, x, y, 0); if (!ok && fold) { z = 1 - z; ok = pick(z, x, y, 0); } if (!ok) continue;
      if (s < 7 && s > -7 && !fold && pick(1 - z, x, y, 6)) { const t = .5 - (s < 0 ? -s : s) / 14; O[0] += (O[6] - O[0]) * t; O[1] += (O[7] - O[1]) * t; O[2] += (O[8] - O[2]) * t; }
      const nx = O[0], ny = O[1], m = nx * nx + ny * ny, d = nx * lx + ny * LY + (m < 1 ? Math.sqrt(1 - m) : 0) * LZ, q = (.13 + .8 * (d > 0 ? d : 0)) * (.55 + O[2] * .9) * 6 + BAY[(x & 1) + (y & 1) * 2] * .22;
      if (x < l0) l0 = x; if (y < l1) l1 = y; if (x >= l2) l2 = x + 1; if (y >= l3) l3 = y + 1; lay[y * FW + x] = (SM[z] === null ? ST[z] : cell(z))[q < 0 ? 0 : q > 7 ? 7 : q + .5 | 0];
    } }
  L[0] = l0; L[1] = l1; L[2] = l2; L[3] = l3; return true;
}
// dökülen kumaş: iki uç arası konik tüp. w0, w1 ince piksel; pleat: pili sayısı; hem: paça rengi; floor: altına inilmeyecek y (dünya)
export function cloth(g, a, b, w0, w1, col, o = {}) {
  const ax = (a.x - g.ox) * 2, ay = (a.y - g.oy) * 2, dx = (b.x - a.x) * 2, dy = (b.y - a.y) * 2, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, f = o.face || 1, vx = uy * f, vy = -ux * f, w = Math.max(w0, w1) / 2 + 1, L = g.L, FW = g.fw, T = tones(col), H = o.hem && tones(o.hem), fl = o.floor != null ? (o.floor - g.oy) * 2 : 1e9, ph = o.phase || 0, e = o.floor != null && !o.flush ? w : 0;
  const x0 = Math.max(1, Math.min(ax, ax + dx) - w | 0), x1 = Math.min(FW - 2, Math.ceil(Math.max(ax, ax + dx) + w)), y0 = Math.max(1, Math.min(ay, ay + dy) - w | 0), y1 = Math.min(g.fh - 2, fl, Math.ceil(Math.max(ay, ay + dy) + w)) | 0; if (x1 < x0 || y1 < y0) return;
  let l0 = L[0], l1 = L[1], l2 = L[2], l3 = L[3];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const qx = x + .5 - ax, qy = y + .5 - ay, k = qx * ux + qy * uy, c = qx * vx + qy * vy, t = k / len, W = (w0 + (w1 - w0) * Math.max(0, Math.min(1, t))) / 2; if (k > len + e || Math.abs(c) > W) continue;
    if (k < 0) { if (o.square || k * k + c * c > W * W) continue; } const r = c / W; if (x < l0) l0 = x; if (y < l1) l1 = y; if (x >= l2) l2 = x + 1; if (y >= l3) l3 = y + 1; if (o.open && k > len - 2 && r > -.75) { g.lay[y * FW + x] = T[0]; continue; }
    let nx = r * .85, ny = 0, ao = .52 - (o.dark || 0) * t; const s = o.flesh ? 0 : sn(k * .42 + r * 1.9 + ph) * .55 + sn(k * .19 - r * 2.6 + ph * 2) * .6; nx += s * .16; ny += s * .3;
    if (o.pleat) { const q = (r * .5 + .5) * o.pleat, z = q - Math.floor(q); nx += (z - .42) * .75; if (z < .16) ao -= .3; }
    const nz = Math.sqrt(Math.max(.04, 1 - nx * nx - ny * ny)); g.lay[y * FW + x] = (H && y > fl - 3 ? H : T)[lvl(nx * vx + ny * ux, nx * vy + ny * uy, nz, ao, x, y)];
  }
  L[0] = l0; L[1] = l1; L[2] = l2; L[3] = l3;
}
// sıkılı el: dört parmak kabzaya sarılır. d: kabza yönü, n: elin sırtından parmak uçlarına
export function grip(g, p, dx, dy, nx, ny, col, k = 1) {
  const cx = R(p.x * 2) - g.ox * 2, cy = R(p.y * 2) - g.oy * 2, T = tones(col), L = g.L, A = 4.6 * k, B = 4.2 * k, m = Math.ceil(A + 3);
  for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const u = x * dx + y * dy, v = x * nx + y * ny, X = cx + x, Y = cy + y; if (X < 1 || Y < 1 || X > FW1(g) || Y > g.fh - 2) continue;
    const th = u > A - 1 && u < A + 1.7 && v > -B * .7 && v < B * .5; if (!th && ((u / A) ** 4 + (v / B) ** 4 > 1)) continue; // başparmak kabzanın üstünde
    const q = (u / A * .5 + .5) * 4, z = q - Math.floor(q), fr = v > -B * .35, a = th ? (u - A) * .3 : fr ? (z - .5) * 1.1 : u / A * .4, b = v / B * .8, NX = dx * a + nx * b, NY = dy * a + ny * b, i = Y * g.fw + X;
    g.lay[i] = T[lvl(NX, NY, Math.sqrt(Math.max(.05, 1 - NX * NX - NY * NY)), fr && !th && z < .2 ? .05 : .5, X, Y)]; if (X < L[0]) L[0] = X; if (Y < L[1]) L[1] = Y; if (X + 1 > L[2]) L[2] = X + 1; if (Y + 1 > L[3]) L[3] = Y + 1; }
}
// katmandaki hazır haritayı hacimli ışıkla yeniden boyar: dome küre (miğfer), değilse dikey tüp; fold kumaş kırışığı
export function shade(g, o = {}) {
  if (!px || g.k !== 2) return; const L = g.L, [x0, y0, x1, y1] = L; if (x1 <= x0) return; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 + 1, hh = (y1 - y0) / 2 + 1, z = o.amt || .8, ph = o.phase || 0; let T;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const p = y * g.fw + x, col = g.lay[p]; if (!col) continue; const hs = Math.imul(col, 0x9e3779b1) >>> 19; if (HK[hs] !== col) { HK[hs] = col; HT[hs] = tones(col); } T = HT[hs];
    let nx = (x + .5 - cx) / hw * z, ny = o.dome ? (y + .5 - cy) / hh * z : 0; if (o.fold) { const k = y - y0, c = x - cx, w = sn(c * .62 + sn(k * .16 + ph) * 1.5 + ph); nx += w * .42 * Math.min(1, .3 + k / 22); ny += sn(k * .3 + c * .2) * .14; }
    const m = nx * nx + ny * ny; if (m > .94) { const q = Math.sqrt(.94 / m); nx *= q; ny *= q; } const nz = Math.sqrt(Math.max(.06, 1 - nx * nx - ny * ny)); g.lay[p] = T[lvl(nx, ny, nz, o.gloss ? .58 : .54, x, y)]; }
}
const FW1 = g => g.fw - 2;
// hazır haritayı (zırh, kumaş) beden kabartısına göre yeniden ışıklandır
export function relight(g, name, a, b, o = {}) {
  const D = PARTS[o.set || 'm'][name]; if (!px || !D) return; const [sx0, sy0, sw, sh, pw, e0, bone] = D, L = g.L, FW = g.fw, ax = (a.x - g.ox) * 2, ay = (a.y - g.oy) * 2, dx = (b.x - a.x) * 2, dy = (b.y - a.y) * 2, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, f = o.face || 1, vx = uy * f, vy = -ux * f, s = len / bone; let T = null;
  for (let y = L[1]; y < L[3]; y++) for (let x = L[0]; x < L[2]; x++) { const p = y * FW + x, col = g.lay[p]; if (!col) continue; const qx = x + .5 - ax, qy = y + .5 - ay, k = (qx * ux + qy * uy) / s, c = (qx * vx + qy * vy) * .94;
    const v = Math.max(0, Math.min(sh - 1, Math.floor(e0 + k))); let u = Math.max(0, Math.min(sw - 1, Math.floor(pw + c))); const st = u > pw ? -1 : 1; let i = ((sy0 + v) * W + sx0 + u) * 4, z = 0; while (!px[i + 3] && z++ < 20) i += st * 4; if (!px[i + 3]) continue;
    const nx = (px[i] - 128) / 127, ny = (px[i + 1] - 128) / 127, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); const hs = Math.imul(col, 0x9e3779b1) >>> 19; if (HK[hs] !== col) { HK[hs] = col; HT[hs] = tones(col); } T = HT[hs]; g.lay[p] = T[lvl(nx * vx + ny * ux, nx * vy + ny * uy, nz, .5 + (px[i + 2] / 255 - .5) * .6, x, y)]; }
}
// portreyle aynı modelden kafa; roar: ağzı açık kare
export const hasHead = id => !!(hx && HEAD_AT[id]);
// yatık kafa için Scale2x ile ikiye katlanmış kaynak: eğik örneklemede göz ve ağız kaybolmaz
const dbls = new WeakMap();
function dbl(x0, y0, S, hx, HW) {
  let m = dbls.get(hx); if (!m) dbls.set(hx, m = new Map()); const id = x0 + y0 * 65536; let o = m.get(id); if (o) return o; o = new Uint32Array(S * S * 4); const at = (x, y) => x < 0 || y < 0 || x >= S || y >= S ? 0 : hx[(y0 + y) * HW + x0 + x];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const e = at(x, y), b = at(x, y - 1), d = at(x - 1, y), f = at(x + 1, y), h = at(x, y + 1), i = (y * S * 4 + x * 2), k = b !== h && d !== f; o[i] = k && d === b ? d : e; o[i + 1] = k && b === f ? f : e; o[i + S * 2] = k && d === h ? d : e; o[i + S * 2 + 1] = k && h === f ? f : e; }
  m.set(id, o); return o;
}
// kendi savaşçın: atlasta renk yerine sınıf ve ton durur, ten, saç ve yara izi seçimine göre bir kez boyanır
const owns = new Map();
function own(F) {
  const id = ownId(F.app), D = HEAD_AT[id], key = id + F.pal.skin + F.pal.hair + F.pal.cloth + (F.app.scars || []); let o = owns.get(key); if (o || !hx || !D) return o; if (owns.size > 30) owns.clear();
  const S = D[2], T = ownTones(F); o = new Uint32Array(S * S * 2); for (let k = 0; k < 2; k++) { const im = new ImageData(S, S), d = im.data; let ex = -1, ey = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const c = hx[(D[1] + y) * HW + D[0] + k * S + x], i = (y * S + x) * 4; if (c >>> 24 < 128) continue; const q = Math.round((c & 255) / 20), t = (T[q] || T[1])[Math.min(7, Math.round((c >> 8 & 255) / 30))]; d[i] = t[0]; d[i + 1] = t[1]; d[i + 2] = t[2]; d[i + 3] = 255; if (q === 8 && x > ex) { ex = x; ey = y; } }
    const sc = (x, y, dx, n) => { for (let j = 0; j < n; j++) { const i = ((y + j) * S + Math.round(x + dx * j)) * 4; if (d[i + 3]) { d[i] = Math.min(255, d[i] * 1.1 + 40); d[i + 1] = d[i + 1] * .8 + 22; d[i + 2] = d[i + 2] * .8 + 22; } } }; if (ex > 0) for (const s of F.app.scars || []) { if (/GÖZ/.test(s)) sc(ex, ey - 3, .2, 7); else if (/YANAK/.test(s)) sc(ex - 5, ey + 2, .7, 5); else if (/ALIN|KAŞ/.test(s)) sc(ex - 4, ey - 5, .8, 4); else if (/ÇENE/.test(s)) sc(ex - 3, ey + 8, .5, 3); else if (/BURUN/.test(s)) sc(ex + 1, ey + 2, .5, 3); }
    const u = new Uint32Array(outlined(im, S, S).data.buffer); for (let y = 0; y < S; y++) o.set(u.subarray(y * S, y * S + S), y * S * 2 + k * S); }
  owns.set(key, o); return o;
}
export const hasOwn = F => !!(hx && F.app && HEAD_AT[ownId(F.app)]);
export function head(g, id, p, fw, u, roar, F) {
  const O = F && own(F), D = O ? [0, 0, 36, 18, 22] : HEAD_AT[id], hx = O || atlas, HW = O ? 72 : W2; if (!hx || !D) return false; const [sx0, sy0, S, ax, ay] = D, face = (fw.x * -u.y + fw.y * u.x) >= 0 ? 1 : -1, P = R(p.x * 2) - g.ox * 2, Q = R(p.y * 2) - g.oy * 2, FW = g.fw, up = u.y < -.9, ul = Math.hypot(u.x, u.y) || 1, wx = up ? 0 : u.x / ul, wy = up ? -1 : u.y / ul, fx = -wy * face, fy = wx * face, L = g.L, off = roar ? S : 0;
  const M = up ? Math.max(ax, S - ax) + 1 : Math.ceil(S * .74); for (let y = -M; y <= M; y++) for (let x = -M; x <= M; x++) { let c; if (up) { const q = x * fx + ax, r = ay + y; if (q < 0 || r < 0 || q >= S || r >= S) continue; c = hx[(sy0 + r) * HW + sx0 + off + q]; } else { const q = Math.floor((x * fx + y * fy + ax + .5) * 2), r = Math.floor((ay - (x * wx + y * wy) + .5) * 2); if (q < 0 || r < 0 || q >= S * 2 || r >= S * 2) continue; c = dbl(sx0 + off, sy0, S, hx, HW)[r * S * 2 + q]; } if (c >>> 24 < 128) continue;
    const X = P + x, Y = Q + y; if (X < 1 || Y < 1 || X > FW - 2 || Y > g.fh - 2 || (c & 0xffffff) === 0x0e090e && x * wx + y * wy < -7 && g.base[Y * FW + X]) continue; g.lay[Y * FW + X] = c; if (X < L[0]) L[0] = X; if (Y < L[1]) L[1] = Y; if (X + 1 > L[2]) L[2] = X + 1; if (Y + 1 > L[3]) L[3] = Y + 1; }
  return true;
}
const R = Math.round;
