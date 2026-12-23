// pixelfx köprüsü: pixelfx (MIT, patch-gg/pixelfx) efektlerini oyunun canvas'ına çizer.
// Her katman kendi pixelfx frame'ine çizilir, composite() ile şeffaf RGBA'ya çevrilip ana canvas'a bindirilir.
import { createFrame, clearFrame, createFx, Painter } from '../vendor/pixelfx/core/index.js';
import * as brazier from '../vendor/pixelfx/fx/fire/brazier.js';
import * as parry from '../vendor/pixelfx/fx/impacts/parry.js';
import * as hitSpark from '../vendor/pixelfx/fx/impacts/hit-spark.js';
import * as critHit from '../vendor/pixelfx/fx/impacts/crit-hit.js';
import * as bluntHit from '../vendor/pixelfx/fx/impacts/blunt-hit.js';
import * as bird from '../vendor/pixelfx/fx/critters/bird.js';
import * as rays from '../fx/arena-rays.js';
import * as aurora from '../fx/arena-aurora.js';
import * as campfire from '../vendor/pixelfx/fx/fire/campfire.js';
import * as torch from '../vendor/pixelfx/fx/fire/torch.js';
import * as candle from '../vendor/pixelfx/fx/fire/candle.js';
import * as snow from '../vendor/pixelfx/fx/weather/snow.js';
import * as blossoms from '../vendor/pixelfx/fx/weather/cherry-blossoms.js';
import * as rain from './rain.js';
import * as fireflies from '../vendor/pixelfx/fx/weather/fireflies.js';
import * as burning from '../vendor/pixelfx/fx/status/burning.js';
import * as groundSlam from '../vendor/pixelfx/fx/impacts/ground-slam.js';

import * as landing from '../vendor/pixelfx/fx/impacts/heavy-landing.js';
import * as alert from '../vendor/pixelfx/fx/ui/exclamation.js';
import * as fog from '../vendor/pixelfx/fx/weather/fog.js';
import * as blizzard from '../vendor/pixelfx/fx/weather/blizzard.js';
import * as leaves from '../vendor/pixelfx/fx/weather/falling-leaves.js';
export const FX = { fog, blizzard, leaves, alert, landing, brazier, parry, hitSpark, critHit, bluntHit, bird, rays, aurora, campfire, torch, candle, snow, blossoms, rain, fireflies, burning, groundSlam };

// Arena paletleri: efektlerin renklerini gün batımına ve kana göre ayarla
export const PAL = {
  blood: ['#1a0306', '#3d070d', '#6e0c14', '#a3141c', '#d22a24', '#ff6a3a', '#ffd0a0', '#ffffff'],
  bloodSpark: ['#2a0508', '#6e0c14', '#b3201c', '#f05a2a', '#ffb060', '#fff0c0', '#ffffff'],
  sand: ['#2a1a12', '#5a3c28', '#8a6646', '#b8946a', '#dcc29a', '#f2e2c4', '#ffffff'],
  sunset: ['#1a0c06', '#4a2410', '#8a4a1c', '#d08a3c', '#f6c070', '#fff0c8', '#ffffff'],
  pigeon: ['#0e0c14', '#2a2632', '#4a4452', '#6e6676', '#948c9a', '#c4bcc6', '#efe8ee'],
};

