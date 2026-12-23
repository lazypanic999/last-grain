// Ön yağmur: pixelfx rain.js'in yakın damla katmanı (MIT, patch-gg/pixelfx; tarif Sprite Fusion, MIT, (c) 2026 Hugo Duprez) piksel piksel aynı sonucu
// verir. Damlaların yerleri bir kez hesaplanıp saklanır ve pikseller doğrudan kareye yazılır: her karede çöp bırakmaz, takılma yapmaz.
import { fit, rand, wrap, WHITE } from '../vendor/pixelfx/core/index.js';
import * as rain from '../vendor/pixelfx/fx/weather/rain.js';
export const meta = rain.meta, drawBack = rain.drawBack;
const D = 8, S1 = -.2, HY = Math.hypot(S1, 1), UX = S1 / HY, UY = 1 / HY, LEN = 13, N = 42, M0 = 25, M1 = 29, Z0 = 2, Z1 = 6.5, BAYER = new Float64Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16));
const tables = new Map(), colors = new Map(), I = new Int32Array(8), F = new Float64Array(8);   // I: kare sınırı (ekran) ve kayma, F: ara değerler
function table(S, n) {
  const key = S * 1000 + n; let T = tables.get(key); if (T) return T;
  const sd = S * 11 + 3, P = [];
  for (let i = 0; i < 5; i++) { const x = -150 + i * 66 + rand(S, i, 61) * 30; P.push(x, x + 16 + rand(S, i, 63) * 26, 3 + Math.floor(rand(S, i, 62) * 3)); }
  T = { n, P: new Float64Array(P), m: new Int32Array(n), o: new Float64Array(n), z: new Float64Array(n * 32), x: new Float64Array(n * 32), c: new Float64Array(n * 128) };
  for (let i = 0; i < n; i++) { const m = T.m[i] = M0 + Math.floor(rand(sd, i, 72) * (M1 - M0 + 1)); T.o[i] = rand(sd, i, 71);
    for (let j = 0; j < m; j++) { const q = i * 32 + j, h = Math.floor(rand(sd, i, j, 4) * 1e6); T.z[q] = rand(sd, i, j, 1); T.x[q] = rand(sd, i, j, 2); for (let d = 0; d < 2; d++) { T.c[q * 4 + d * 2] = rand(h, d, 1); T.c[q * 4 + d * 2 + 1] = rand(h, d, 2); } } }
  tables.set(key, T); return T;
}
// yerel tam piksel → kare. Sınır dışı atılır
function put(C, W, x, y, c) { x += I[4]; y += I[5]; if (x < I[0] || x >= I[1] || y < I[2] || y >= I[3]) return; C[(y - I[7]) * W + x - I[6]] = c; }
function dith(C, W, x, y, c) { const X = x + I[4], Y = y + I[5]; if (F[0] < 1 && F[0] <= BAYER[(Y & 3) << 2 | X & 3]) return; put(C, W, x, y, c); }
// F[1..4]: iki uç; F[5]: 1 ise uca doğru belirginleşir
function line(C, W, c) {
  let x = Math.floor(F[1]), y = Math.floor(F[2]); const ex = Math.floor(F[3]), ey = Math.floor(F[4]), dx = Math.abs(ex - x), dy = -Math.abs(ey - y), sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1, n = Math.max(dx, -dy) || 1, ramp = F[5] === 1; let err = dx + dy, i = 0;
  for (;;) { F[0] = ramp ? F[6] * (.35 + .65 * (i / n)) : F[6]; i++; dith(C, W, x, y, c); if (x === ex && y === ey) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x += sx; } if (e2 <= dx) { err += dx; y += sy; } }
}
// F[1], F[2]: merkez, F[3]: yarıçap, F[4]: güç
function glow(L, W, c) {
  const x = F[1], y = F[2], r = F[3], g = F[4], fade = F[7], cr = c & 255, cg = c >>> 8 & 255, cb = c >>> 16 & 255;
  const x0 = Math.max(-160, Math.floor(x - r)), x1 = Math.min(159, Math.ceil(x + r)), y0 = Math.max(-170, Math.floor(y - r)), y1 = Math.min(9, Math.ceil(y + r));
  for (let py = y0; py <= y1; py++) { const dy = (py + .5 - y) / r, Y = py + I[5]; if (Y < I[2] || Y >= I[3]) continue;
    for (let px = x0; px <= x1; px++) { const dx = (px + .5 - x) / r, d = dx * dx + dy * dy, X = px + I[4]; if (d >= 1 || X < I[0] || X >= I[1]) continue;
      const f = 1 - Math.sqrt(d), k = f * f * g * fade; if (k <= .004) continue; const i = (Y - I[7]) * W + X - I[6], v = L[i];
      L[i] = 255 << 24 | (Math.min(255, (v >>> 16 & 255) + cb * k) | 0) << 16 | (Math.min(255, (v >>> 8 & 255) + cg * k) | 0) << 8 | Math.min(255, (v & 255) + cr * k) | 0; } }
}
export function draw(p, t, o) {
  if (p.sn !== 0 || p.fx !== 1 || p.fade < 1 || p.tx % 1 || p.ty % 1) return rain.draw(p, t, o);
  t = Math.round(t * 3e4) / 3e4; let K = colors.get(o.palette); if (!K) colors.set(o.palette, K = new Uint32Array(fit(o.palette, 8)));
  const T = table(o.seed, Math.round(N * o.density)), P = T.P, C = p.C, L = p.L, W = p.w, c0 = K[3], c1 = K[5], c2 = K[7], hot = K[6], cool = K[4], lit = K[5];
  I[4] = p.tx; I[5] = p.ty; I[6] = p.ox; I[7] = p.oy; I[0] = Math.max(p.ox, p.tx - 160); I[1] = Math.min(p.ox + W, p.tx + 160); I[2] = Math.max(p.oy, p.ty - 170); I[3] = Math.min(p.oy + p.h, p.ty + 10); F[7] = p.lightK;
  for (let i = 0; i < T.n; i++) {
    const m = T.m[i], s = t / D * m + T.o[i], k = Math.floor(s), u = s - k, q = i * 32 + k % m;
    const end = Z0 + T.z[q] * (Z1 - Z0), y0 = -172 - LEN, y = y0 + (end - y0) * u, x = -166 + T.x[q] * 332 - (end - y) * S1;
    F[6] = 1; F[5] = 1; F[1] = x - UX * LEN; F[2] = y - UY * LEN; F[3] = x - UX * LEN * .45; F[4] = y - UY * LEN * .45; line(C, W, c0);
    F[5] = 0; F[1] = F[3]; F[2] = F[4]; F[3] = x - UX; F[4] = y - UY; line(C, W, c1); put(C, W, Math.floor(x), Math.floor(y), c2);
    F[1] = x; F[2] = y - 2; F[3] = 4; F[4] = .12; glow(L, W, lit);
    // yere varmış damlalar: taç ya da su birikintisinde halkalar
    const dur = D / m;
    for (let back = 1; back < 4; back++) {
      const age = u * dur + (back - 1) * dur; if (age > .7) break;
      const jq = i * 32 + wrap(k - back, m), z = Z0 + T.z[jq] * (Z1 - Z0), xp = -166 + T.x[jq] * 332, size = .6 + (z - Z0) / (Z1 - Z0) * (1 - .6); let pool = -1;
      for (let a = 0; a < 15; a += 3) if (xp >= P[a] + 2 && xp <= P[a + 1] - 2 && Math.abs(z - P[a + 2]) < 1.5) { pool = a; break; }
      const X = Math.round(xp);
      if (pool >= 0) { const y = P[pool + 2] | 0; if (age < .05) put(C, W, X, y, c2);
        for (let r = 0; r < 2; r++) { const v = (age - r * .16) / .5; if (v <= 0 || v >= 1) continue; const w = Math.round(1 + 7 * Math.sqrt(v)), c = v < .4 && !r ? hot : lit, n = v < .6 ? 2 : 1;
          for (let s = -1; s < 2; s += 2) for (let d = 0; d < n; d++) { const px = X + s * (w - d); if (px > P[pool] && px < P[pool + 1]) put(C, W, px, y, c); } } continue; }
      const v = age / (.22 + .14 * size), Z = Math.round(z), big = size > .5; if (v >= 1) continue;
      if (age < .1) { const up = age < .033 ? 1 : age < .067 ? 2 : 2 + (big ? 1 : 0); put(C, W, X, Z - 1, age < .05 ? WHITE : hot);
        for (let d = 1, e = Math.min(up, big ? 3 : 1); d <= e; d++) { const y = Z - 1 - (d > 1 ? d - 1 : 0), c = d === 1 ? hot : cool; put(C, W, X - d, y, c); put(C, W, X + d, y, c); } }
      if (v > .15) { const w = Math.round(1 + (1.5 + 3.5 * size) * Math.sqrt(v)), gap = v > .55 ? Math.max(0, w - 2) : -1; for (let d = -w; d <= w; d++) { const a = Math.abs(d); if (a > gap) put(C, W, X + d, Z, a >= w - 1 && v < .6 ? hot : cool); } }
      for (let d = 0; d < (big ? 2 : 1); d++) { const vx = (T.c[jq * 4 + d * 2] - .5) * 2 * (20 + 30 * size), vy = -(50 + T.c[jq * 4 + d * 2 + 1] * 60 * (.4 + size)), y = Z - 1 + vy * age + 475 * age * age; if (y < Z - .5 && age < .3) put(C, W, Math.floor(xp + vx * age), Math.floor(y), age < .1 ? WHITE : hot); }
      if (age < .1) { F[1] = xp; F[2] = z - 1; F[3] = 5; F[4] = .3 * (1 - age / .1); glow(L, W, lit); }
    }
  }
}