// pixelfx composite()'in hızlısı: boş satırlar atlanır, tek yazışta 32 bit. Dolu dikdörtgeni döndürür (boşsa null).
const LE = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1;
export function blend(f, out) {
  const { w, h, color: C, light: L } = f; let x0 = w, x1 = -1, y0 = -1, y1 = -1;
  for (let y = 0, i = 0; y < h; y++) {
    let a = -1, b = 0;
    for (let x = 0; x < w; x++, i++) {
      const c = C[i], l = L[i] & 0xffffff;
      if (!l) { out[i] = c >>> 24 ? c : 0; if (!(c >>> 24)) continue; }
      else {
        let r = c & 255, g = (c >>> 8) & 255, u = (c >>> 16) & 255, k = c >>> 24;
        const lr = l & 255, lg = (l >>> 8) & 255, lb = l >>> 16;
        if (k < 255) {
          const p = k / 255, q = Math.max(k, lr, lg, lb), n = 255 / q;
          r = (r * p + lr) * n; g = (g * p + lg) * n; u = (u * p + lb) * n; k = q;
        } else { r += lr; g += lg; u += lb; }
        out[i] = ((k << 24) | ((u > 255 ? 255 : u) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
      }
      if (a < 0) a = x; b = x;
    }
    if (a >= 0) { if (y0 < 0) y0 = y; y1 = y; if (a < x0) x0 = a; if (b > x1) x1 = b; }
  }
  return y0 < 0 ? null : [x0, y0, x1 + 1, y1 + 1];
}
if (!LE) console.warn('fx: big-endian');

// Ateşler (mangal, kamp ateşi, meşale, mum) saf döngüdür: her tür bir kez kare kare çizilip saklanır, sonra resim olarak
// basılır. Aynı türden ateşler farklı fazdan başladığı için eş zamanlı oynamaz.
// Şerit dolarken hazır kareler ileri geri oynatılır, ayrıca canlı çizilmez. Kuş da saf döngüdür: tek yön hazırlanır, ters uçan aynalanır; şeridi dolana kadar canlı çizilir.
const FIRES = new Set([brazier, campfire, torch, candle].map(m => m.meta)), FIRE_HZ = 20, BIRD = bird.meta, BANG = alert.meta, PAD = 24, strips = new Map(), birds = new Map();
// Ünlem tek seferliktir: baştan sona bir kez oynar, konumu dövüşçüyle birlikte kayar.
let bang = null;
function fireStrip(mod, o) {
  if (mod.meta === BANG) { if (!bang) { const [w, h] = BANG.size, [ox, oy] = BANG.origin, f = createFrame(w + PAD * 2, h + PAD * 2), img = new ImageData(f.w, f.h);
    bang = { fx: createFx(mod, { ...o, x: ox + PAD, y: oy + PAD }), f, img, px: new Uint32Array(img.data.buffer), ox: ox + PAD, oy: oy + PAD, hz: 30, wait: true, once: true, n: Math.round(BANG.duration * 30), frames: [] }; } return bang; }
  const isBird = mod.meta === BIRD, S0 = isBird && birds.get(o.palette); if (S0) return S0; if (!isBird && (!FIRES.has(mod.meta) || o.flip) || o.angle) return null; const hz = FIRE_HZ; if (isBird) o = { palette: o.palette };
  const key = mod.meta.name + JSON.stringify({ ...o, x: 0, y: 0, seed: 0 });
  if (!strips.has(key)) {
    const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin, f = createFrame(w + PAD * 2, h + PAD * 2), img = new ImageData(f.w, f.h);
    strips.set(key, { fx: createFx(mod, { ...o, x: ox + PAD, y: oy + PAD, seed: 7 }), f, img, px: new Uint32Array(img.data.buffer), ox: ox + PAD, oy: oy + PAD, hz, wait: isBird, n: Math.round(mod.meta.duration * hz), frames: [] });
  }
  if (isBird) birds.set(o.palette, strips.get(key)); return strips.get(key);
}
function bakeFire(S) {
  if (S.frames.length >= S.n) return;
  clearFrame(S.f); S.fx.draw(S.f); const b = blend(S.f, S.px); S.fx.update(1 / S.hz);
  if (!b) { S.frames.push(null); return; }
  const c = document.createElement('canvas'); c.width = b[2] - b[0]; c.height = b[3] - b[1]; c.getContext('2d').putImageData(S.img, -b[0], -b[1]);
  S.frames.push({ c, dx: b[0] - S.ox, dy: b[1] - S.oy }); if (S.frames.length >= S.n) S.f = S.img = S.px = null;
}

export class FxLayer {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.frame = createFrame(w, h);
    this.img = new ImageData(w, h); this.px = new Uint32Array(this.img.data.buffer);
    this.main = this.surface(); this.canvas = this.main.canvas;
    this.cache = {};                                   // katman adı -> { yüzey, kamera, yaş }
    this.list = []; this.fresh = 0; this.queue = []; this.beat = 0;
  }
  // şeridi önceden hazırla: ateşler bittikten sonra kare kare dolar (kuş gökyüzüne çıkmadan hazır olsun)
  warm(mod, o) { const S = fireStrip(mod, o); if (S && !full(S)) this.queue.push(S); }
  surface() {
    const canvas = document.createElement('canvas'); canvas.width = this.w; canvas.height = this.h;
    return { canvas, g: canvas.getContext('2d'), box: null, cam: 0, seen: -1 };
  }
  spawn(mod, o) { const S = fireStrip(mod, o || {}), fx = createFx(S?.once && full(S) ? { meta: mod.meta } : mod, o);
    if (S) { fx.strip = S; const stop = fx.stop; fx.stop = () => { fx.out ??= fx.t; stop(); }; }
    fx.spec = o; this.list.push(fx); this.fresh++; return fx; }
  update(dt) {
    for (const fx of this.list) fx.update(dt);
    if (this.list.some(fx => fx.done())) this.list = this.list.filter(fx => !fx.done());
  }
  clear() { this.list.length = 0; this.fresh++; }
  paint(S, cam, layer) {
    const f = this.frame; f.ox = Math.round(cam); f.oy = 0; let live = 0;
    for (const fx of this.list) if (!ready(fx) && !(fx.strip && layer === 'back')) { if (!live++) clearFrame(f); fx.draw(f, layer); }
    const b = live ? blend(f, this.px) : null, o = S.box;
    if (o) S.g.clearRect(o[0], o[1], o[2] - o[0], o[3] - o[1]);
    if (b) S.g.putImageData(this.img, 0, 0, b[0], b[1], b[2] - b[0], b[3] - b[1]);
    S.box = b; S.cam = f.ox; S.seen = this.fresh; S.n = this.list.length;
  }
  // sadece kendi canvas'ına çiz (ör. saniyede 10 kez güncellenen ışık huzmeleri)
  renderTo(cam = 0, layer) { this.paint(this.main, cam, layer); return this.canvas; }
  fires(ctx, cam) {
    // en boş şerit önce dolar: her ateşin ilk karesi hemen hazır olur, hiçbiri canlı çizilmez
    let next = null; for (const fx of this.list) if (fx.strip && !full(fx.strip) && (!next || fx.strip.frames.length < next.strip.frames.length)) next = fx; if (next) { bakeFire(next.strip); if (next.strip.wait && full(next.strip) || next.strip.frames.length === 1) this.fresh++; } else if (this.queue.length && ++this.beat % 4 === 0) { bakeFire(this.queue[0]); if (full(this.queue[0])) { this.queue.shift(); this.fresh++; } }
    for (const fx of this.list) {
      if (!ready(fx)) continue;
      const S = fx.strip, o = fx.options, k = S.once ? Math.min(S.n - 1, Math.floor(fx.t * S.hz + .01)) : Math.floor((fx.t + (o.seed || 0) * .37) * S.hz), N = S.frames.length, m = Math.max(1, N * 2 - 2), j = N >= S.n ? k % S.n : k % m, q = S.frames[j < N ? j : m - j]; if (!q) continue;
      const x = Math.round(o.x) + (o.flip ? -q.dx - q.c.width : q.dx) - cam; if (x > this.w || x + q.c.width < 0) continue;
      const a = fx.out == null ? 1 : Math.max(0, 1 - (fx.t - fx.out) / .3); if (a < 1) { ctx.save(); ctx.globalAlpha *= a; }
      if (o.flip) { ctx.save(); ctx.translate(x + q.c.width, 0); ctx.scale(-1, 1); ctx.drawImage(q.c, 0, Math.round(o.y) + q.dy); ctx.restore(); } else ctx.drawImage(q.c, x, Math.round(o.y) + q.dy);
      if (a < 1) ctx.restore();
    }
  }
  // world → ekran. due=false ise son çizilen kare kameraya göre kaydırılıp yeniden kullanılır
  // (efektler 30 fps'e göre tasarlı); yeni efekt doğunca beklemeden tazelenir.
  render(ctx, cam, layer, due = true) {
    if (layer !== 'back') this.fires(ctx, Math.round(cam));
    const S = this.cache[layer || 'all'] ||= this.surface();
    if (due || S.seen !== this.fresh) this.paint(S, cam, layer);
    const b = S.box; if (!b) return;
    ctx.drawImage(S.canvas, b[0], b[1], b[2] - b[0], b[3] - b[1], b[0] + S.cam - Math.round(cam), b[1], b[2] - b[0], b[3] - b[1]);
  }
}

// Tam ekran döngüler (ışık huzmesi, kutup ışığı) her karede hesaplanmaz: dövüş öncesi tanıtım sürerken kare kare bir kez
// çizilir, sonra şerit gibi oynatılır. Kareler çizimden artan zamanda hazırlanır: main.js frame() sonunda LoopStrip.idle().
const full = S => S.frames.length >= S.n, ready = fx => !!fx.strip && (fx.strip.wait ? full(fx.strip) : fx.strip.frames.length > 0);
let starved = 0, rest = 0;
// Kareleri arka planda çizen işçi (bake-worker.js). Kurulamazsa veya hata verirse kareler eskisi gibi burada hazırlanır.
let worker = null; const waiting = new Map(); let keys = 0;
try {
  if (typeof document !== 'undefined') {
    worker = new Worker(new URL('./bake-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const S = waiting.get(data.key); waiting.delete(data.key); S?.take(data); };
    worker.onerror = e => { console.warn('bake-worker', e.message || e); worker = null; waiting.clear(); };
  }
} catch { worker = null; }
export class LoopStrip {
  // loops: hazırlanacak döngüler, spent: bu karede harcanan ms. Yüklü karede beklenir ama en çok 12 kare
  // (döngü saniyede 8 kare oynar, hazırlık geride kalmaz). Bir çağrıda en fazla bir kare hazırlanır.
  static idle(loops, spent) {
    if (worker) { for (const l of loops) if (l && !l.done && l.mod && !waiting.has(l.key)) l.ask(); return; }
    const S = loops.filter(l => l && l.frames.length < l.n).sort((a, b) => a.frames.length - b.frames.length)[0]; if (!S) return;
    while (S.lag > 0) { S.fx.update(1 / S.hz); S.lag--; }   // işçi yarıda kaldıysa efekt onun bıraktığı ana gelir
    if (--rest > 0 || spent > 4.5 && ++starved < 12) return; starved = 0;
    // bilgisayar meşgulse tek hazırlık bile bir kareyi yer: pahalı çıkarsa araya boş kare koy, hesabı ve çizimi ayrı karelere böl
    const t = performance.now(); if (S.frames.length && !S.half) { S.fx.update(1 / S.hz); S.half = true; } else S.bake(); rest = Math.min(6, Math.ceil((performance.now() - t) / 4));
  }
  get done() { return this.frames.length >= this.n; }
  bake() {
    if (this.frames.length && !this.half) this.fx.update(1 / this.hz); this.half = false;
    this.L.main = this.L.surface(); this.L.renderTo(0); this.frames.push(this.L.main.canvas);
  }
  ask() { waiting.set(this.key, this); worker.postMessage({ key: this.key, mod: this.mod, spec: this.fx.spec, w: this.L.w, h: this.L.h, hz: this.hz, n: this.n, i: this.frames.length }); }
  take({ i, buf }) {
    if (i !== this.frames.length) return;
    const c = document.createElement('canvas'); c.width = this.L.w; c.height = this.L.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf), c.width, c.height), 0, 0); this.frames.push(c); this.lag++;
  }
  constructor(L, hz = 8) { this.key = ++keys; this.lag = 0; this.mod = Object.keys(FX).find(k => FX[k].meta === L.list[0].meta); this.L = L; this.fx = L.list[0]; this.hz = hz; this.n = Math.round(this.fx.meta.duration * hz); this.frames = []; this.i = 0; this.t = 0; }
  at(tick) {
    const F = this.frames; if (!F.length) this.bake();
    if (tick < this.t || tick - this.t >= 60 / this.hz) { this.t = tick; this.i++; if (this.i >= F.length) this.i = F.length < this.n ? F.length - 1 : 0; }
    return F[this.i];
  }
}

// Painter'ın iki dolgu şekli, aynı sonuç: şeklin dışında kalan piksel için işlev çağrılmaz (vuruş tozu ve taşları her karede yüzlerce KB çöp bırakıyordu)
const val = (v, a, b) => typeof v === 'function' ? v(a, b) : v, slow = { disc: Painter.prototype.disc, poly: Painter.prototype.poly };
Painter.prototype.disc = function (cx, cy, r, c, a) {
  if (this.sn !== 0 || r < .5) return slow.disc.call(this, cx, cy, r, c, a);
  const { tx, ty, fx, ox, oy } = this, mx = tx + cx * fx, x0 = Math.max(Math.floor(mx - r), ox), x1 = Math.min(Math.ceil(mx + r), ox + this.w - 1), y0 = Math.max(Math.floor(ty + (cy - r)), oy), y1 = Math.min(Math.ceil(ty + (cy + r)), oy + this.h - 1), fc = typeof c === 'function', fa = typeof a === 'function';
  for (let sy = y0; sy <= y1; sy++) for (let sx = x0; sx <= x1; sx++) {
    const dx = (sx + .5 - tx) * fx - cx, dy = sy + .5 - ty - cy, d2 = dx * dx + dy * dy; if (d2 > r * r) continue;
    if (!fc && !fa) { this.blendPx(sx, sy, c, a); continue; } const d = Math.sqrt(d2) / r, g = Math.atan2(dy, dx); this.blendPx(sx, sy, val(c, d, g), val(a, d, g));
  }
};
let PX = new Float64Array(64), PY = new Float64Array(64);
Painter.prototype.poly = function (pts, c, a = 1) {
  const n = pts.length; if (this.sn !== 0 || n > 64) return slow.poly.call(this, pts, c, a);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < n; i++) { const x = PX[i] = pts[i][0], y = PY[i] = pts[i][1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const { tx, ty, fx, ox, oy } = this, ax = tx + x0 * fx, bx = tx + x1 * fx, X0 = Math.max(Math.floor(Math.min(ax, bx)), ox), X1 = Math.min(Math.ceil(Math.max(ax, bx)), ox + this.w - 1), Y0 = Math.max(Math.floor(ty + y0), oy), Y1 = Math.min(Math.ceil(ty + y1), oy + this.h - 1);
  for (let sy = Y0; sy <= Y1; sy++) for (let sx = X0; sx <= X1; sx++) {
    const x = (sx + .5 - tx) * fx, y = sy + .5 - ty; let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) if (PY[i] > y !== PY[j] > y && x < (PX[j] - PX[i]) * (y - PY[i]) / (PY[j] - PY[i]) + PX[i]) inside = !inside;
    if (inside) this.put(sx, sy, val(c, x, y), val(a, x, y));
  }
};
