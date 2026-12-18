// Arena — 2D pixel art 1v1 düello. pixelfx (efektler), earshot + sfxwright (sesler), opengame (oyun hissi kuralları,
// tuning.json ve window.__omGame test kancası sözleşmesi) ile.
import { SFX } from './audio.js';
import { FX, PAL, FxLayer } from './fx.js';

// Oyun hissi ayarları: opengame game-feel tablosuna göre (orta vuruş 45–70 ms donma / 0.25–0.45 travma,
// ağır 80–120 ms / 0.55–0.85). tuning.json yüklenirse üzerine yazar.
const TUNE = { hitstopLightMs: 65, hitstopHeavyMs: 115, hitstopBlockMs: 55, hitstopKoMs: 170, shakeMax: 11, shakeScale: 1.35, kick: 5, traumaDecay: 1.5, animFps: 15, rays: 1 };
fetch('./tuning.json').then(r => r.ok ? r.json() : null).then(j => { if (j && j.values) for (const v of j.values) if (v.id in TUNE) TUNE[v.id] = v.value; }).catch(() => {});
const msF = ms => Math.round(ms / (1000 / 60));
// ============================================================
//  Sabitler & yardımcılar
// ============================================================
const W = 480, H = 270, WW = 720, GROUND = 242, DEG = Math.PI / 180; // W/H: ekran, WW: arena genişliği
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const R = Math.round;

function fit() {
  const s = Math.max(1, Math.floor(Math.min(innerWidth / W, (innerHeight - 60) / H)));
  cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
}
addEventListener('resize', fit); fit();

function mkCanvas(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }

// ---------- disk fırça (yuvarlak pixel uçlar) ----------
const BRUSH = {};
function brush(d) {
  if (BRUSH[d]) return BRUSH[d];
  const rows = [], r = d / 2;
  for (let y = 0; y < d; y++) {
    let x0 = -1, x1 = -1;
    for (let x = 0; x < d; x++) {
      const dx = x + 0.5 - r, dy = y + 0.5 - r;
      if (dx * dx + dy * dy <= r * r + 0.3) { if (x0 < 0) x0 = x; x1 = x; }
    }
    if (x0 >= 0) rows.push([y - Math.floor(r), x0 - Math.floor(r), x1 - x0 + 1]);
  }
  return BRUSH[d] = rows;
}
function dot(g, x, y, d, c) {
  g.fillStyle = c; x = R(x); y = R(y);
  if (d <= 1) { g.fillRect(x, y, 1, 1); return; }
  for (const [dy, dx, w] of brush(d)) g.fillRect(x + dx, y + dy, w, 1);
}
function seg(g, a, b, d, c) {
  const dx = b.x - a.x, dy = b.y - a.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
  g.fillStyle = c;
  const rows = d <= 1 ? [[0, 0, 1]] : brush(d);
  for (let i = 0; i <= n; i++) {
    const x = R(a.x + dx * i / n), y = R(a.y + dy * i / n);
    for (const [ry, rx, w] of rows) g.fillRect(x + rx, y + ry, w, 1);
  }
}
const OUT = '#1d120c';
function limb(g, a, b, d, c) { seg(g, a, b, d + 2, OUT); seg(g, a, b, d, c); }
function poly(g, pts, c) {
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  g.fillStyle = c;
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const xs = [], yy = y + 0.5;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a.y <= yy && b.y > yy) || (b.y <= yy && a.y > yy)) xs.push(a.x + (yy - a.y) / (b.y - a.y) * (b.x - a.x));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) { const xa = R(xs[i]), xb = R(xs[i + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); }
  }
}
function polyOut(g, pts, c) { poly(g, pts, c); for (let i = 0; i < pts.length; i++) seg(g, pts[i], pts[(i + 1) % pts.length], 1, OUT); }

// ---------- 3x5 pixel font ----------
const GL = {
  A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
  G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',
  M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',
  S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',
  Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110',
  '4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',
  '!':'010010010000010','.':'000000000000010','-':'000000111000000','/':'001001010100100',':':'000010000010000',' ':'000000000000000'
};
function textW(s, sc) { return s.length * 4 * sc - sc; }
function text(s, x, y, sc = 1, c = '#fff', sh = OUT, align = 'l') {
  s = s.toUpperCase();
  if (align === 'c') x -= textW(s, sc) / 2; else if (align === 'r') x -= textW(s, sc);
  x = R(x); y = R(y);
  for (const pass of sh ? [1, 0] : [0]) {
    ctx.fillStyle = pass ? sh : c;
    const o = pass ? Math.min(sc, 2) : 0;
    for (let i = 0; i < s.length; i++) {
      const gl = GL[s[i]] || GL[' '];
      for (let k = 0; k < 15; k++) if (gl[k] === '1') ctx.fillRect(x + i * 4 * sc + (k % 3) * sc + o, y + ((k / 3) | 0) * sc + o, sc, sc);
    }
  }
}

// ============================================================
//  Ses (WebAudio ile kod içinde üretilen efektler)
// ============================================================
// ============================================================
//  Dünya: gün batımında Kolezyum — parallax katmanlar
//  p = kamera ile kayma oranı (0 sabit, 1 dünya, >1 ön plan)
// ============================================================
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, k) { const A = hex2rgb(a), B = hex2rgb(b); return '#' + A.map((v, i) => R(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
const HAZE = '#e9b98a', SHADE = '#3e2f3a';

function layer(p, h = H) { const w = Math.ceil(W + (WW - W) * p) + 2; const [c, g] = mkCanvas(w, h); return { c, g, p, w }; }
let LSKY, LFAR, LSTAND, LARENA, LAWN, LFORE;
const [decals, dcx] = mkCanvas(WW, H);
let crowd = [], braziers = [], banners = [];

function gradBands(g, x0, y0, w, h, cols) {
  for (let y = 0; y < h; y++) {
    const t = y / h * (cols.length - 1), i = Math.floor(t), fr = t - i;
    for (let x = 0; x < w; x++) { g.fillStyle = cols[Math.min(cols.length - 1, i + (fr > bay(x, y) ? 1 : 0))]; g.fillRect(x0 + x, y0 + y, 1, 1); }
  }
}

function romeSky() {
  const g = LSKY.g;
  gradBands(g, 0, 0, LSKY.w, 110, ['#2c3e63', '#3d5378', '#5a6a8a', '#8a7f8e', '#c08f7f', '#e3a678', '#f2c48a', '#f8dba2']);
  // güneş + hale (sol, düşük)
  const sx = 92, sy = 46;
  for (let r = 34; r > 0; r--) {
    const k = 1 - r / 34, col = r < 7 ? '#fff6dc' : r < 10 ? '#ffe7b0' : mix('#f8dba2', '#ffe9b8', k);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y); if (d > r || d < r - 1.2) continue;
      if (r > 10 && bay(sx + x, sy + y) > k * 0.9) continue;
      g.fillStyle = col; g.fillRect(sx + x, sy + y, 1, 1);
    }
  }
  // bulutlar (alt kenarları turuncu)
  for (const [cx, cy, n] of [[140, 22, 9], [260, 14, 6], [380, 30, 11], [470, 18, 5], [40, 30, 5]]) {
    for (let i = 0; i < n; i++) { const x = cx + i * 6 + rnd(-2, 2), y = cy + rnd(-2, 2); dot(g, x, y + 2, R(rnd(6, 9)), '#e7a27e'); dot(g, x, y, R(rnd(5, 8)), '#f0c6a0'); dot(g, x - 1, y - 2, 4, '#f8dcc0'); }
  }
  // uzak kuşlar
  for (let i = 0; i < 6; i++) { const x = R(rnd(150, 450)), y = R(rnd(10, 45)); g.fillStyle = '#4a4560'; g.fillRect(x, y, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x - 1, y - 1, 1, 1); }
}

function romeFar() {
  // karşı taraftaki dış duvar: pusla soluklaşmış
  const g = LFAR.g, w = LFAR.w, k = 0.45;
  const st = mix('#c9ad86', HAZE, k), stD = mix('#9c8264', HAZE, k), stDD = mix('#6e5946', HAZE, k * 0.8), stL = mix('#e8cfa3', HAZE, k * 0.6);
  g.fillStyle = st; g.fillRect(0, 60, w, 46);
  g.fillStyle = stL; g.fillRect(0, 60, w, 1); g.fillStyle = stD; g.fillRect(0, 66, w, 1); g.fillRect(0, 84, w, 1); g.fillRect(0, 104, w, 2);
  for (let x = 6; x < w; x += 14) { g.fillStyle = stDD; g.fillRect(x, 62, 3, 3); }
  for (let x = 0; x < w; x += 12) {
    g.fillStyle = stDD; g.fillRect(x + 4, 70, 6, 12); g.fillRect(x + 5, 69, 4, 1);
    g.fillStyle = mix('#f2b070', HAZE, 0.2); g.fillRect(x + 7, 72, 2, 6);  // arkadan gün ışığı
    g.fillStyle = stDD; g.fillRect(x + 4, 88, 6, 14); g.fillRect(x + 5, 87, 4, 1);
  }
  // güneşe bakan sol kenarlarda parlama
  for (let x = 0; x < w; x += 12) { g.fillStyle = stL; g.fillRect(x + 3, 69, 1, 13); g.fillRect(x + 3, 87, 1, 15); }
  // velarium direkleri
  for (let x = 8; x < w; x += 30) { g.fillStyle = mix('#5a4636', HAZE, 0.35); g.fillRect(x, 42, 1, 19); g.fillStyle = mix('#a3342b', HAZE, 0.4); g.fillRect(x + 1, 43, 5, 3); }
}

function romeStands() {
  const g = LSTAND.g, w = LSTAND.w, top = 104;
  // arka revak (sütunlu galeri)
  g.fillStyle = '#a58a69'; g.fillRect(0, top, w, 12);
  g.fillStyle = '#c9ae86'; g.fillRect(0, top, w, 2);
  for (let x = 0; x < w; x += 9) { g.fillStyle = '#d9c09a'; g.fillRect(x, top + 2, 2, 10); g.fillStyle = '#6a5048'; g.fillRect(x + 2, top + 3, 7, 9); g.fillStyle = '#8a6a58'; g.fillRect(x + 2, top + 3, 7, 1); }
  // basamaklar
  const rows = 10, rh = 7, y0 = top + 12;
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * rh;
    g.fillStyle = r % 2 ? '#b89e78' : '#b19673'; g.fillRect(0, y, w, rh);
    g.fillStyle = '#d6bf98'; g.fillRect(0, y, w, 1);
    g.fillStyle = '#866d52'; g.fillRect(0, y + rh - 1, w, 1);
  }
  const bottom = y0 + rows * rh; // ~187
  // merdivenler
  for (let x = 40; x < w; x += 150) { g.fillStyle = '#ccb38c'; g.fillRect(x, y0, 6, bottom - y0); for (let y = y0; y < bottom; y += 2) { g.fillStyle = '#a38a68'; g.fillRect(x, y, 6, 1); } }
  // imparator locası (dünya merkezi 360 → bu katmanda)
  const cx = R(360 * 0.6 + (W / 2) * 0.4);
  g.fillStyle = '#efe4c9'; g.fillRect(cx - 28, bottom - 34, 56, 34);
  g.fillStyle = '#5c2361'; g.fillRect(cx - 32, bottom - 40, 64, 7); g.fillStyle = '#7d3784'; g.fillRect(cx - 32, bottom - 40, 64, 2);
  for (let x = cx - 31; x < cx + 32; x += 3) { g.fillStyle = '#d9b55a'; g.fillRect(x, bottom - 33, 1, 2); }
  for (const x of [cx - 26, cx - 2, cx + 22]) { g.fillStyle = '#fbf3e0'; g.fillRect(x, bottom - 33, 3, 33); g.fillStyle = '#c4b393'; g.fillRect(x + 2, bottom - 33, 1, 33); }
  g.fillStyle = '#3a2620'; g.fillRect(cx - 22, bottom - 28, 18, 28); g.fillRect(cx + 2, bottom - 28, 18, 28);
  // imparator + muhafızlar
  dot(g, cx - 12, bottom - 16, 3, '#d9a77c'); g.fillStyle = '#7d3784'; g.fillRect(cx - 14, bottom - 14, 5, 8); g.fillStyle = '#d9b55a'; g.fillRect(cx - 13, bottom - 19, 3, 1);
  for (const x of [cx + 6, cx + 14]) { dot(g, x, bottom - 17, 3, '#c9a04a'); g.fillStyle = '#8e2f25'; g.fillRect(x - 2, bottom - 15, 4, 9); g.fillStyle = '#5a4636'; g.fillRect(x + 2, bottom - 24, 1, 18); }
  // velarium gölgesi: üst sıralar gölgede (çapraz sınır)
  LSTAND.shadeY = x => top + 26 + x * 0.05;
  for (let x = 0; x < w; x++) {
    const sy = LSTAND.shadeY(x);
    for (let y = top; y < sy; y++) { if (bay(x, y) < 0.55 + (y > sy - 4 ? (sy - y) * 0.1 - 0.4 : 0)) { g.fillStyle = 'rgba(40,24,60,0.4)'; g.fillRect(x, y, 1, 1); } }
  }
  // seyirciler: her biri 3 pozlu küçük sprite (oturur / tek kol / iki kol + bez sallar), atlasa bir kez çizilir
  const cloth = ['#efe7d6', '#e6dcc6', '#a3342b', '#3f5f86', '#7d5a3a', '#6b8f4e', '#d9a441', '#8b4a7d', '#efe7d6', '#dcd2bd', '#5a3a2a', '#b85a2a', '#2f5d6a'];
  const skin = ['#c88a5c', '#a86f45', '#e0a77a', '#8a5634', '#d69a6b', '#b97d52'];
  const hair = ['#2a1a12', '#3a2416', '#1c1410', '#5a3a22', '#7a5a3a', '#8a8680', '#2a1a12', '#c8a060'];
  const rag = ['#f2ead8', '#c9302a', '#e8b84a', '#3f6fa6'];
  const people = [];
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * rh + rh - 1, small = r < 3, step = small ? 3 : 4;
    for (let x = 1; x < w - 4; x += step) {
      if ((x + 150 - 40) % 150 < 8) continue;
      if (x > cx - 34 && x < cx + 34 && y > bottom - 42) continue;
      if (Math.random() < 0.08) continue;
      const shaded = y < LSTAND.shadeY(x), haze = 0.12 + (rows - r) * 0.025;
      const tone = c => shaded ? mix(mix(c, HAZE, haze), SHADE, 0.36) : mix(c, '#f5c98f', haze * 0.8);
      const cl = pick(cloth);
      people.push({ x: x + (Math.random() < 0.5 ? 0 : 1), y, small, shaded,
        c: tone(cl), cD: tone(mix(cl, '#2a1a20', 0.32)), cL: tone(mix(cl, '#fff4dc', 0.3)), s: tone(pick(skin)), sD: tone(mix(pick(skin), '#2a1a20', 0.25)),
        h: tone(pick(hair)), hat: !small && Math.random() < 0.08 ? tone('#c8a860') : null, rag: Math.random() < 0.18 ? tone(pick(rag)) : null,
        toga: cl === '#efe7d6' || cl === '#e6dcc6', ph: rnd(0, 6.28), sp: rnd(0.12, 0.3), left: Math.random() < 0.5 });
    }
  }
  const CW = 7, CH = 13, PER = 90;
  const [atlas, ag] = mkCanvas(CW * 3 * PER, CH * Math.ceil(people.length / PER));
  people.forEach((p, i) => {
    const ax = (i % PER) * CW * 3, ay = ((i / PER) | 0) * CH, bx = 1, by = CH - 1; // sprite tabanı
    for (let f = 0; f < 3; f++) {
      const ox = ax + f * CW + bx, oy = ay + by - (f ? 1 : 0), px = (x, y, c) => { ag.fillStyle = c; ag.fillRect(ox + x, oy + y, 1, 1); };
      if (p.small) {
        // 2 px geniş küçük figür
        px(1, -4, p.h); px(2, -4, p.h); px(1, -3, p.s); px(2, -3, p.sD);
        for (let y = -2; y <= 0; y++) { px(1, y, p.c); px(2, y, p.cD); }
        if (f >= 1) { px(p.left ? 0 : 3, -4, p.s); px(p.left ? 0 : 3, -3, p.s); }
        if (f === 2) { px(p.left ? 3 : 0, -4, p.s); px(p.left ? 3 : 0, -3, p.s); }
      } else {
        // 4 px geniş: saç/şapka, yüz, omuzlar, gövde, kollar
        if (p.hat) { for (let x = 0; x < 5; x++) px(x, -8, p.hat); px(1, -9, p.hat); px(2, -9, p.hat); px(3, -9, p.hat); }
        else { px(1, -8, p.h); px(2, -8, p.h); px(3, -8, p.h); px(1, -7, p.h); }
        px(2, -7, p.s); px(3, -7, p.sD); px(1, -6, p.s); px(2, -6, p.s); px(3, -6, p.sD);
        for (let y = -5; y <= 0; y++) { px(0, y, y === -5 ? p.cL : p.c); px(1, y, p.cL); px(2, y, p.c); px(3, y, p.cD); }
        if (p.toga) { px(2, -4, p.cD); px(1, -3, p.cD); px(0, -2, p.cD); } // toga kıvrımı
        const A = p.left ? -1 : 4, B = p.left ? 4 : -1;
        if (f === 0) { px(A < 0 ? 0 : 3, -2, p.s); }
        if (f >= 1) { px(A, -6, p.s); px(A, -7, p.s); px(A, -8, p.s); px(A, -9, p.sD); }
        if (f === 2) {
          px(B, -6, p.s); px(B, -7, p.s); px(B, -8, p.s);
          if (p.rag) { px(B, -10, p.rag); px(B - (p.left ? -1 : 1), -10, p.rag); px(B, -11, p.rag); px(B - (p.left ? -1 : 1), -11, p.rag); }
          else px(B, -9, p.sD);
        }
      }
    }
    p.ax = ax; p.ay = ay;
  });
  LSTAND.emp = { x: cx - 12, y: bottom - 15 };
  LSTAND.atlas = atlas; LSTAND.CW = CW; LSTAND.CH = CH;
  crowd.push(...people);
}

function romeArena() {
  const g = LARENA.g, w = WW, wallTop = 186, wallBot = 212;
  // podyum duvarı (mermer)
  g.fillStyle = '#e4d6b8'; g.fillRect(0, wallTop, w, wallBot - wallTop);
  g.fillStyle = '#fbf2dc'; g.fillRect(0, wallTop, w, 2);
  g.fillStyle = '#c4b291'; g.fillRect(0, wallTop + 2, w, 1);
  g.fillStyle = '#a8956f'; g.fillRect(0, wallBot - 2, w, 2);
  for (let x = 8; x < w; x += 46) {
    if (x > 318 && x < 402) continue;
    g.fillStyle = '#7e2a22'; g.fillRect(x, wallTop + 6, 32, 15);
    g.fillStyle = '#a63f33'; g.fillRect(x + 1, wallTop + 7, 30, 1);
    g.fillStyle = '#d8b25e'; g.fillRect(x + 3, wallTop + 9, 26, 1); g.fillRect(x + 3, wallTop + 17, 26, 1);
    g.fillStyle = '#5e1e18'; g.fillRect(x, wallTop + 20, 32, 1);
    // panel içinde silik figür (fresk)
    g.fillStyle = '#c45a46'; g.fillRect(x + 14, wallTop + 11, 2, 5); g.fillRect(x + 12, wallTop + 12, 6, 1);
  }
  // büyük kapı (porta)
  const gx = 334;
  g.fillStyle = '#1e1612'; g.fillRect(gx, wallTop - 2, 52, wallBot - wallTop + 2);
  for (let i = 0; i < 6; i++) g.fillRect(gx + 4 + i, wallTop - 3 - i, 44 - i * 2, 1);
  g.fillStyle = '#c9ae86'; g.fillRect(gx - 3, wallTop - 10, 3, 36); g.fillRect(gx + 52, wallTop - 10, 3, 36);
  for (let x = gx + 3; x < gx + 50; x += 5) { g.fillStyle = '#4f4034'; g.fillRect(x, wallTop - 4, 2, 30); g.fillStyle = '#6b5846'; g.fillRect(x, wallTop - 4, 1, 30); }
  g.fillStyle = '#4f4034'; g.fillRect(gx, wallTop + 6, 52, 2); g.fillRect(gx, wallTop + 16, 52, 2);
  // kapı içinde bekleyen gölgeler (gözler)
  for (const ex of [gx + 14, gx + 30]) { g.fillStyle = '#e2b04a'; g.fillRect(ex, wallTop + 10, 1, 1); g.fillRect(ex + 2, wallTop + 10, 1, 1); }
  // mangallar: pixelfx fire/brazier (dinamik, aşağıda yaratılır)
  for (const bx of [150, 290, 430, 570]) braziers.push({ x: bx, y: wallTop + 1 });
  // sancaklar (duvardan sarkan, dinamik dalgalanır)
  for (const bx of [60, 238, 482, 660]) banners.push({ x: bx, y: wallTop + 3, c: bx % 2 ? '#2f5d4a' : '#6a2a6a' });
  // kum
  const sand = ['#c9a06a', '#cfa670', '#d4ad77', '#d8b27c', '#d3ab74', '#c9a067', '#bf955e'];
  gradBands(g, 0, wallBot, w, H - wallBot, sand);
  for (let i = 0; i < 5200; i++) {
    const x = (Math.random() * w) | 0, y = wallBot + ((Math.random() * (H - wallBot)) | 0);
    g.fillStyle = pick(['#e2c08c', '#b88f58', '#c49e66', '#ead0a0', '#ad8551', '#d9b884']); g.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 50; i++) { const y = R(rnd(216, 266)), x = R(rnd(0, w - 50)); g.fillStyle = Math.random() < 0.5 ? '#c09862' : '#ddbb86'; g.fillRect(x, y, R(rnd(14, 50)), 1); }
  // duvarın kuma düşen gölgesi (güneş arkadan)
  for (let y = wallBot; y < wallBot + 14; y++) for (let x = 0; x < w; x++) { const k = 1 - (y - wallBot) / 14; if (bay(x, y) < k * 0.7) { g.fillStyle = 'rgba(70,40,40,0.28)'; g.fillRect(x, y, 1, 1); } }
  // eski savaşlardan kalanlar
  for (let i = 0; i < 40; i++) { const x = rnd(0, w), y = rnd(222, 268); dot(g, x, y, Math.random() < 0.3 ? 3 : 2, '#9a8466'); g.fillStyle = '#d8c29a'; g.fillRect(R(x), R(y) - 1, 1, 1); }
  const relics = [[60, 258, 'spear'], [510, 262, 'shield'], [655, 250, 'spear'], [212, 226, 'helm'], [470, 230, 'stain'], [120, 236, 'stain']];
  for (const [x, y, t] of relics) {
    if (t === 'spear') { seg(g, { x, y }, { x: x + 34, y: y - 5 }, 1, '#5e4024'); poly(g, [{ x: x + 34, y: y - 7 }, { x: x + 40, y: y - 6 }, { x: x + 34, y: y - 4 }], '#9aa3a8'); }
    if (t === 'shield') { dot(g, x, y, 11, '#4a3020'); dot(g, x, y - 1, 9, '#7a3a2a'); dot(g, x, y - 1, 3, '#b49048'); g.fillStyle = '#3a2418'; g.fillRect(x - 5, y + 2, 10, 2); }
    if (t === 'helm') { dot(g, x, y, 7, '#6d5a3a'); dot(g, x - 1, y - 1, 5, '#a8823e'); g.fillStyle = '#2a1e14'; g.fillRect(x, y - 1, 2, 1); }
    if (t === 'stain') { for (let i = 0; i < 30; i++) { g.fillStyle = pick(['#8a5a40', '#946248', '#7d4e38']); g.fillRect(R(x + rnd(-10, 10)), R(y + rnd(-2, 2)), 1, 1); } }
  }
}

function romeAwning() {
  // tribünün üstünü örten velarium kenarı (çizgili kanvas)
  const g = LAWN.g, w = LAWN.w;
  for (let x = 0; x < w; x++) {
    const sag = 10 + Math.sin(x / 40 * Math.PI) * 3 + Math.sin(x / 9) * 0.6, stripe = ((x / 16) | 0) % 2;
    for (let y = 0; y < sag; y++) {
      const lit = y > sag - 3;
      g.fillStyle = stripe ? (lit ? '#b85a40' : '#8a3a2e') : (lit ? '#e8d3ac' : '#bda789');
      g.fillRect(x, y, 1, 1);
    }
    g.fillStyle = '#4e2a22'; g.fillRect(x, R(sag), 1, 1);
    if (x % 40 === 0) { g.fillStyle = '#4e2a22'; for (let y = R(sag); y < sag + 10; y++) g.fillRect(x + (y % 2), y, 1, 1); }
  }
}

function romeFore() {
  // ön plan: kenar kazıkları ve kırık çit, karanlık siluet
  const g = LFORE.g, w = LFORE.w, col = '#2a1a14', col2 = '#3d2a1e';
  for (let x = 0; x < w; x += R(rnd(70, 140))) {
    const h = R(rnd(10, 22));
    poly(g, [{ x, y: H }, { x: x + 2, y: H - h }, { x: x + 4, y: H }], col);
    g.fillStyle = col2; g.fillRect(x + 2, H - h + 2, 1, h - 3);
    if (Math.random() < 0.6) { seg(g, { x: x + 2, y: H - h + 5 }, { x: x + rnd(18, 30), y: H - rnd(6, 12) }, 1, col); }
  }
  for (let x = 0; x < w; x++) { const h = 3 + Math.sin(x * 0.07) * 2 + Math.sin(x * 0.23); g.fillStyle = '#5a3f2a'; g.fillRect(x, R(H - h), 1, R(h)); }
}

function buildLight() {
  // güneş huzmeleri (sol üstten çapraz)
  const [c, g] = mkCanvas(1, 1);
  if (0) for (const [x0, wd] of [[20, 26], [96, 14], [150, 34], [262, 18], [330, 40], [430, 16]]) {
    for (let y = 0; y < H; y++) {
      const x = x0 + y * 0.55, k = (1 - y / H) * 0.9;
      for (let i = 0; i < wd; i++) { const e = Math.min(i, wd - i) / (wd / 2); if (bay(R(x + i), y) < k * e * 0.8) { g.fillStyle = '#ffd9a0'; g.fillRect(R(x + i), y, 1, 1); } }
    }
  }
  const [v, vg] = mkCanvas(W, H), id = vg.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - W / 2) / (W / 2), dy = (y - H * 0.45) / (H * 0.62), d = Math.sqrt(dx * dx * 0.8 + dy * dy);
    const a = clamp((d - 0.7) * 1.4, 0, 0.6), i = (y * W + x) * 4;
    id.data[i] = 26; id.data[i + 1] = 12; id.data[i + 2] = 18; id.data[i + 3] = R(a * 255) & ~15;
  }
  vg.putImageData(id, 0, 0);
  return { rays: c, vig: v };
}

let LIGHT;
function buildWorld() { LIGHT = buildLight(); }
// ============================================================
//  Yeni bölümler: KUZEY (gece, kar, kuzey ışıkları), JAPONYA (alacakaranlık, sakura), TÖTON (yağmur, tuğla kale)
//  Her bölüm aynı oyun alanı düzenini kullanır: duvar/sınır 186–212, zemin 212–270, ayak çizgisi 242
// ============================================================
function makeAtlas(people, CW, CH, paint) {
  const PER = 80, [atlas, ag] = mkCanvas(CW * 3 * PER, CH * Math.max(1, Math.ceil(people.length / PER)));
  people.forEach((p, i) => {
    const ax = (i % PER) * CW * 3, ay = ((i / PER) | 0) * CH;
    for (let f = 0; f < 3; f++) {
      const ox = ax + f * CW + 1, oy = ay + CH - 1;
      paint(p, f, (x, y, c) => { if (c) { ag.fillStyle = c; ag.fillRect(ox + x, oy + y, 1, 1); } });
    }
    p.ax = ax; p.ay = ay;
  });
  LSTAND.atlas = atlas; LSTAND.CW = CW; LSTAND.CH = CH;
  crowd.push(...people);
}
function ridgeLine(w, base, amp, seed, rough = 1) {
  const h = [];
  for (let x = 0; x < w; x++) h.push(base - amp * (0.55 * Math.sin(x / 61 + seed) + 0.3 * Math.sin(x / 23 + seed * 2.3) * rough + 0.15 * Math.sin(x / 9 + seed * 5) * rough));
  return h;
}
function starfield(g, w, h, n, cols) {
  for (let i = 0; i < n; i++) { const x = R(rnd(0, w)), y = R(rnd(0, h)) ; g.fillStyle = pick(cols); g.fillRect(x, y, 1, 1); if (Math.random() < 0.05) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
}
function glowDisc(g, sx, sy, r0, rings, core, edge, haloFrom, haloTo) {
  for (let r = rings; r > 0; r--) {
    const k = 1 - r / rings, col = r < r0 ? (r < r0 * 0.6 ? core : edge) : mix(haloFrom, haloTo, k);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y); if (d > r || d < r - 1.2) continue;
      if (r > r0 && bay(sx + x, sy + y) > k * 0.85) continue;
      g.fillStyle = col; g.fillRect(sx + x, sy + y, 1, 1);
    }
  }
}

// ---------------------------------------------------------------- KUZEY
function northSky() {
  const g = LSKY.g, w = LSKY.w;
  gradBands(g, 0, 0, w, 150, ['#04071a', '#070c22', '#0b132e', '#0f1c3c', '#14264a', '#1b3356', '#244262', '#2e526c']);
  starfield(g, w, 120, 340, ['#ffffff', '#cfe0ff', '#9fb8e8', '#e8f0ff', '#7f98c8']);
  glowDisc(g, 404, 44, 12, 30, '#f4f6fc', '#d8e0ee', '#1a2a4a', '#4a6488');
  for (const [a, b, r] of [[-4, -3, 3], [3, 2, 2], [-1, 5, 2], [5, -5, 1]]) dot(g, 404 + a, 44 + b, r, '#c4ccda');
}
function northFar() {
  const g = LFAR.g, w = LFAR.w;
  for (const [base, amp, seed, col, snow, lit] of [[118, 38, 1.3, '#26385a', '#8aa2c8', '#a8bedc'], [134, 30, 4.1, '#1a2a44', '#c8d8ee', '#eef4ff']]) {
    const h = ridgeLine(w, base, amp, seed);
    for (let x = 0; x < w; x++) {
      const top = R(h[x]), slope = (h[Math.min(w - 1, x + 1)] - h[Math.max(0, x - 1)]);
      for (let y = top; y < 160; y++) {
        const depth = y - top, peak = base - top;
        let c = col;
        if (depth < 3 + peak * 0.22 && bay(x, y) < 0.9 - depth * 0.08) c = slope > 0 ? lit : snow;   // ay ışığı sağdan
        else if (depth < 2) c = mix(col, '#3a5078', 0.5);
        g.fillStyle = c; g.fillRect(x, y, 1, 1);
      }
    }
  }
  // fiyort suyu ve ayın yansıması
  g.fillStyle = '#0a1426'; g.fillRect(0, 150, w, 30);
  const mx = R(404 * 0.3 / 0.08 * 0.08 + 404 * 0.7 * 0.3); // yaklaşık
  for (let y = 152; y < 178; y += 2) { const ww = R(rnd(6, 22)); g.fillStyle = y % 4 ? '#5a7aa8' : '#9ab8e0'; g.fillRect(R(260 + rnd(-30, 30)), y, ww, 1); }
  for (let i = 0; i < 60; i++) { g.fillStyle = '#1a2a44'; g.fillRect(R(rnd(0, w)), R(rnd(152, 178)), R(rnd(4, 14)), 1); }
  // uzun gemi silüeti
  const sx = 120, sy = 160, S = '#050a14';
  poly(g, [{ x: sx - 26, y: sy - 4 }, { x: sx + 26, y: sy - 4 }, { x: sx + 20, y: sy + 2 }, { x: sx - 20, y: sy + 2 }], S);
  seg(g, { x: sx + 26, y: sy - 4 }, { x: sx + 31, y: sy - 12 }, 2, S); seg(g, { x: sx + 31, y: sy - 12 }, { x: sx + 34, y: sy - 11 }, 1, S);
  seg(g, { x: sx - 26, y: sy - 4 }, { x: sx - 30, y: sy - 10 }, 2, S);
  g.fillStyle = S; g.fillRect(sx, sy - 30, 1, 26);
  for (let y = 0; y < 14; y++) { g.fillStyle = y % 4 < 2 ? '#3a1a22' : '#5a5a68'; g.fillRect(sx - 10, sy - 28 + y, 21, 1); }
  for (let i = -20; i <= 20; i += 5) dot(g, sx + i, sy - 3, 3, i % 10 ? '#3a2a2a' : '#4a2a20');
}
function northStand() {
  const g = LSTAND.g, w = LSTAND.w;
  // çam ormanı
  for (let i = 0; i < 70; i++) {
    const x = R(rnd(0, w)), base = R(rnd(150, 172)), h = R(rnd(22, 46)), c = pick(['#0a1626', '#0c1a2c', '#08121e']);
    g.fillStyle = '#060c16'; g.fillRect(x, base - 4, 2, 6);
    for (let t = 0; t < h; t++) { const ww = R((t / h) * 9 + 1), y = base - h + t; if (t % 6 === 5) continue; g.fillStyle = c; g.fillRect(x - ww + 1, y, ww * 2, 1); if (t % 6 === 0) { g.fillStyle = '#c8d6ec'; g.fillRect(x - ww + 1, y, R(ww * 0.8), 1); } }
  }
  // uzun ev (langhús)
  const hx = R(360 * 0.6 + (W / 2) * 0.4) - 50, hy = 148;
  g.fillStyle = '#2a1c16'; g.fillRect(hx, hy, 100, 28);
  for (let x = hx; x < hx + 100; x += 3) { g.fillStyle = '#3a281e'; g.fillRect(x, hy, 1, 28); }
  poly(g, [{ x: hx - 8, y: hy + 2 }, { x: hx + 108, y: hy + 2 }, { x: hx + 92, y: hy - 22 }, { x: hx + 8, y: hy - 22 }], '#1c1410');
  for (let y = hy - 22; y < hy + 2; y += 3) { g.fillStyle = '#2a1e18'; g.fillRect(hx - 6 + (hy + 2 - y) * 0.6, y, 112 - (hy + 2 - y) * 1.2, 1); }
  poly(g, [{ x: hx + 6, y: hy - 22 }, { x: hx + 94, y: hy - 22 }, { x: hx + 98, y: hy - 17 }, { x: hx + 2, y: hy - 17 }], '#dce6f4');
  for (const [x, d] of [[hx + 8, -1], [hx + 92, 1]]) { seg(g, { x, y: hy - 22 }, { x: x + d * 6, y: hy - 32 }, 2, '#1c1410'); seg(g, { x: x + d * 6, y: hy - 32 }, { x: x + d * 9, y: hy - 30 }, 1, '#1c1410'); }  // ejder başlı kalkan uçları
  g.fillStyle = '#ffb050'; g.fillRect(hx + 44, hy + 10, 12, 18); g.fillStyle = '#ffd890'; g.fillRect(hx + 47, hy + 13, 6, 15);
  for (let r = 22; r > 0; r -= 2) for (let a = 0; a < 40; a++) { const x = hx + 50 + Math.cos(a / 40 * 6.28) * r, y = hy + 24 + Math.sin(a / 40 * 6.28) * r * 0.5; if (bay(R(x), R(y)) < 0.15 * (1 - r / 22)) { g.fillStyle = '#ffa040'; g.fillRect(R(x), R(y), 1, 1); } }
  for (const x of [hx + 12, hx + 26, hx + 70, hx + 84]) { dot(g, x, hy + 12, 7, '#140c08'); dot(g, x, hy + 12, 5, pick(['#8a2a22', '#2a4a7a', '#c8a040', '#e8e0d0'])); dot(g, x, hy + 12, 2, '#9aa0a8'); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(160,170,190,${0.05 + i * 0.004})`; g.fillRect(R(hx + 50 + Math.sin(i * 0.4) * i * 0.6), hy - 22 - i * 2, R(3 + i * 0.3), 2); }
  // karlı sırt
  const rh = ridgeLine(w, 180, 4, 2.2, 0.6);
  for (let x = 0; x < w; x++) for (let y = R(rh[x]); y < 200; y++) { g.fillStyle = y - rh[x] < 2 ? '#e4ecf8' : bay(x, y) < 0.3 ? '#a8b8d2' : '#bccae0'; g.fillRect(x, y, 1, 1); }
  // savaşçılar: kalkan duvarı
  const people = [];
  const tunic = ['#3a4a6a', '#6a2a22', '#4a5a3a', '#5a4030', '#2a3a4a', '#7a5a2a'], shieldC = [['#a82a22', '#e8e0d0'], ['#2a4a7a', '#e8c040'], ['#e8e0d0', '#2a2a2a'], ['#3a6a3a', '#e8e0d0'], ['#c8a040', '#6a2a22']];
  for (const [ry, step] of [[178, 7], [186, 6], [194, 6]]) for (let x = 2; x < w - 8; x += step) {
    if (Math.random() < 0.2) continue;
    if (x > hx + 40 && x < hx + 62 && ry < 190) continue;
    const sc = pick(shieldC), far = ry < 180, tone = c => far ? mix(c, '#1a2a44', 0.45) : mix(c, '#2a3a5a', 0.2);
    people.push({ x: x + R(rnd(-1, 1)), y: ry, ph: rnd(0, 6.28), sp: rnd(0.12, 0.28), left: Math.random() < 0.5,
      tunic: tone(pick(tunic)), s1: tone(sc[0]), s2: tone(sc[1]), skin: tone(pick(['#d8a080', '#c89070', '#e8b898'])), beard: tone(pick(['#c4622a', '#e0a040', '#6a4020', '#e8d8a0', '#3a2a1a'])),
      helm: Math.random() < 0.5 ? tone('#8a96a8') : null, hood: tone(pick(['#5a4a3a', '#7a6a5a', '#4a4040'])), spear: Math.random() < 0.3, torch: Math.random() < 0.05 });
  }
  makeAtlas(people, 9, 22, (p, f, px) => {
    const by = f ? -1 : 0, L = p.left;
    px(2, 0, '#1a1410'); px(4, 0, '#1a1410'); for (let y = -3; y < 0; y++) { px(2, y, '#2a221c'); px(4, y, '#2a221c'); }
    for (let y = -9; y < -3; y++) for (let x = 1; x <= 5; x++) px(x, y + by, x === 5 ? mix(p.tunic, '#000000', 0.3) : p.tunic);
    // kafa: miğfer ya da başlık, sakal
    for (let x = 2; x <= 4; x++) { px(x, -12 + by, p.skin); px(x, -11 + by, p.skin); }
    px(3, -10 + by, p.beard); px(4, -10 + by, p.beard); px(4, -11 + by, p.beard);
    const hc = p.helm || p.hood; for (let x = 2; x <= 4; x++) px(x, -13 + by, hc); px(3, -14 + by, hc); if (!p.helm) { px(1, -12 + by, hc); px(5, -12 + by, hc); }
    if (p.spear) { for (let y = -20; y < 0; y++) px(L ? 0 : 6, y + (f === 2 ? -2 : 0), '#5a4030'); px(L ? 0 : 6, -21 + (f === 2 ? -2 : 0), '#b8c4d0'); px(L ? 0 : 6, -22 + (f === 2 ? -2 : 0), '#e8f0f8'); }
    if (p.torch) { for (let y = -16; y < -6; y++) px(L ? 6 : 0, y, '#4a3020'); px(L ? 6 : 0, -17, '#ffd040'); px(L ? 6 : 0, -18, '#ff8020'); px(L ? 5 : 1, -17, '#ff6010'); }
    // yuvarlak kalkan (f1: kalkan havada vurulur)
    const sy = f === 1 ? -10 : -6;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) px(3 + x, sy + y + by, x * x + y * y > 7 ? '#2a1c14' : (x * y >= 0 ? p.s1 : p.s2));
    px(3, sy + by, '#c8ccd4');
    if (f === 2) { for (let y = -18; y < -11; y++) px(L ? 6 : 0, y, '#5a4030'); px(L ? 7 : -1, -18, '#c8d0d8'); px(L ? 7 : -1, -17, '#c8d0d8'); px(L ? 5 : 1, -11, p.skin); }
  });
  // kuzgun sancakları
  for (const x of [70, 250, 470]) { g.fillStyle = '#3a2a1e'; g.fillRect(x, 140, 1, 46); poly(g, [{ x: x + 1, y: 141 }, { x: x + 16, y: 141 }, { x: x + 1, y: 158 }], '#e8e0d0'); seg(g, { x: x + 1, y: 157 }, { x: x + 16, y: 141 }, 1, '#a82a22'); dot(g, x + 6, 147, 3, '#141014'); g.fillStyle = '#141014'; g.fillRect(x + 4, 149, 5, 1); }
}
function northArena() {
  const g = LARENA.g, w = WW;
  gradBands(g, 0, 196, w, H - 196, ['#aebedc', '#bccce4', '#c8d6ec', '#d2def2', '#dae4f4', '#d0dcf0', '#c2d0e8', '#b4c4e0']);
  for (let x = 0; x < w; x++) { const t = 196 + R(Math.sin(x / 30) * 2 + Math.sin(x / 7)); g.clearRect(x, 186, 1, t - 186); g.fillStyle = '#eef4ff'; g.fillRect(x, t, 1, 1); }
  for (let i = 0; i < 4000; i++) { const x = R(rnd(0, w)), y = R(rnd(198, H)); g.fillStyle = pick(['#ffffff', '#e8f0ff', '#a8b8d6', '#9aaccc', '#f4f8ff']); g.fillRect(x, y, 1, 1); }
  for (let i = 0; i < 40; i++) { const y = R(rnd(214, 266)), x = R(rnd(0, w - 50)); g.fillStyle = Math.random() < 0.5 ? '#a4b4d0' : '#eaf0fa'; g.fillRect(x, y, R(rnd(14, 40)), 1); }
  // buz birikintileri
  for (const [x, y, rx] of [[110, 232, 18], [470, 256, 26], [640, 228, 14]]) for (let yy = -3; yy <= 3; yy++) { const ww = R(rx * Math.sqrt(1 - (yy * yy) / 10)); g.fillStyle = yy < 0 ? '#9ab4d8' : '#86a2cc'; g.fillRect(x - ww, y + yy, ww * 2, 1); g.fillStyle = '#e0f0ff'; g.fillRect(x - ww + 3, y - 1, R(ww * 0.6), 1); }
  // sınır taşları ve rün taşları
  for (let x = 6; x < w; x += R(rnd(26, 44))) { const r = R(rnd(5, 9)), y = 204 + R(rnd(-2, 3)); dot(g, x, y, r * 2, '#3a4458'); dot(g, x - 1, y - 1, r * 2 - 3, '#5a6680'); dot(g, x - 1, y - r + 2, r, '#eef4ff'); }
  for (const x of [260, 460]) { poly(g, [{ x: x - 6, y: 208 }, { x: x + 6, y: 208 }, { x: x + 5, y: 176 }, { x: x - 1, y: 172 }, { x: x - 5, y: 178 }], '#4a5468'); seg(g, { x: x - 4, y: 178 }, { x: x - 4, y: 206 }, 1, '#6a7690'); for (let y = 180; y < 204; y += 4) { g.fillStyle = '#c42a22'; g.fillRect(x - 1, y, 1, 3); g.fillRect(x, y + 1, 2, 1); } dot(g, x, 174, 4, '#eef4ff'); }
  for (const x of [150, 570]) { g.fillStyle = '#3a2a20'; g.fillRect(x - 10, 206, 20, 3); }
}
function northAwn() {
  const g = LAWN.g, w = LAWN.w;
  for (const [x0, dir] of [[0, 1], [w, -1]]) for (let b = 0; b < 3; b++) {
    const y0 = 4 + b * 9, len = 60 + b * 18;
    for (let i = 0; i < len; i++) { const x = x0 + dir * i, y = y0 + i * 0.12 + Math.sin(i / 9) * 2; g.fillStyle = '#060c16'; g.fillRect(R(x), R(y), 1, 2); if (i % 4 === 0) { for (let k = 0; k < 6; k++) { g.fillRect(R(x - dir * k * 0.5), R(y + 2 + k), 1, 1); g.fillRect(R(x + dir * 2 - dir * k * 0.5), R(y + 2 + k), 1, 1); } } if (i % 9 < 4) { g.fillStyle = '#dce6f4'; g.fillRect(R(x), R(y) - 1, 2, 1); } }
  }
}
function northFore() {
  const g = LFORE.g, w = LFORE.w;
  for (let x = 0; x < w; x++) { const h = 4 + Math.sin(x * 0.05) * 3 + Math.sin(x * 0.17) * 1.5; g.fillStyle = '#e2eaf8'; g.fillRect(x, R(H - h), 1, R(h)); g.fillStyle = '#b8c8e2'; g.fillRect(x, H - 1, 1, 1); }
  for (let i = 0; i < 12; i++) { const x = R(rnd(0, w)); for (let k = 0; k < 6; k++) seg(g, { x, y: H - 3 }, { x: x + rnd(-5, 5), y: H - rnd(7, 14) }, 1, '#2a2418'); }
}

// ---------------------------------------------------------------- JAPONYA
function japanSky() {
  const g = LSKY.g, w = LSKY.w;
  gradBands(g, 0, 0, w, 150, ['#241640', '#3a1e56', '#5a2462', '#82306a', '#ae3c6a', '#d6566a', '#ee7c6a', '#f8a872', '#fccc8a']);
  glowDisc(g, 130, 104, 20, 44, '#fff2c8', '#ffc488', '#f8a872', '#fcd8a0');
  for (const [y, x0, l] of [[34, 20, 160], [48, 200, 220], [62, 60, 140], [76, 300, 180], [88, 10, 120]]) for (let i = 0; i < l; i++) { const th = 2 - Math.abs(i - l / 2) / (l / 2) * 2; if (th <= 0) continue; g.fillStyle = '#6a2a5e'; g.fillRect(x0 + i, y, 1, R(th) + 1); g.fillStyle = '#f0907a'; g.fillRect(x0 + i, y + R(th) + 1, 1, 1); }
  for (let i = 0; i < 9; i++) { const x = 260 + i * 7 + (i % 2) * 3, y = 40 + Math.abs(i - 4) * 3; g.fillStyle = '#2a1430'; g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); }
}
function japanFar() {
  const g = LFAR.g, w = LFAR.w, cx = 330;
  for (let y = 66; y < 160; y++) { const half = (y - 66) * 1.45 + Math.max(0, y - 120) * 0.8; for (let x = R(cx - half); x <= R(cx + half); x++) { let c = '#5a3a6e'; if (y < 92 + Math.sin(x * 0.4) * 3 + Math.sin(x * 0.13) * 4) c = x < cx ? '#f8dceb' : '#d8b4d4'; else if (x > cx + half * 0.2 && bay(x, y) < 0.4) c = '#4e3264'; g.fillStyle = c; g.fillRect(x, y, 1, 1); } }
  const h = ridgeLine(w, 140, 10, 3.1, 0.6);
  for (let x = 0; x < w; x++) for (let y = R(h[x]); y < 170; y++) { g.fillStyle = y - h[x] < 1 ? '#8a5a7e' : '#6a4072'; g.fillRect(x, y, 1, 1); }
  for (let y = 146; y < 160; y += 3) for (let x = 0; x < w; x++) if (bay(x, y) < 0.35) { g.fillStyle = '#c8889e'; g.fillRect(x, y, 1, 1); }
}
function japanStand() {
  const g = LSTAND.g, w = LSTAND.w;
  const roof = (cx, y, hw, c = '#3a3c4a') => { poly(g, [{ x: cx - hw - 6, y: y + 2 }, { x: cx + hw + 6, y: y + 2 }, { x: cx + hw - 2, y: y - 6 }, { x: cx - hw + 2, y: y - 6 }], c); g.fillStyle = '#5a5e70'; g.fillRect(cx - hw + 2, y - 6, hw * 2 - 4, 1); for (const s of [-1, 1]) { g.fillStyle = c; g.fillRect(cx + s * (hw + 6) - (s > 0 ? 1 : 0), y - 1, 2, 3); } };
  // pagoda
  const px0 = 120; for (let t = 0; t < 5; t++) { const y = 150 - t * 15, hw = 16 - t * 2; g.fillStyle = '#7a2a22'; g.fillRect(px0 - hw + 4, y - 9, (hw - 4) * 2, 9); roof(px0, y - 9, hw); } g.fillStyle = '#c8a040'; g.fillRect(px0, 66, 1, 13);
  // kale (tenshu)
  const cx = 470; poly(g, [{ x: cx - 46, y: 176 }, { x: cx + 46, y: 176 }, { x: cx + 36, y: 136 }, { x: cx - 36, y: 136 }], '#6a6470');
  for (let y = 138; y < 176; y += 5) for (let x = cx - 44; x < cx + 44; x += 9) { g.fillStyle = '#7e7884'; g.fillRect(x + (y % 10 ? 4 : 0), y, 7, 4); }
  for (const [y, hw, hh] of [[136, 34, 14], [116, 26, 12], [98, 18, 11]]) { g.fillStyle = '#efe8dc'; g.fillRect(cx - hw + 4, y - hh, (hw - 4) * 2, hh); for (let x = cx - hw + 8; x < cx + hw - 8; x += 8) { g.fillStyle = '#2a2430'; g.fillRect(x, y - hh + 4, 3, 4); } roof(cx, y - hh, hw); }
  g.fillStyle = '#e8c040'; g.fillRect(cx - 12, 78, 2, 3); g.fillRect(cx + 10, 78, 2, 3);
  // kiraz ağaçları
  for (const tx of [30, 230, 330, 590]) {
    seg(g, { x: tx, y: 176 }, { x: tx + 3, y: 140 }, 3, '#3a2026'); seg(g, { x: tx + 2, y: 150 }, { x: tx + 14, y: 132 }, 2, '#3a2026'); seg(g, { x: tx + 2, y: 146 }, { x: tx - 12, y: 130 }, 2, '#3a2026');
    for (let i = 0; i < 70; i++) { const a = rnd(0, 6.28), r = rnd(0, 22); dot(g, tx + 2 + Math.cos(a) * r * 1.3, 128 + Math.sin(a) * r * 0.7, R(rnd(3, 6)), pick(['#f4a6c0', '#e87ea0', '#ffc8dc', '#d86890', '#ffe0ec'])); }
  }
  // şoji duvar + veranda
  g.fillStyle = '#e8dcc8'; g.fillRect(0, 150, w, 24); for (let x = 0; x < w; x += 12) { g.fillStyle = '#3a2a22'; g.fillRect(x, 150, 1, 24); } for (let y = 150; y < 174; y += 6) { g.fillStyle = '#5a4436'; g.fillRect(0, y, w, 1); }
  g.fillStyle = '#2a1a16'; g.fillRect(0, 146, w, 4);
  g.fillStyle = '#6a4430'; g.fillRect(0, 174, w, 14); for (let y = 176; y < 188; y += 3) { g.fillStyle = '#7a5038'; g.fillRect(0, y, w, 1); } g.fillStyle = '#2a1a14'; g.fillRect(0, 186, w, 4);
  // sancaklar (nobori)
  for (const x of [60, 180, 300, 420, 540]) { g.fillStyle = '#2a1a16'; g.fillRect(x, 110, 1, 66); g.fillStyle = x % 120 ? '#f2ece0' : '#2a3a6a'; g.fillRect(x + 1, 114, 8, 40); dot(g, x + 5, 124, 6, x % 120 ? '#b82a2a' : '#f2ece0'); g.fillStyle = '#2a1a16'; g.fillRect(x + 1, 113, 9, 1); }
  // diz çökmüş vasallar
  const people = [], kami = ['#3a4a6a', '#5a3a4a', '#4a5a4a', '#6a5a3a', '#2a2a3a', '#7a3a2a'];
  for (const ry of [180, 187]) for (let x = 3; x < w - 8; x += 8) { if (Math.random() < 0.15) continue; const c = pick(kami); people.push({ x: x + R(rnd(-1, 1)), y: ry, ph: rnd(0, 6.28), sp: rnd(0.08, 0.2), c, cD: mix(c, '#000000', 0.35), skin: pick(['#e8c0a0', '#d8b090', '#f0d0b0']), left: Math.random() < 0.5 }); }
  makeAtlas(people, 9, 14, (p, f, px) => {
    const by = f === 1 ? 1 : 0, bx = f === 1 ? 1 : 0;
    for (let x = 0; x <= 6; x++) { px(x, 0, p.cD); px(x, -1, p.cD); }
    for (let y = -6; y < -1; y++) for (let x = 2; x <= 5; x++) px(x + bx, y + by, x === 5 ? p.cD : p.c);
    px(1 + bx, -6 + by, p.c); px(6 + bx, -6 + by, p.c); px(0 + bx, -7 + by, p.c); px(7 + bx, -7 + by, p.c);   // kamishimo kanatları
    for (let x = 3; x <= 4; x++) { px(x + bx, -8 + by, p.skin); px(x + bx, -9 + by, '#141014'); } px(4 + bx, -10 + by, '#141014');
    if (f === 2) { px(p.left ? 1 : 6, -8, p.skin); px(p.left ? 1 : 6, -9, p.skin); px(p.left ? 1 : 6, -10, p.skin); }
  });
}
function japanArena() {
  const g = LARENA.g, w = WW, top = 190;
  // kiremit başlıklı sıvalı duvar
  g.fillStyle = '#f2ece0'; g.fillRect(0, top, w, 22); for (let x = 0; x < w; x += 40) { g.fillStyle = '#3a2a22'; g.fillRect(x, top, 3, 22); }
  g.fillStyle = '#3a3c4a'; g.fillRect(0, top - 6, w, 6); for (let x = 0; x < w; x += 4) { g.fillStyle = '#5a5e70'; g.fillRect(x, top - 6, 2, 2); g.fillStyle = '#2a2c36'; g.fillRect(x, top - 1, 4, 1); }
  g.fillStyle = '#c8c0b0'; g.fillRect(0, top + 18, w, 4);
  // tırmıklanmış çakıl
  gradBands(g, 0, 212, w, H - 212, ['#cdc4b6', '#d6cec0', '#ddd5c8', '#d6cebf', '#ccc3b3', '#c1b8a8', '#b6ac9c']);
  for (let y = 216; y < H; y += 4) for (let x = 0; x < w; x++) { const yy = R(y + Math.sin(x / 26 + y) * 1.5); g.fillStyle = '#b8ae9e'; g.fillRect(x, yy, 1, 1); g.fillStyle = '#e8e2d6'; g.fillRect(x, yy - 1, 1, 1); }
  for (let i = 0; i < 2500; i++) { g.fillStyle = pick(['#aaa090', '#e8e2d6', '#9a9080']); g.fillRect(R(rnd(0, w)), R(rnd(214, H)), 1, 1); }
  for (const [x, y] of [[90, 250], [130, 258], [600, 236], [640, 246], [360, 264]]) { dot(g, x, y, 12, '#6a6670'); dot(g, x - 1, y - 1, 9, '#8a8690'); }
  for (const [x, y] of [[40, 222], [690, 230], [250, 266]]) for (let i = 0; i < 30; i++) { g.fillStyle = pick(['#5a7a4a', '#6a8a52', '#4a6a3e']); g.fillRect(R(x + rnd(-10, 10)), R(y + rnd(-3, 3)), 1, 1); }
  // taş fenerler (tōrō)
  for (const x of [150, 570]) {
    const b = 214; g.fillStyle = '#5a5862'; g.fillRect(x - 7, b - 4, 14, 4); g.fillRect(x - 2, b - 18, 4, 14); g.fillRect(x - 6, b - 22, 12, 4);
    g.fillStyle = '#6a6872'; g.fillRect(x - 5, b - 32, 10, 10); g.fillStyle = '#2a1a14'; g.fillRect(x - 3, b - 30, 6, 6);
    poly(g, [{ x: x - 9, y: b - 32 }, { x: x + 9, y: b - 32 }, { x: x + 3, y: b - 38 }, { x: x - 3, y: b - 38 }], '#4a4852'); dot(g, x, b - 39, 3, '#4a4852');
  }
}
function japanAwn() {
  const g = LAWN.g, w = LAWN.w;
  seg(g, { x: -4, y: 2 }, { x: 90, y: 20 }, 3, '#2a141c'); seg(g, { x: 40, y: 11 }, { x: 70, y: 2 }, 2, '#2a141c'); seg(g, { x: 70, y: 16 }, { x: 120, y: 26 }, 2, '#2a141c');
  for (let i = 0; i < 160; i++) { const t = rnd(0, 1), x = -4 + t * 124 + rnd(-6, 6), y = 2 + t * 24 + rnd(-4, 6); dot(g, x, y, R(rnd(2, 4)), pick(['#f4a6c0', '#e87ea0', '#ffc8dc', '#d86890'])); }
  for (const [x, y] of [[w - 60, 10], [w - 30, 16]]) { g.fillStyle = '#2a1a14'; g.fillRect(x, 0, 1, y - 4); dot(g, x, y, 9, '#2a0c0c'); dot(g, x, y, 7, '#d23a2a'); for (let k = -2; k <= 2; k += 2) { g.fillStyle = '#a82a22'; g.fillRect(x - 3, y + k, 7, 1); } g.fillStyle = '#ffb060'; g.fillRect(x - 1, y - 1, 2, 2); }
}
function japanFore() {
  const g = LFORE.g, w = LFORE.w;
  for (let i = 0; i < 14; i++) { const x = R(rnd(0, w)); for (let k = 0; k < 7; k++) seg(g, { x, y: H }, { x: x + rnd(-8, 8), y: H - rnd(8, 18) }, 1, pick(['#1e2a1c', '#2a3a24'])); }
  for (let i = 0; i < 6; i++) { const x = R(rnd(0, w)); dot(g, x, H - 2, R(rnd(8, 14)), '#2a2830'); }
}

// ---------------------------------------------------------------- TÖTON
function teutonSky() {
  const g = LSKY.g, w = LSKY.w;
  gradBands(g, 0, 0, w, 150, ['#16181f', '#1c1f27', '#23272f', '#2b3038', '#343941', '#3e424a', '#4a4b50', '#5a5450']);
  // katmanlı fırtına bulutları: yatay sıralar, alt kenarı koyu, üst kenarı soluk ışıklı
  for (let b = 0; b < 9; b++) {
    const yc = 8 + b * 13, col = ['#1e2129', '#262a33', '#2c313b', '#232730'][b % 4], dark = '#15171d', lit = b < 4 ? '#3c424e' : '#4a505c', ph = b * 1.7;
    for (let x = 0; x < w; x++) {
      const th = 4 + 4 * Math.sin(x / 41 + ph) + 3 * Math.sin(x / 17 + ph * 2) + 1.5 * Math.sin(x / 6 + ph * 3);
      if (th <= 0.5) continue;
      const y0 = R(yc - th), y1 = R(yc + th * 0.5);
      g.fillStyle = col; g.fillRect(x, y0, 1, y1 - y0);
      g.fillStyle = dark; g.fillRect(x, y1, 1, 2);
      if (bay(x, y0) < 0.7) { g.fillStyle = lit; g.fillRect(x, y0, 1, 1); }
    }
  }
  for (let y = 112; y < 150; y++) for (let x = 340; x < w; x++) if (bay(x, y) < (y - 112) / 60 * (1 - Math.abs(x - 430) / 140)) { g.fillStyle = '#7a3a22'; g.fillRect(x, y, 1, 1); }
}
function teutonFar() {
  const g = LFAR.g, w = LFAR.w, S = '#2e2830', S2 = '#3a3238';
  g.fillStyle = S; g.fillRect(60, 120, 300, 40);
  for (const [x, hh, pw] of [[60, 40, 10], [110, 30, 8], [170, 58, 14], [230, 34, 8], [290, 46, 12], [350, 36, 10]]) { g.fillStyle = S2; g.fillRect(x - pw / 2, 120 - hh, pw, hh + 40); poly(g, [{ x: x - pw / 2 - 2, y: 120 - hh }, { x: x + pw / 2 + 2, y: 120 - hh }, { x, y: 120 - hh - pw * 1.6 }], S); for (let y = 128 - hh; y < 150; y += 9) { g.fillStyle = Math.random() < 0.5 ? '#c88040' : '#1e1a20'; g.fillRect(x - 1, y, 2, 3); } }
  for (let x = 60; x < 360; x += 6) { g.fillStyle = S2; g.fillRect(x, 116, 3, 4); }
  // yanan köy: duman sütunları
  for (const sx of [440, 500]) { for (let i = 0; i < 60; i++) { const y = 150 - i * 2, x = sx + Math.sin(i * 0.15) * i * 0.4 + i * 0.5; dot(g, x, y, R(4 + i * 0.25), `rgba(40,38,44,${0.5 - i * 0.006})`); } for (let i = 0; i < 20; i++) { g.fillStyle = pick(['#ff8a30', '#ffc040', '#c84a20']); g.fillRect(R(sx + rnd(-8, 8)), R(rnd(146, 154)), 1, 1); } }
  const h = ridgeLine(w, 152, 5, 1.7, 0.4); for (let x = 0; x < w; x++) for (let y = R(h[x]); y < 170; y++) { g.fillStyle = '#1e2026'; g.fillRect(x, y, 1, 1); }
}
function teutonStand() {
  const g = LSTAND.g, w = LSTAND.w, top = 96;
  // tuğla sur duvarı
  for (let y = top; y < 190; y++) { const row = ((y - top) / 4) | 0; for (let x = 0; x < w; x++) { const brick = ((x + (row % 2) * 5) % 10 === 0) || ((y - top) % 4 === 0); g.fillStyle = brick ? '#3a1c16' : (bay(x, y) < 0.2 ? '#6a2c20' : (bay(x, y) < 0.5 ? '#5c2a1e' : '#542418')); g.fillRect(x, y, 1, 1); } }
  for (let i = 0; i < 40; i++) { const x = R(rnd(0, w)); for (let y = top; y < 190; y++) if (Math.random() < 0.6) { g.fillStyle = 'rgba(20,10,10,0.25)'; g.fillRect(x, y, 1, 1); } } // yağmur izleri
  // mazgallar ve sur yolundaki silüetler
  for (let x = 0; x < w; x += 12) { g.fillStyle = '#4a221a'; g.fillRect(x, top - 10, 7, 10); g.fillStyle = '#2a1410'; g.fillRect(x + 7, top - 10, 5, 10); if (Math.random() < 0.6) { g.fillStyle = '#1a1418'; g.fillRect(x + 8, top - 14, 3, 6); g.fillRect(x + 8, top - 16, 3, 2); g.fillStyle = '#4a4a52'; g.fillRect(x + 7, top - 17, 5, 1); if (Math.random() < 0.5) g.fillRect(x + 11, top - 26, 1, 14); } }
  // gotik kemerler
  for (let x = 14; x < w; x += 52) {
    poly(g, [{ x: x, y: 190 }, { x: x + 30, y: 190 }, { x: x + 30, y: 150 }, { x: x + 15, y: 128 }, { x: x, y: 150 }], '#140c0c');
    for (const s of [0, 30]) { g.fillStyle = '#8a8070'; g.fillRect(x + s - 2, 150, 3, 40); }
    seg(g, { x, y: 150 }, { x: x + 15, y: 127 }, 2, '#8a8070'); seg(g, { x: x + 30, y: 150 }, { x: x + 15, y: 127 }, 2, '#8a8070');
    if (Math.random() < 0.5) { g.fillStyle = '#c88a40'; g.fillRect(x + 12, 165, 6, 10); g.fillStyle = '#ffc060'; g.fillRect(x + 14, 168, 2, 6); }
  }
  // sancaklar: beyaz zemin siyah haç
  for (const x of [40, 196, 352, 508]) { g.fillStyle = '#1a1014'; g.fillRect(x - 1, top + 2, 22, 2); g.fillStyle = '#e8e4dc'; g.fillRect(x, top + 4, 20, 40); poly(g, [{ x, y: top + 44 }, { x: x + 20, y: top + 44 }, { x: x + 10, y: top + 52 }], '#e8e4dc'); g.fillStyle = '#141014'; g.fillRect(x + 8, top + 10, 4, 30); g.fillRect(x + 3, top + 18, 14, 4); g.fillStyle = '#b8b4ac'; g.fillRect(x + 18, top + 4, 2, 44); }
  // avlu kenarındaki askerler ve keşişler
  const people = [], garb = [['#b8a888', '#e8e4dc'], ['#8a7a60', null], ['#e8e4dc', '#141014'], ['#5a4a3a', null], ['#7a6a52', null]];
  for (const ry of [182, 189]) for (let x = 2; x < w - 8; x += 7) { if (Math.random() < 0.2) continue; const [c, cross] = pick(garb), monk = Math.random() < 0.12; people.push({ x: x + R(rnd(-1, 1)), y: ry, ph: rnd(0, 6.28), sp: rnd(0.1, 0.24), c: monk ? '#4a3626' : c, cross: monk ? null : cross, monk, skin: pick(['#d8b098', '#c8a088']), spear: !monk && Math.random() < 0.5, left: Math.random() < 0.5 }); }
  makeAtlas(people, 9, 22, (p, f, px) => {
    const L = p.left, by = f ? -1 : 0;
    for (let y = -3; y <= 0; y++) { px(2, y, '#2a2420'); px(4, y, '#2a2420'); }
    for (let y = -10; y < -3; y++) for (let x = 1; x <= 5; x++) px(x, y + by, x === 5 ? mix(p.c, '#000000', 0.3) : p.c);
    if (p.cross) { px(3, -9 + by, p.cross); px(3, -8 + by, p.cross); px(3, -7 + by, p.cross); px(2, -8 + by, p.cross); px(4, -8 + by, p.cross); }
    for (let x = 2; x <= 4; x++) { px(x, -12 + by, p.skin); px(x, -11 + by, p.skin); }
    if (p.monk) { for (let x = 1; x <= 5; x++) px(x, -13 + by, p.c); px(1, -12 + by, p.c); px(5, -12 + by, p.c); }
    else { for (let x = 0; x <= 6; x++) px(x, -13 + by, '#6a6e78'); px(2, -14 + by, '#8a8e98'); px(3, -14 + by, '#8a8e98'); px(4, -14 + by, '#6a6e78'); }
    if (p.spear) { const sx = L ? 0 : 6, tilt = f === 2 ? 1 : 0; for (let y = -20; y < 0; y++) px(sx + (y < -12 ? tilt : 0), y, '#5a4636'); px(sx + tilt, -21, '#a8b0b8'); px(sx + tilt, -22, '#d8e0e8'); }
    if (f === 2 && !p.spear) { px(L ? 0 : 6, -12, p.skin); px(L ? 0 : 6, -13, p.skin); px(L ? 0 : 6, -14, p.skin); }
  });
}
function teutonArena() {
  const g = LARENA.g, w = WW, top = 190;
  g.fillStyle = '#4a4a52'; g.fillRect(0, top, w, 22); for (let x = 0; x < w; x += 16) { g.fillStyle = '#3a3a42'; g.fillRect(x, top, 1, 22); } g.fillStyle = '#6a6a74'; g.fillRect(0, top, w, 2); g.fillStyle = '#2a2a30'; g.fillRect(0, top + 20, w, 2);
  for (const x of [120, 360, 600]) { g.fillStyle = '#5a5a64'; g.fillRect(x - 6, top - 26, 12, 48); g.fillStyle = '#7a7a84'; g.fillRect(x - 6, top - 26, 2, 48); g.fillStyle = '#2a2420'; g.fillRect(x - 1, top - 20, 3, 6); }
  // ıslak arnavut kaldırımı
  for (let y = 212; y < H; y += 5) { const row = (y / 5) | 0; for (let x = -(row % 2) * 4; x < w; x += 8 + (row % 3)) { const c = pick(['#3a3c44', '#42444c', '#363840', '#4a4c54']); g.fillStyle = '#22242a'; g.fillRect(x, y, 8, 5); g.fillStyle = c; g.fillRect(x + 1, y + 1, 6, 3); g.fillStyle = '#6a6e7a'; g.fillRect(x + 1, y + 1, 3, 1); } }
  for (const [x, y, rx] of [[90, 238, 26], [300, 262, 34], [520, 230, 22], [660, 256, 30]]) for (let yy = -3; yy <= 3; yy++) { const ww = R(rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / 11))); g.fillStyle = yy < 0 ? '#5a6274' : '#4a5264'; g.fillRect(x - ww, y + yy, ww * 2, 1); if (yy === -1) { g.fillStyle = '#8a92a4'; g.fillRect(x - ww + 4, y + yy, R(ww * 0.7), 1); } }
  for (let i = 0; i < 60; i++) { g.fillStyle = pick(['#4a3a2a', '#3a2e22', '#8a7a4a']); g.fillRect(R(rnd(0, w)), R(rnd(214, H)), R(rnd(1, 4)), 1); }
  seg(g, { x: 200, y: 254 }, { x: 236, y: 249 }, 1, '#4a3626'); seg(g, { x: 560, y: 262 }, { x: 586, y: 266 }, 1, '#4a3626');
}
function teutonAwn() {
  const g = LAWN.g, w = LAWN.w;
  for (const [x0, d] of [[0, 1], [w, -1]]) { for (let y = 0; y < 60; y++) { const ww = R(46 * (1 - Math.sqrt(y / 60))); g.fillStyle = '#121218'; g.fillRect(d > 0 ? x0 : x0 - ww, y, ww, 1); g.fillStyle = '#2a2a34'; g.fillRect(d > 0 ? x0 + ww - 1 : x0 - ww, y, 1, 1); } }
  g.fillStyle = '#121218'; g.fillRect(0, 0, w, 4);
}
function teutonFore() {
  const g = LFORE.g, w = LFORE.w;
  for (let x = 0; x < w; x++) { const h = 3 + Math.sin(x * 0.06) * 2 + Math.sin(x * 0.21); g.fillStyle = '#1e1a18'; g.fillRect(x, R(H - h), 1, R(h)); }
  for (let i = 0; i < 8; i++) { const x = R(rnd(0, w)); seg(g, { x, y: H - 2 }, { x: x + rnd(-14, 14), y: H - rnd(10, 18) }, 1, '#2a2420'); }
}


// ---------- dinamik ortam çizimleri ----------
function drawLayer(L, cam) { ctx.drawImage(L.c, -R(cam * L.p), 0); }
function drawCrowd(cam) {
  const t = game.tick, ex = game.excite, ox = -R(cam * LSTAND.p), A = LSTAND.atlas, CW = LSTAND.CW, CH = LSTAND.CH;
  const wave = game.wave > 0;
  for (const c of crowd) {
    const x = c.x + ox; if (x < -6 || x > W + 6) continue;
    const s = Math.sin(t * c.sp + c.ph);
    let f = 0;
    if (ex > 0.12 && s > 0.35 - ex * 0.3) f = ex > 0.55 && s > 0.6 ? 2 : 1;
    if (wave && Math.sin(t * 0.09 - (c.x - ox * 0) * 0.035) > 0.75) f = 2;
    ctx.drawImage(A, c.ax + f * CW, c.ay, CW, CH, x - 1, c.y - CH + 1, CW, CH);
  }
  if (game.state === 'finish' && game.fin.phase !== 'done' && LSTAND.emp) { // imparator: başparmak aşağı (pollice verso)
    const e = LSTAND.emp, ex = e.x + ox;
    ctx.fillStyle = '#d9a77c'; ctx.fillRect(ex + 2, e.y, 5, 1); ctx.fillRect(ex + 6, e.y + 1, 1, 2 + ((t >> 4) & 1));
    ctx.fillStyle = '#7d3784'; ctx.fillRect(ex + 1, e.y, 2, 2);
  }
}
function drawArenaDyn() {
  const t = game.tick;
  for (const b of banners) {
    for (let y = 0; y < 22; y++) {
      const sway = R(Math.sin(t * 0.05 + y * 0.25 + b.x) * (y / 22) * 2);
      ctx.fillStyle = y === 21 ? '#d9b55a' : b.c; ctx.fillRect(b.x + sway, b.y + y, 9, 1);
      ctx.fillStyle = mix(b.c, '#000000', 0.3); ctx.fillRect(b.x + sway + 7, b.y + y, 2, 1);
    }
    ctx.fillStyle = '#d9b55a'; ctx.fillRect(b.x - 1, b.y - 1, 11, 1);
  }
}

// ============================================================
//  Pozlar (derece) — 0 = aşağı, 90 = ileri, 180 = yukarı
//  su/sf: kalkan kolu  wu/wf: kılıç kolu  sw: kılıç  bt/bs: arka bacak  ft/fs: ön bacak
// ============================================================
const P = (lean, su, sf, wu, wf, sw, bt, bs, ft, fs, hy = 0) => ({ lean, su, sf, wu, wf, sw, bt, bs, ft, fs, hy });
const POSES = {
  idle:    P(6, 30, 75, 12, 70, 105, -20, -6, 22, 6, 1),
  lightW:  P(-8, 40, 85, -58, -28, 205, -26, -10, 18, 6, 3),
  lightA:  P(18, 15, 35, 85, 92, 93, -38, -16, 36, 12, 2),
  heavyW:  P(-16, 25, 55, 168, 196, 228, -16, -6, 30, 8, 4),
  heavyA:  P(30, 5, 15, 62, 42, 32, -42, -22, 42, 22, 4),
  block:   P(2, 78, 98, 0, 45, 125, -26, -10, 26, 12, 3),
  hit:     P(-24, 10, 35, -20, 25, 80, -10, 0, 16, 6, 1),
  blockBlade: P(2, 60, 120, 55, 130, 150, -26, -10, 26, 12, 3),
  hitHigh: P(-38, -10, 20, -40, 10, 70, -6, 2, 20, 8, 0),       // kafaya: geriye savrulur
  hitLow:  P(30, 40, 20, 30, 10, 40, -18, -4, 26, 14, 4),       // karna: iki büklüm
  lightF:  P(24, 10, 30, 105, 130, 140, -40, -18, 38, 14, 3),   // savuruşun devamı
  heavyF:  P(38, 5, 15, 40, 16, 6, -46, -26, 46, 24, 7),
  stagger: P(-30, -30, -10, -35, 5, 60, -4, 0, 26, 8, 1),
  dodge:   P(-20, 45, 70, -10, 45, 120, -42, -10, 30, 34, 5),
  win:     P(-4, 25, 60, 165, 175, 178, -18, -6, 20, 6, 0)
};
const ATK = {
  light: { f: null, k: 'light', wind: 9, act: 5, rec: 13, dmg: 8, cost: 14, kb: 2.2, stun: 15, lunge: 2.2, gdmg: 1.4, w: POSES.lightW, a: POSES.lightA },
  heavy: { f: null, k: 'heavy', wind: 21, act: 6, rec: 24, dmg: 19, cost: 28, kb: 4.5, stun: 26, lunge: 3.4, gdmg: 2.4, w: POSES.heavyW, a: POSES.heavyA }
};
ATK.light.f = POSES.lightF; ATK.heavy.f = POSES.heavyF;
const L = { thigh: 11, shin: 11, torso: 17, upper: 9, fore: 9, blade: 16 };

// ============================================================
//  Dövüşçü
// ============================================================
// Gölgeli uzuv: dış çizgi + ana renk + gölgede kalan yarı + güneşe (sola/yukarı) bakan kenarda ışık
function sLimb(g, a, b, d, mid, dk, lt) {
  limb(g, a, b, d, mid);
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  let nx = -dy / l, ny = dx / l;
  if (nx > 0.05 || (Math.abs(nx) <= 0.05 && ny > 0)) { nx = -nx; ny = -ny; }   // n: ışığa bakan taraf
  const o = (d - 1) / 2;
  if (d >= 3) { const k = o * 0.7; seg(g, { x: a.x - nx * k, y: a.y - ny * k }, { x: b.x - nx * k, y: b.y - ny * k }, Math.max(1, Math.floor(d / 2)), dk); }
  seg(g, { x: a.x + nx * o, y: a.y + ny * o }, { x: b.x + nx * o, y: b.y + ny * o }, 1, lt);
}
function sandal(g, heel, toe, C, back) {
  limb(g, heel, toe, 2, back ? C.leatherD : C.leather);
  g.fillStyle = C.leatherD; g.fillRect(R((heel.x + toe.x) / 2), R(heel.y) - 2, 1, 2);
}
// Paleti ışık/gölge tonlarıyla genişlet
function ramp(p) {
  const o = { ...p };
  const add = (k, base) => { o[k + 'L'] = mix(base, '#fff1d6', 0.32); o[k + 'D'] = o[k + 'D'] || mix(base, '#2a1420', 0.3); o[k + 'DD'] = mix(o[k + 'D'], '#1a0c14', 0.35); };
  for (const k of ['skin', 'metal', 'cloth', 'shield', 'manica', 'crest', 'belt', 'rim', 'blade', 'leg', 'mail', 'cape', 'lacquer', 'fur']) if (p[k]) add(k, p[k]);
  o.skinL = mix(p.skin, '#ffd9a8', 0.42);
  o.bladeD = mix(p.blade, '#3a3a4a', 0.45);
  o.leather = '#6a4024'; o.leatherD = '#3e2414';
  return o;
}
const PALS = {
  murmillo: ramp({ skin: '#c88a5c', skinD: '#9e6640', cloth: '#9b2b24', clothD: '#6e1d18', metal: '#c99538', metalD: '#8a5f22', crest: '#c4302a', crestD: '#8a1f1a',
              shield: '#a3342b', shieldD: '#7a231c', rim: '#e0b04e', blade: '#d8dee3', hilt: '#5a3a22', belt: '#d9a441', manica: '#b9b2a6', manicaD: '#857e72' }),
  thraex:   ramp({ skin: '#b77a4d', skinD: '#8a5634', cloth: '#2d5a7b', clothD: '#1d3c53', metal: '#a7aeb2', metalD: '#6d7478', crest: '#c9a04a', crestD: '#8f6e2a',
              shield: '#2f6b5e', shieldD: '#1f4a40', rim: '#c9a04a', blade: '#cfd6db', hilt: '#3e2a1c', belt: '#b98a3a', manica: '#a69d90', manicaD: '#746c61' })
};
const FLASH = new Proxy({}, { get: () => '#fff4e8' });

class Fighter {
  configure(s) {
    Object.assign(this, { name: s.name, kind: s.kind, helm: s.helm, body: s.body, legs: s.legs, cape: !!s.cape, capeCross: !!s.capeCross, fur: !!s.fur, weapon: s.weapon, shieldType: s.shield, emblem: s.emblem || null, manica: !!s.manica, tattoo: !!s.tattoo });
    this.pal = PALS[s.kind]; this.reach = WEAPONS[s.weapon].reach;
  }
  constructor(name, kind, weapon, shieldType) { this.name = name; this.kind = kind; this.weapon = weapon; this.shieldType = shieldType; this.pal = PALS[kind]; }
  reset(x, face) {
    Object.assign(this, { x, face, vx: 0, hp: 100, dhp: 100, st: 100, state: 'idle', t: 0, pose: { ...POSES.idle }, rot: 0, rotV: 0,
      flash: 0, wounds: [], atk: null, hitDone: false, trail: [], walkPh: 0, walkAmp: 0, invuln: false, buffer: null, dead: false,
      landed: false, stun: 0, swordBlood: 0, dripT: 0, guardFlash: 0, stepAcc: 0, spose: null, stepT: 0, lastState: '', headless: false, helmetless: false, noWeapon: false, noShield: false, fallDir: -1, finPose: null, finK: 0.2, hitPose: null, sway: 0, swayV: 0, walkTo: null, noFace: false });
  }
  set(s) { this.state = s; this.t = 0; }
  canAct() { return this.state === 'idle' || this.state === 'walk' || this.state === 'block'; }

  // pozdan eklem noktaları (ayak tabanına göre), ölüm dönüşü uygulanmış dünya koordinatları
  joints(pose = this.drawPose()) {
    const p = pose, f = this.face;
    const legExt = (t, s) => Math.cos(t * DEG) * L.thigh + Math.cos(s * DEG) * L.shin;
    const ext = Math.max(legExt(p.bt, p.bs), legExt(p.ft, p.fs));
    const hip = { x: 0, y: -ext + p.hy };
    const dir = (a, len, o) => ({ x: o.x + Math.sin(a * DEG) * len * f, y: o.y + Math.cos(a * DEG) * len });
    const J = { hip };
    J.bk = dir(p.bt, L.thigh, hip); J.bf = dir(p.bs, L.shin, J.bk);
    J.fk = dir(p.ft, L.thigh, hip); J.ff = dir(p.fs, L.shin, J.fk);
    J.neck = dir(180 - p.lean, L.torso, hip);
    J.head = dir(180 - p.lean * 0.6, 6, J.neck);
    J.sh = dir(180 - p.lean, L.torso - 2, hip);
    J.se = dir(p.su, L.upper, J.sh); J.sha = dir(p.sf, L.fore, J.se);
    J.we = dir(p.wu, L.upper, J.sh); J.wh = dir(p.wf, L.fore, J.we);
    const WG = WEAPONS[this.weapon];
    J.mid = dir(p.sw, WG.mid, J.wh); J.tip = WG.curve ? dir(p.sw + WG.curve, WG.tip, J.mid) : dir(p.sw, WG.tip, J.wh);
    const c = Math.cos(this.rot), s = Math.sin(this.rot), ox = this.x, oy = GROUND;
    for (const k in J) { const q = J[k]; J[k] = { x: ox + q.x * c - q.y * s, y: oy + q.x * s + q.y * c }; }
    // gövde eksenleri (kask detayları için)
    const ux = J.neck.x - J.hip.x, uy = J.neck.y - J.hip.y, ul = Math.hypot(ux, uy) || 1;
    J.u = { x: ux / ul, y: uy / ul };
    J.fw = { x: -J.u.y * f, y: J.u.x * f };
    return J;
  }
  drawPose() {
    const p = { ...(this.spose || this.pose) };
    if (this.walkAmp > 0.01) {
      const s = Math.sin(this.swalk ?? this.walkPh), a = this.walkAmp;
      p.bt += s * 22 * a; p.ft -= s * 22 * a;
      p.bs = p.bt - (8 + Math.max(0, -s) * 22) * a; p.fs = p.ft - (8 + Math.max(0, s) * 22) * a;
      p.hy += Math.abs(Math.cos(this.walkPh)) * -1 * a;
      p.su += s * 4 * a; p.wu -= s * 5 * a;
    }
    if (this.shieldType === 'none' && !this.noWeapon && this.state !== 'fin' && this.state !== 'dead' && this.state !== 'dying') { p.su = p.wu - 6; p.sf = p.wf + 4; }
    if (this.state === 'idle' || this.state === 'block') p.hy += (Math.sin(game.tick * 0.07 + (this.face > 0 ? 0 : 2)) > 0.3 ? 1 : 0);
    return p;
  }

  update(inp, opp) {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (LV.def.breath && !this.headless && !this.dead && (game.tick + (this.face > 0 ? 0 : 40)) % 80 === 0) { const J = this.joints(); parts.push({ t: 'v', x: J.head.x + this.face * 6, y: J.head.y + 2, vx: this.face * 0.25, vy: -0.08, life: 50, max: 50 }); }
    if (this.guardFlash > 0) this.guardFlash--;
    if (!this.dead && this.state !== 'dodge' && !this.noFace) this.face = opp.x > this.x ? 1 : -1;

    if (inp.light) this.buffer = { k: 'light', t: 8 };
    if (inp.heavy) this.buffer = { k: 'heavy', t: 8 };
    if (inp.dodge) this.buffer = { k: 'dodge', t: 6 };
    if (this.buffer && --this.buffer.t <= 0) this.buffer = null;

    let target = POSES.idle, k = 0.3, moving = 0;
    switch (this.state) {
      case 'idle': case 'walk': case 'block': {
        const b = this.buffer;
        if (b && game.state === 'fight') {
          if (b.k === 'dodge' && this.st >= 10) {
            this.st -= 16; this.set('dodge'); this.vx = -this.face * 3.4; this.buffer = null; SFX.swish(false); dust(this.x, 6);
          } else if ((b.k === 'light' || b.k === 'heavy') && this.st >= ATK[b.k].cost * 0.4) {
            this.atk = ATK[b.k]; this.st -= this.atk.cost; this.set('windup'); this.hitDone = false; this.buffer = null;
          }
        }
        if (this.canAct()) {
          if (inp.block && this.st > 0 && game.state === 'fight') { if (this.state !== 'block') this.set('block'); this.vx *= 0.6; target = this.shieldType === 'none' ? POSES.blockBlade : POSES.block; k = 0.45; }
          else {
            const mv = game.state === 'fight' ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0;
            if (mv) {
              const back = mv * this.face < 0;
              this.vx += mv * 0.32; const mx = back ? 0.85 : 1.15; this.vx = clamp(this.vx, -mx, mx);
              this.state = 'walk'; moving = 1; this.walkPh += 0.2 * mv * this.face;
              this.stepAcc += Math.abs(this.vx); if (this.stepAcc > 14) { this.stepAcc = 0; SFX.step(); if (LV.def.footprints) { const J = this.joints(); for (const ft of [J.bf, J.ff]) { stamp(ft.x, GROUND + 1 + rnd(-1, 1), LV.def.footprints, 3); } } }
            } else if (this.state !== 'idle') this.state = 'idle';
          }
        }
        break;
      }
      case 'windup':
        target = this.atk.w; k = this.atk.k === 'heavy' ? 0.16 : 0.28;
        if (this.t >= this.atk.wind) { this.set('active'); this.trail = []; SFX.swish(this.atk.k === 'heavy'); this.vx += this.face * this.atk.lunge; if (this.atk.k === 'heavy') dust(this.x - this.face * 4, 4); }
        break;
      case 'active':
        target = this.atk.a; k = 0.6;
        if (!this.hitDone) this.checkHit(opp);
        if (this.t >= this.atk.act) this.set('recover');
        break;
      case 'recover':
        target = this.t < 8 ? this.atk.f : POSES.idle; k = this.t < 8 ? 0.3 : 0.12;
        if (this.t >= this.atk.rec) this.set('idle');
        break;
      case 'fin': target = this.finPose || POSES.idle; k = this.finK; break;
      case 'dying': target = FP.kneel; k = 0.16; if (this.t >= 24) this.set('dead'); break;
      case 'hit': target = this.hitPose || POSES.hit; k = 0.45; if (this.t >= this.stun) this.set('idle'); break;
      case 'stagger': target = POSES.stagger; k = 0.2; if (this.t >= 46) this.set('idle'); break;
      case 'dodge': target = POSES.dodge; k = 0.4; this.invuln = this.t > 1 && this.t < 12; if (this.t >= 17) { this.invuln = false; this.set('idle'); } break;
      case 'win': target = POSES.win; k = 0.08; break;
      case 'dead':
        target = POSES.hit; k = 0.2;
        if (!this.landed) {
          const goal = this.face * this.fallDir * 86 * DEG;
          this.rotV += 0.0045 * Math.sign(goal); this.rot += this.rotV;
          if (Math.abs(this.rot) >= Math.abs(goal)) {
            this.rot = goal; this.landed = true; SFX.thud(); game.feedback(0.7, 0, -this.face); fxWorld.spawn(FX.bluntHit, { x: this.x - this.face * 22, y: GROUND + 2, palette: PAL.sand, height: 2, seed: R(rnd(1, 99)) });
            const J = this.joints(); dust((J.hip.x + J.neck.x) / 2, 14);
            game.pools.push({ x: (J.hip.x + J.neck.x) / 2, y: GROUND + 2, r: 1, max: rnd(10, 14) });
          }
        }
        break;
    }
    if (this.state !== 'fin') this.walkAmp += ((moving ? 1 : 0) - this.walkAmp) * 0.25; else this.walkAmp *= 0.9;
    // ikincil hareket: sorguç ve peştamal hıza gecikmeli yay gibi eşlik eder
    this.swayV += (-this.vx * this.face * 1.8 - this.sway) * 0.12 + (this.state === 'active' ? -this.face * this.face * 0.6 : 0); this.swayV *= 0.8;
    this.sway = clamp(this.sway + this.swayV, -4, 4);

    // trail
    if (this.state === 'active' || (this.state === 'recover' && this.t < 4)) { const J = this.joints(); this.trail.push({ x: J.tip.x, y: J.tip.y, m: J.mid }); if (this.trail.length > 6) this.trail.shift(); }
    else if (this.trail.length) { this.trail.shift(); if (this.state !== 'recover') this.trail.length = 0; }

    if (!['windup', 'active', 'dodge', 'dead', 'stagger'].includes(this.state)) this.st = Math.min(100, this.st + (this.state === 'block' ? 0.12 : 0.42));
    if (this.st < 0) this.st = 0;

    this.x += this.vx; this.vx *= 0.82;
    if (!this.dead) this.x = clamp(this.x, 16, WW - 16);
    for (const key in target) this.pose[key] += (target[key] - this.pose[key]) * k;
    // pozu sprite karesi gibi tut: animFps adımlarıyla güncelle (vuruş anında iki kat sık)
    const stepN = Math.max(1, Math.round(60 / TUNE.animFps / (this.state === 'active' || this.state === 'fin' ? 2 : 1)));
    if (!this.spose || this.state !== this.lastState || ++this.stepT >= stepN) { this.spose = { ...this.pose }; this.swalk = this.walkPh; this.stepT = 0; }
    this.lastState = this.state;
    this.dhp += (this.hp - this.dhp) * (this.dhp > this.hp + 0.5 ? 0.04 : 1);

    // yaralıyken kan damlaması
    if (this.wounds.length && this.hp < 55 && !this.dead && ++this.dripT > (this.hp < 25 ? 18 : 34)) {
      this.dripT = 0; const J = this.joints(), w = pick(this.wounds);
      const px = J.hip.x + (J.neck.x - J.hip.x) * w.t, py = J.hip.y + (J.neck.y - J.hip.y) * w.t;
      blood(px, py, 1, 0, 0.3, 0.1);
    }
  }

  checkHit(opp) {
    if (opp.invuln || opp.dead) return;
    const J = this.joints(), oJ = opp.joints();
    const top = Math.min(oJ.head.y - 5, oJ.neck.y - 4), x0 = opp.x - 7, x1 = opp.x + 7;
    const pts = [];
    for (let i = 0; i <= 6; i++) { const a = i <= 3 ? J.wh : J.mid, b = i <= 3 ? J.mid : J.tip, t = i <= 3 ? i / 3 : (i - 3) / 3; pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); }
    const hitPt = pts.slice().reverse().find(p => p.x >= x0 && p.x <= x1 && p.y >= top && p.y <= GROUND);
    if (!hitPt) return;
    this.hitDone = true;
    const a = this.atk, heavy = a.k === 'heavy', f = this.face;
    // kesik yönü: kılıç ucunun son karedeki hareketi
    const tr = this.trail; let sdx = f, sdy = heavy ? 0.9 : -0.25;
    if (tr.length >= 2) { const p1 = tr[tr.length - 1], p0 = tr[tr.length - 2]; if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 1) { sdx = p1.x - p0.x; sdy = p1.y - p0.y; } }
    const sn = Math.hypot(sdx, sdy) || 1; sdx /= sn; sdy /= sn;
    const blocked = opp.state === 'block' && opp.face === -f;
    if (blocked) {
      opp.st -= a.dmg * a.gdmg; opp.guardFlash = 4;
      const bj = opp.shieldType === 'none' ? oJ.mid : oJ.sha, sp = { x: bj.x + f * -2, y: clamp(hitPt.y, bj.y - 8, bj.y + 6) };
      sparks(sp.x, sp.y, heavy ? 22 : 12, -f);
      SFX.clang(heavy); game.feedback(heavy ? 0.55 : 0.32, msF(TUNE.hitstopBlockMs) + (heavy ? 2 : 0), f, [this, opp]);
      fxWorld.spawn(FX.parry, { x: sp.x, y: GROUND, height: GROUND - sp.y, seed: R(rnd(1, 99)), flip: f < 0 });
      opp.vx += f * a.kb * 0.7; this.vx -= f * 1.2;
      if (opp.st <= 0) {
        opp.st = 0; opp.set('stagger'); SFX.crack(); game.feedback(0.8, msF(TUNE.hitstopHeavyMs), f, [this, opp]); game.flash = 0.35; popup('GUARD BREAK', opp.x, oJ.head.y - 14, '#ffd34d'); game.excite = Math.min(1, game.excite + 0.3);
      }
      return;
    }
    let dmg = a.dmg, label = null;
    if (opp.state === 'stagger') { dmg *= 1.5; label = 'CRITICAL'; }
    else if (opp.state === 'windup') { dmg *= 1.25; label = 'COUNTER'; }
    opp.hp = Math.max(0, opp.hp - dmg); opp.flash = 3; opp.set('hit'); opp.stun = a.stun; opp.vx += f * a.kb;
    const rel = (hitPt.y - oJ.head.y) / Math.max(1, GROUND - oJ.head.y);
    opp.hitPose = rel < 0.22 ? POSES.hitHigh : rel > 0.5 ? POSES.hitLow : POSES.hit;
    opp.wounds.push({ t: clamp(1 - (hitPt.y - oJ.neck.y) / Math.max(1, oJ.hip.y - oJ.neck.y), 0.15, 0.95), s: rnd(-1.5, 1.5), dx: sdx, dy: sdy, f: opp.face, len: heavy ? R(rnd(6, 8)) : R(rnd(3, 5)), drip: R(rnd(0, 3)) });
    if (opp.wounds.length > 7) opp.wounds.shift();
    this.swordBlood = Math.min(5, this.swordBlood + (heavy ? 2 : 1));
    slashMark(hitPt.x, hitPt.y, sdx, sdy, heavy); bloodSpray(hitPt.x, hitPt.y, sdx, sdy, heavy);
    SFX.flesh(heavy); game.feedback(heavy || label ? 0.78 : 0.42, msF(heavy ? TUNE.hitstopHeavyMs : TUNE.hitstopLightMs), f, [this, opp]);
    if (heavy || label === 'CRITICAL') { fxWorld.spawn(FX.critHit, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: PAL.blood, flip: f < 0, seed: R(rnd(1, 99)) }); game.flash = 0.22; }
    else fxWorld.spawn(FX.hitSpark, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: pick([PAL.bloodSpark, PAL.blood]), angle: Math.atan2(sdy, sdx), seed: R(rnd(1, 99)) });
    game.excite = Math.min(1, game.excite + (heavy ? 0.35 : 0.18));
    if (heavy || label) SFX.crowd(0.3);
    if (label) popup(label, opp.x, oJ.head.y - 14, label === 'CRITICAL' ? '#ff5a3c' : '#9fd3ff');
    if (opp.hp <= 0) game.ko(this, opp, hitPt);
  }

  // ---- kafa: kask tipine göre (kopan kafa / düşen kask da bunu kullanır)
  drawHelmet(g, hd, fw, u, C, sway = 0, bare = false) {
    const at = (o, a, b) => ({ x: o.x + fw.x * a + u.x * b, y: o.y + fw.y * a + u.y * b });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const fl = this.flash > 0, type = bare ? 'bare' : this.helm;
    const face = () => { const e = at(hd, 2.5, 0.5); P(e.x, e.y, '#140c08'); };
    const beard = (c, big) => { for (const [a, b, d] of big ? [[1, -3, 4], [3, -4, 4], [1, -5, 3], [3, -6, 3], [2, -7, 2]] : [[2, -3, 3], [3, -4, 3], [2, -5, 2]]) { const q = at(hd, a, b); dot(g, q.x, q.y, d, c); } };
    if (type === 'bare') {
      dot(g, hd.x, hd.y, 11, OUT); dot(g, hd.x, hd.y, 9, C.skin);
      dot(g, hd.x - fw.x * 1.5 + u.x * 1.5, hd.y - fw.y * 1.5 + u.y * 1.5, 7, C.hair || '#2a1a12'); face();
      if (C.beard) beard(C.beard, this.kind === 'viking');
      for (let i = 0; i < 4; i++) { const q = at(hd, 1 - i * 0.5, 3 - i * 1.6); P(q.x, q.y, i % 2 ? '#7a0f0f' : '#b3201c'); }
      return;
    }
    if (type === 'murmillo' || type === 'thraex') {
      dot(g, hd.x, hd.y, 13, OUT); dot(g, hd.x, hd.y, 11, C.metal);
      dot(g, hd.x + fw.x * 1.5 - u.x, hd.y + fw.y * 1.5 - u.y, 7, C.metalD);
      dot(g, hd.x, hd.y, 9, C.metal);
      { const q = at(hd, -2, 3); dot(g, q.x, q.y, 4, C.metalL); const s = at(hd, -2, 4); P(s.x, s.y, fl ? C.metal : '#fffbe8'); }
      seg(g, at(hd, -6, -4), at(hd, 7, -4), 2, C.metalD); seg(g, at(hd, -5, -5), at(hd, 7, -5), 1, C.metalDD);
      seg(g, at(hd, -6, -3), at(hd, -4, 2), 1, C.metalD);
      const vis = at(hd, 2, 1);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q = at(vis, i, j - 1); P(q.x, q.y, (i + j) % 2 ? C.metalD : '#140c08'); }
      if (type === 'murmillo') {
        const pts = [];
        for (let a = -75; a <= 85; a += 12) { const r = 8, k = (a + 75) / 160; pts.push([at(hd, Math.sin(a * DEG) * r * 0.9 - 1 + sway * k * 1.5, Math.cos(a * DEG) * r), at(hd, Math.sin(a * DEG) * (r + 1) * 0.9 - 1 + sway * k * 1.8, Math.cos(a * DEG) * (r + 1)), a]); }
        for (const [q] of pts) dot(g, q.x, q.y, 5, OUT);
        for (const [q, q2, a] of pts) { dot(g, q.x, q.y, 3, (a / 12 | 0) % 2 ? C.crest : C.crestD); P(q2.x, q2.y, C.crestL); }
      } else {
        const p0 = at(hd, -2, 5), p1 = at(hd, 2 + sway * 0.6, 11), p2 = at(hd, 7 + sway, 10), p3 = at(hd, 8 + sway, 7);
        limb(g, p0, p1, 3, C.crest); limb(g, p1, p2, 2, C.crest); limb(g, p2, p3, 1, C.crest); seg(g, at(hd, -1, 6), p1, 1, C.crestL); P(p2.x, p2.y, C.crestD);
      }
      return;
    }
    if (type === 'viking') { // spangenhelm: sivri kubbe, burun siperi, yüz ve sakal açıkta
      dot(g, hd.x, hd.y, 11, OUT); dot(g, hd.x, hd.y, 9, C.skin); face();
      beard(OUT, true); beard(C.beard, true);
      const top = at(hd, -0.5, 7);
      poly(g, [at(hd, -5.5, 0.5), at(hd, -4, 4), top, at(hd, 3.5, 4), at(hd, 5, 0.5)], OUT);
      poly(g, [at(hd, -4.5, 1), at(hd, -3.5, 3.5), at(hd, -0.5, 5.8), at(hd, 3, 3.5), at(hd, 4, 1)], C.metal);
      seg(g, at(hd, -0.5, 6), at(hd, -0.5, 1), 1, C.metalL); seg(g, at(hd, -5, 1), at(hd, 4.5, 1), 1, C.metalD);
      seg(g, at(hd, 4, 1), at(hd, 4.5, -2.5), 2, OUT); seg(g, at(hd, 4, 1), at(hd, 4.5, -2), 1, C.metal);   // burun siperi
      { const q = at(hd, -2.5, 3); P(q.x, q.y, fl ? C.metal : '#f4f8ff'); }
      return;
    }
    if (type === 'wolf') { // kurt postu başlık
      dot(g, hd.x, hd.y, 13, OUT); dot(g, hd.x, hd.y, 11, C.fur);
      dot(g, hd.x + fw.x * 2 - u.x, hd.y + fw.y * 2 - u.y, 6, C.skin); face();
      beard(C.beard, true);
      limb(g, at(hd, 0, 4), at(hd, 7, 3), 3, C.fur); P(at(hd, 7.5, 3).x, at(hd, 7.5, 3).y, '#0a0606');        // burun
      for (const [a, b] of [[-3, 7], [0, 7.5]]) { const q = at(hd, a, b); dot(g, q.x, q.y, 3, OUT); dot(g, q.x, q.y, 2, C.furD); } // kulaklar
      { const q = at(hd, 4, 4.5); P(q.x, q.y, '#ffd040'); }
      for (const b of [-2, -5, -8]) { const q = at(hd, -5 + sway * 0.3, b); dot(g, q.x, q.y, 4, C.furD); }
      for (let i = 0; i < 5; i++) { const q = at(hd, -3 + i * 1.5, 5 - (i % 2)); P(q.x, q.y, C.furL); }
      return;
    }
    if (type === 'kabuto') { // samuray miğferi: lake kase, yelpaze ense koruması, altın boynuzlar, kırmızı maske
      for (let i = 0; i < 3; i++) { const a = at(hd, -2, 1 - i * 2.2), b = at(hd, -8 - i * 0.8 + sway * 0.3, -2 - i * 2.6); limb(g, a, b, 2, i % 2 ? C.metalD : C.metal); }
      dot(g, hd.x, hd.y, 13, OUT); dot(g, hd.x, hd.y, 11, C.metal);
      for (let k = -4; k <= 4; k += 2) { const q = at(hd, k, 4.5 - Math.abs(k) * 0.3); P(q.x, q.y, C.metalL); }
      dot(g, at(hd, 3, -2).x, at(hd, 3, -2).y, 6, OUT); dot(g, at(hd, 3, -2).x, at(hd, 3, -2).y, 4, C.mask);
      { const q = at(hd, 4, -3); P(q.x, q.y, '#f0e0c0'); const e = at(hd, 3, 0.5); P(e.x, e.y, '#140c08'); }
      seg(g, at(hd, -6, 0), at(hd, 6, 0), 2, C.metalD);
      limb(g, at(hd, 2, 4), at(hd, 4, 12), 2, C.gold); limb(g, at(hd, 3, 4), at(hd, 8, 10), 1, C.gold);   // kuwagata
      dot(g, at(hd, 3, 4).x, at(hd, 3, 4).y, 3, C.gold);
      return;
    }
    if (type === 'topknot') { // ronin: tepe topuzu ve alın bandı
      dot(g, hd.x, hd.y, 11, OUT); dot(g, hd.x, hd.y, 9, C.skin);
      dot(g, hd.x - fw.x * 1.5 + u.x * 1.5, hd.y - fw.y * 1.5 + u.y * 1.5, 7, C.hair); face();
      { const s = at(hd, 2, -3); P(s.x, s.y, C.skinD); }
      limb(g, at(hd, -1, 4), at(hd, 2, 7), 2, C.hair);
      seg(g, at(hd, -5, 2), at(hd, 5, 2), 2, OUT); seg(g, at(hd, -4.5, 2), at(hd, 4.5, 2), 1, '#f0ece0');
      { const q = at(hd, 4, 2); P(q.x, q.y, '#c42a22'); }
      seg(g, at(hd, -5, 2), at(hd, -9 + sway, 0), 1, '#f0ece0'); seg(g, at(hd, -5, 1), at(hd, -8 + sway * 1.2, -2), 1, '#d8d4c8');
      return;
    }
    if (type === 'greathelm') { // Cermen şövalyesi: düz tepeli varil miğfer, siyah sorguç
      limb(g, at(hd, -2, 6), at(hd, -5 + sway, 12), 3, '#141014'); limb(g, at(hd, 0, 6), at(hd, -1 + sway * 0.6, 13), 2, '#1e1a20');
      const pts = [at(hd, -5.5, 6.5), at(hd, 5.5, 6.5), at(hd, 6, -6.5), at(hd, -5, -6.5)];
      polyOut(g, pts, C.metal);
      seg(g, at(hd, -4.5, 5.5), at(hd, -4.5, -5.5), 2, C.metalD); seg(g, at(hd, 4.5, 6), at(hd, 5, -6), 1, C.metalL);
      seg(g, at(hd, 1.5, 1), at(hd, 6, 1), 1, '#0a0808'); seg(g, at(hd, 3.5, 4), at(hd, 3.5, -5), 1, C.metalD);   // göz yarığı, haç takviye
      for (const b of [-2, -3.5]) for (const a of [4.5, 2.5]) { const q = at(hd, a, b); P(q.x, q.y, '#0a0808'); }
      { const q = at(hd, -2, 5); P(q.x, q.y, fl ? C.metal : '#ffffff'); }
      return;
    }
    if (type === 'bascinet') { // sivri bascinet ve "köpek burunlu" vizör
      for (const [a, b] of [[-3, -5], [0, -6], [3, -5.5]]) { const q = at(hd, a, b); dot(g, q.x, q.y, 4, C.mail); }
      dot(g, hd.x, hd.y, 13, OUT); dot(g, hd.x, hd.y, 11, C.metal);
      limb(g, at(hd, -2, 4), at(hd, -4.5, 8.5), 2, C.metal);
      polyOut(g, [at(hd, 1.5, 3.5), at(hd, 9.5, -1), at(hd, 1.5, -4.5)], C.metalL);
      seg(g, at(hd, 2.5, 1), at(hd, 6, 0), 1, '#0a0808');
      for (const a of [4, 6]) { const q = at(hd, a, -2); P(q.x, q.y, '#0a0808'); }
      { const q = at(hd, -2, 3); dot(g, q.x, q.y, 3, C.metalL); }
      return;
    }
  }

  // ---- uzuvlar: bacak/kol stillerine göre
  drawLeg(g, hip, knee, foot, back, C, J) {
    const at = (o, a, b) => ({ x: o.x + J.fw.x * a + J.u.x * b, y: o.y + J.fw.y * a + J.u.y * b });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const mid = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const toe = at(foot, 4, 0), L = this.legs;
    const sk = back ? [C.skinD, C.skinDD, C.skin] : [C.skin, C.skinD, C.skinL];
    if (L === 'greave') {
      sLimb(g, hip, knee, 5, ...sk);
      sLimb(g, knee, foot, 4, ...(back ? [C.metalD, C.metalDD, C.metal] : [C.metal, C.metalD, C.metalL]));
      if (!back) { dot(g, knee.x, knee.y, 4, C.metal); P(knee.x - 1, knee.y - 1, C.metalL); for (let t = 0.3; t < 0.9; t += 0.3) { const q = mid(knee, foot, t); P(q.x, q.y, C.metalD); } }
      sandal(g, foot, toe, C, back);
    } else if (L === 'trousers') {
      const c = back ? [C.legD, C.legDD, C.leg] : [C.leg, C.legD, C.legL];
      sLimb(g, hip, knee, 5, ...c); sLimb(g, knee, foot, 4, ...c);
      for (let t = 0.1; t < 0.95; t += 0.2) { const a = mid(knee, foot, t), b = mid(knee, foot, t + 0.12); seg(g, at(a, -2, 0), at(b, 2, 0), 1, back ? C.wrapD : C.wrap); } // dolak sargısı
      limb(g, foot, toe, 3, back ? C.leatherD : C.leather);
    } else if (L === 'mail') {
      const c = back ? [C.mailD, C.mailDD, C.mail] : [C.mail, C.mailD, C.mailL];
      sLimb(g, hip, knee, 5, ...c); sLimb(g, knee, foot, 4, ...c);
      for (let t = 0.05; t < 1; t += 0.12) { for (const [a, b] of [[hip, knee], [knee, foot]]) { const q = mid(a, b, t); P(q.x + ((t * 50) | 0) % 2, q.y, back ? C.mailDD : C.mailD); } }
      dot(g, knee.x, knee.y, 4, back ? C.metalD : C.metal); if (!back) P(knee.x - 1, knee.y - 1, C.metalL);
      limb(g, foot, toe, 3, back ? C.metalD : C.metal);
    } else if (L === 'hakama') {
      const c = back ? [C.legD, C.legDD, C.leg] : [C.leg, C.legD, C.legL];
      sLimb(g, hip, knee, 7, ...c); sLimb(g, knee, at(foot, 0, 2), 6, ...c);
      seg(g, mid(hip, knee, 0.3), mid(knee, foot, 0.7), 1, back ? C.legDD : C.legD);       // pli
      limb(g, foot, toe, 2, '#e8e4d8'); P(toe.x, toe.y + 1, '#3a2a1a');                     // tabi + zori
    }
  }

  drawArm(g, sh, el, hand, back, C, J) {
    const mid = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const sk = back ? [C.skinD, C.skinDD, C.skin] : [C.skin, C.skinD, C.skinL], B = this.body;
    if (B === 'bare') {
      sLimb(g, sh, el, 4, ...sk);
      if (!back) { const q = mid(sh, el, 0.45); dot(g, q.x, q.y, 3, C.skin); P(q.x - 1, q.y - 1, C.skinL); }
      if (!back && this.manica) { sLimb(g, el, hand, 4, C.manica, C.manicaD, C.manicaL); for (let t = 0.2; t < 1; t += 0.25) { const q = mid(el, hand, t); dot(g, q.x, q.y, 2, C.manicaD); } }
      else sLimb(g, el, hand, 4, ...sk);
      if (this.tattoo && !back) for (let t = 0.2; t < 0.9; t += 0.25) { const q = mid(sh, el, t); P(q.x, q.y, '#2a3a7a'); }
    } else if (B === 'tunic') {
      const c = back ? [C.clothD, C.clothDD, C.cloth] : [C.cloth, C.clothD, C.clothL];
      sLimb(g, sh, el, 5, ...c); sLimb(g, el, hand, 4, ...sk);
      const r = mid(el, hand, 0.55); dot(g, r.x, r.y, 3, back ? C.metalD : C.gold);   // kol halkası
    } else if (B === 'mail') {
      const c = back ? [C.mailD, C.mailDD, C.mail] : [C.mail, C.mailD, C.mailL];
      sLimb(g, sh, el, 5, ...c); sLimb(g, el, hand, 4, ...c);
      for (let t = 0.1; t < 1; t += 0.15) for (const [a, b] of [[sh, el], [el, hand]]) { const q = mid(a, b, t); P(q.x + ((t * 40) | 0) % 2, q.y, back ? C.mailDD : C.mailD); }
    } else if (B === 'armor') {
      sLimb(g, sh, el, 4, '#1a1418', '#0a0808', '#3a3038'); sLimb(g, el, hand, 4, '#1a1418', '#0a0808', '#3a3038');
      for (let t = 0.2; t < 1; t += 0.3) { const q = mid(el, hand, t); P(q.x, q.y, C.gold); }
      // sode: omuz plakası
      const a = mid(sh, el, 0.05), b = mid(sh, el, 0.6);
      limb(g, a, b, back ? 5 : 6, back ? C.lacquerD : C.lacquer); for (const t of [0.25, 0.5, 0.75]) { const q = mid(a, b, t); P(q.x - 1, q.y, C.lace); P(q.x + 1, q.y, C.lace); P(q.x, q.y, back ? C.lacquerD : C.lacquerL); }
    } else if (B === 'gi') {
      const c = back ? [C.clothD, C.clothDD, C.cloth] : [C.cloth, C.clothD, C.clothL];
      sLimb(g, sh, el, 6, ...c); sLimb(g, el, mid(el, hand, 0.5), 6, ...c); sLimb(g, mid(el, hand, 0.5), hand, 3, ...sk);
    }
  }

  drawTorso(g, J, C) {
    const at = (o, a, b) => ({ x: o.x + J.fw.x * a + J.u.x * b, y: o.y + J.fw.y * a + J.u.y * b });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const mid = (a, b, t = 0.5) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const B = this.body, sw = this.sway, ch = mid(J.hip, J.neck, 0.78), ab = mid(J.hip, J.neck, 0.42);
    if (B === 'bare') {
      sLimb(g, J.hip, J.neck, 9, C.skin, C.skinD, C.skinL);
      seg(g, at(ch, -3, -1), at(ch, 3, -2), 1, C.skinD); seg(g, at(ch, 0, 2), at(ch, 0, -3), 1, C.skinD);
      for (let i = 0; i < 3; i++) { const q = at(ab, 1, -2 + i * 3); P(q.x, q.y, C.skinD); const q2 = at(ab, -1, -2 + i * 3); P(q2.x, q2.y, C.skinD); }
      { const q = at(ch, -2, 1); P(q.x, q.y, C.skinL); const q2 = at(ch, 2, 0); P(q2.x, q2.y, C.skinL); }
      if (this.tattoo) for (const [a, b] of [[-2, 2], [0, 0], [2, 2], [-1, -3], [1, -5]]) { const q = at(ch, a, b - 2); P(q.x, q.y, '#2a3a7a'); }
      dot(g, J.sh.x, J.sh.y, 5, C.skin);
    } else if (B === 'tunic') {
      sLimb(g, J.hip, J.neck, 10, C.cloth, C.clothD, C.clothL);
      seg(g, at(J.neck, -3, -1), at(J.neck, 3, -2), 2, C.trim);                         // yaka şeridi
      seg(g, at(ch, 2, 1), at(ab, 2, -2), 1, C.clothD);
    } else if (B === 'mail') {
      sLimb(g, J.hip, J.neck, 10, C.mail, C.mailD, C.mailL);
      for (let t = 0; t < 1; t += 0.12) for (let a = -4; a <= 4; a += 2) { const q = at(mid(J.hip, J.neck, t), a + ((t * 50) | 0) % 2, 0); P(q.x, q.y, C.mailD); }
      // cüppe (surcoat) + amblem
      polyOut(g, [at(J.neck, -4, -1), at(J.neck, 4.5, -1), at(J.hip, 5.5 + sw * 0.3, -9), at(J.hip, -5 + sw * 0.5, -9)], C.cloth);
      seg(g, at(J.neck, 4, -1), at(J.hip, 5 + sw * 0.3, -8), 1, C.clothL); seg(g, at(J.neck, -3.5, -1), at(J.hip, -4.5, -8), 1, C.clothD);
      const e = at(mid(J.hip, J.neck, 0.6), 0.5, 0);
      if (this.emblem === 'cross') { seg(g, at(e, 0, 4), at(e, 0, -5), 2, '#141014'); seg(g, at(e, -3, 1), at(e, 3, 1), 2, '#141014'); }
      if (this.emblem === 'eagle') { seg(g, at(e, -3, 2), at(e, 3, 2), 1, '#f4f0e8'); seg(g, at(e, 0, 3), at(e, 0, -3), 2, '#f4f0e8'); P(at(e, 1, 4).x, at(e, 1, 4).y, '#f4f0e8'); P(at(e, -2, 0).x, at(e, -2, 0).y, '#f4f0e8'); P(at(e, 2, 0).x, at(e, 2, 0).y, '#f4f0e8'); }
      seg(g, at(J.hip, -5, 3), at(J.hip, 5, 3), 2, C.leatherD);
    } else if (B === 'armor') {
      sLimb(g, J.hip, J.neck, 10, C.lacquer, C.lacquerD, C.lacquerL);
      for (let t = 0.1; t < 0.95; t += 0.16) { const q = mid(J.hip, J.neck, t); seg(g, at(q, -4, 0), at(q, 4, 0), 1, C.lacquerD); for (let a = -3; a <= 3; a += 2) P(at(q, a, 0.5).x, at(q, a, 0.5).y, C.lace); }
      // kusazuri: kalçadan sarkan plakalar
      for (const [a, s] of [[-4, 0.4], [0, 0.7], [4, 1]]) { const top = at(J.hip, a, 2), bot = at(J.hip, a + 1 + sw * s, -8); limb(g, top, bot, 3, C.lacquer); seg(g, mid(top, bot, 0.5), mid(top, bot, 0.5), 3, C.lace); }
    } else if (B === 'gi') {
      sLimb(g, J.hip, J.neck, 10, C.cloth, C.clothD, C.clothL);
      seg(g, at(J.neck, -1, -1), at(ch, 3, -3), 2, '#f0ece0'); seg(g, at(J.neck, 2, -1), at(ch, 3, -3), 1, '#d8d4c8');   // yaka
      seg(g, at(J.hip, -5, 3), at(J.hip, 5, 3), 3, OUT); seg(g, at(J.hip, -5, 3), at(J.hip, 5, 3), 2, C.obi);
    }
  }

  drawWaist(g, J, C) {
    const at = (o, a, b) => ({ x: o.x + J.fw.x * a + J.u.x * b, y: o.y + J.fw.y * a + J.u.y * b });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const sw = this.sway, B = this.body;
    if (B === 'bare' && this.legs === 'greave') {          // gladyatör: peştamal + kemer
      polyOut(g, [at(J.hip, -5, 2), at(J.hip, 5, 2), at(J.hip, 4 + sw * 0.5, -7), at(J.hip, sw, -10), at(J.hip, -5 + sw * 0.3, -4)], C.cloth);
      seg(g, at(J.hip, -4, 1), at(J.hip, -4, -3), 1, C.clothL);
      seg(g, at(J.hip, -2, -1), at(J.hip, 1 + sw * 0.6, -8), 1, C.clothD); seg(g, at(J.hip, 2, 0), at(J.hip, 3 + sw * 0.4, -6), 1, C.clothD);
      seg(g, at(J.hip, -6, 2), at(J.hip, 6, 2), 5, OUT); seg(g, at(J.hip, -5, 2), at(J.hip, 5, 2), 3, C.belt);
      seg(g, at(J.hip, -5, 3), at(J.hip, 5, 3), 1, C.beltL);
      for (let i = -4; i <= 4; i += 2) { const q = at(J.hip, i, 2); P(q.x, q.y, C.beltD); }
    } else if (B === 'tunic' || (B === 'bare' && this.legs === 'trousers')) {   // tunik eteği / kemer
      if (B === 'tunic') polyOut(g, [at(J.hip, -5.5, 3), at(J.hip, 5.5, 3), at(J.hip, 6.5 + sw * 0.6, -7), at(J.hip, -6 + sw * 0.6, -7)], C.cloth);
      if (B === 'tunic') seg(g, at(J.hip, -6 + sw * 0.6, -7), at(J.hip, 6.5 + sw * 0.6, -7), 1, C.trim);
      seg(g, at(J.hip, -6, 3), at(J.hip, 6, 3), 4, OUT); seg(g, at(J.hip, -5, 3), at(J.hip, 5, 3), 2, C.leather);
      { const q = at(J.hip, 3, 3); dot(g, q.x, q.y, 3, C.gold); }
    } else if (B === 'gi' || this.legs === 'hakama') {
      polyOut(g, [at(J.hip, -6, 3), at(J.hip, 6, 3), at(J.hip, 8 + sw * 0.4, -6), at(J.hip, -7 + sw * 0.4, -6)], C.leg);
      seg(g, at(J.hip, 0, 2), at(J.hip, sw * 0.4, -5), 1, C.legD);
    }
  }

  drawCape(g, J, C) {
    if (!this.cape) return;
    const at = (o, a, b) => ({ x: o.x + J.fw.x * a + J.u.x * b, y: o.y + J.fw.y * a + J.u.y * b });
    const sw = this.sway, fl = this.dead ? 0 : 1;
    const pts = [at(J.neck, -1, -1), at(J.neck, -5, -2), at(J.hip, -9 - sw * 1.6 * fl, -12), at(J.hip, -6 - sw * 1.2 * fl, -15), at(J.hip, -2, -13)];
    polyOut(g, pts, C.cape);
    seg(g, at(J.neck, -4, -3), at(J.hip, -7 - sw * 1.4 * fl, -12), 1, C.capeD); seg(g, at(J.neck, -2, -3), at(J.hip, -3 - sw * fl, -13), 1, C.capeD);
    if (this.capeCross) { const c = at(J.hip, -6 - sw * fl, 2); seg(g, at(c, 0, 4), at(c, 0, -4), 2, '#141014'); seg(g, at(c, -2, 1), at(c, 2, 1), 2, '#141014'); }
    if (this.fur) { for (let i = 0; i < 6; i++) { const q = at(J.neck, -1 - i * 0.9, -1 - (i % 2)); dot(g, q.x, q.y, 3, C.capeL); } }
  }

  draw(g = ctx) {
    const J = this.joints(), fl = this.flash > 0, C = fl ? FLASH : this.pal, f = this.face;
    const at = (o, a, b) => ({ x: o.x + J.fw.x * a + J.u.x * b, y: o.y + J.fw.y * a + J.u.y * b });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    this.drawCape(g, J, C);
    this.drawLeg(g, J.hip, J.bk, J.bf, true, C, J);
    this.drawArm(g, J.sh, J.se, J.sha, true, C, J);
    this.drawTorso(g, J, C);
    // yaralar: kesiğin yönünde
    for (const w of this.wounds) {
      const p = { x: J.hip.x + (J.neck.x - J.hip.x) * w.t + J.fw.x * w.s, y: J.hip.y + (J.neck.y - J.hip.y) * w.t + J.fw.y * w.s };
      const dx = w.dx * f * w.f, dy = w.dy, L2 = w.len / 2;
      seg(g, { x: p.x - dx * L2, y: p.y - dy * L2 }, { x: p.x + dx * L2, y: p.y + dy * L2 }, 1, '#4a0608');
      seg(g, { x: p.x - dx * (L2 - 1), y: p.y - dy * (L2 - 1) + 1 }, { x: p.x + dx * (L2 - 1), y: p.y + dy * (L2 - 1) + 1 }, 1, '#b3201c');
      for (let i = 0; i < w.drip; i++) P(p.x + (i - 1) * dx * 2, p.y + 2 + i, '#8f1414');
    }
    this.drawWaist(g, J, C);
    this.drawLeg(g, J.hip, J.fk, J.ff, false, C, J);
    if (this.headless) {
      const n = at(J.neck, 0, 1); dot(g, n.x, n.y, 6, OUT); dot(g, n.x, n.y, 4, '#7a0f0f'); dot(g, n.x, n.y - 1, 2, '#d22a24'); P(n.x, n.y - 1, '#f0d0c0');
    } else this.drawHelmet(g, J.head, J.fw, J.u, C, this.sway, this.helmetless);
    if (!this.noShield && this.shieldType !== 'none') {
      const tilt = this.state === 'block' ? 0 : (this.pose.sf - 75) * 0.25;
      const cs = Math.cos(tilt * DEG), sn = Math.sin(tilt * DEG);
      const su = { x: J.u.x * cs - J.fw.x * sn, y: J.u.y * cs - J.fw.y * sn }, sf = { x: J.fw.x * cs + J.u.x * sn, y: J.fw.y * cs + J.u.y * sn };
      const [hh, hw] = SHIELD_SIZE[this.shieldType];
      const c0 = { x: J.sha.x + sf.x * 2.5, y: J.sha.y + sf.y * 2.5 - 1 };
      this.drawShield(g, c0, sf, su, C, this.shieldType, hh, hw);
    }
    this.drawArm(g, J.sh, J.we, J.wh, false, C, J);
    if (!this.noWeapon) this.drawWeapon(g, J.wh, J.mid, J.tip, C);
    dot(g, J.wh.x, J.wh.y, 5, OUT); dot(g, J.wh.x, J.wh.y, 3, this.body === 'armor' ? '#2a2026' : this.body === 'mail' ? C.mail : C.skin); P(J.wh.x - 1, J.wh.y - 1, C.skinL);
    if (this.shieldType === 'none' && !this.noWeapon) { dot(g, J.sha.x, J.sha.y, 5, OUT); dot(g, J.sha.x, J.sha.y, 3, this.body === 'armor' ? '#2a2026' : C.skin); } // iki elle tutuş
  }

  drawShield(g, c0, sf, su, C, type, hh, hw) {
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const S = (a, b) => ({ x: c0.x + sf.x * a + su.x * b, y: c0.y + sf.y * a + su.y * b });
    const rimC = this.guardFlash ? '#fff6c0' : C.rim;
    if (type === 'scutum' || type === 'parma') {
      polyOut(g, [S(-hw, hh), S(hw, hh + 1), S(hw, -hh - 1), S(-hw, -hh)], rimC);
      poly(g, [S(-hw + 1, hh - 1), S(hw - 1, hh), S(hw - 1, -hh), S(-hw + 1, -hh + 1)], C.shield);
      seg(g, S(-hw + 1, hh - 1), S(-hw + 1, -hh + 1), 1, C.shieldD); seg(g, S(hw - 1, hh - 1), S(hw - 1, -hh + 1), 1, C.shieldL);
      seg(g, S(-hw, -hh), S(hw, -hh - 1), 1, C.rimL);
      if (type === 'scutum') {
        seg(g, S(0, 9), S(0, -9), 1, C.rim); for (const k of [-6, -3, 3, 6]) { const q = S(1, k); P(q.x, q.y, C.rim); }
        const b = S(0.5, 0); dot(g, b.x, b.y, 5, C.metalD); dot(g, b.x, b.y, 3, C.metal); P(b.x - 1, b.y - 1, C.metalL);
      } else { const b = S(0.5, 0); dot(g, b.x, b.y, 4, C.metalD); dot(g, b.x, b.y, 2, C.metalL); }
    } else if (type === 'round') { // yuvarlak viking kalkanı, yandan elips; boyalı dilimler, ortada umbo
      const E = (s, k = 1) => { const pts = []; for (let a = 0; a < 360; a += 20) pts.push(S(Math.cos(a * DEG) * hw * k, Math.sin(a * DEG) * hh * k)); return pts; };
      polyOut(g, E(1), rimC); poly(g, E(0.82), C.shield);
      poly(g, [S(0, hh * 0.82), S(hw * 0.82, 0), S(0, 0)], C.shield2); poly(g, [S(0, -hh * 0.82), S(-hw * 0.82, 0), S(0, 0)], C.shield2);
      seg(g, S(hw * 0.7, hh * 0.4), S(hw * 0.7, -hh * 0.4), 1, C.shieldL);
      const b = S(0.8, 0); dot(g, b.x, b.y, 5, OUT); dot(g, b.x, b.y, 3, C.metal); P(b.x - 1, b.y - 1, C.metalL);
    } else if (type === 'heater') { // ısıtıcı kalkan: düz üst, sivri alt; haç ya da kartal
      polyOut(g, [S(-hw, hh), S(hw, hh + 1), S(hw, -hh * 0.25), S(0.5, -hh - 2), S(-hw, -hh * 0.25)], rimC);
      poly(g, [S(-hw + 1, hh - 1), S(hw - 1, hh), S(hw - 1, -hh * 0.25), S(0.5, -hh), S(-hw + 1, -hh * 0.25)], C.shield);
      seg(g, S(hw - 1, hh - 1), S(hw - 1, -hh * 0.2), 1, C.shieldL);
      if (this.emblem === 'cross') { seg(g, S(0.5, hh - 2), S(0.5, -hh + 3), 2, '#141014'); seg(g, S(-hw + 1, hh * 0.35), S(hw - 1, hh * 0.35), 2, '#141014'); }
      if (this.emblem === 'eagle') { seg(g, S(0.5, hh * 0.5), S(0.5, -hh * 0.4), 2, '#f4f0e8'); seg(g, S(-hw + 1, hh * 0.3), S(hw - 1, hh * 0.45), 1, '#f4f0e8'); const q = S(1, hh * 0.65); P(q.x, q.y, '#f4f0e8'); }
    }
  }

  drawWeapon(g, wh, md, tip, C) {
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const d = { x: md.x - wh.x, y: md.y - wh.y }, dl = Math.hypot(d.x, d.y) || 1; d.x /= dl; d.y /= dl;
    const n = { x: -d.y, y: d.x }, f = this.face, ne = { x: -d.y * f, y: d.x * f };
    const W = this.weapon, A = (k, m = 0) => ({ x: wh.x + d.x * k + n.x * m, y: wh.y + d.y * k + n.y * m });
    if (W === 'axe') {
      limb(g, A(-4), tip, 2, C.haft); seg(g, A(-3), tip, 1, C.haftL);
      const E = (k, m) => ({ x: tip.x + d.x * k + ne.x * m, y: tip.y + d.y * k + ne.y * m });
      polyOut(g, [E(1.5, -1.5), E(2, 2), E(3.5, 6), E(-4, 7), E(-2, 2), E(-3, -1.5)], C.blade);
      seg(g, E(3.2, 5.5), E(-3.5, 6.5), 1, '#ffffff'); seg(g, E(1, 1), E(-1.5, 1), 1, C.bladeD);
      for (let i = 0; i < this.swordBlood; i++) { const q = E(1 - i, 5 + (i % 2)); P(q.x, q.y, i % 2 ? '#7a0f0f' : '#b3201c'); }
      return;
    }
    if (W === 'katana') {
      limb(g, A(-6), A(0), 2, '#141014'); for (let k = -5; k < 0; k += 2) P(A(k).x, A(k).y, '#e8e0d0');   // tsuka
      dot(g, A(1).x, A(1).y, 4, OUT); dot(g, A(1).x, A(1).y, 2, C.gold);                                     // tsuba
      limb(g, A(2), md, 2, C.blade); limb(g, md, tip, 1, C.blade);
      seg(g, A(3, 0.5), md, 1, '#ffffff'); seg(g, md, tip, 1, '#f4f8ff'); P(tip.x, tip.y, '#ffffff');
      for (let i = 0; i < this.swordBlood; i++) { const t = 0.5 + i * 0.1, q = { x: wh.x + (tip.x - wh.x) * t, y: wh.y + (tip.y - wh.y) * t }; P(q.x, q.y, i % 2 ? '#7a0f0f' : '#b3201c'); }
      return;
    }
    if (W === 'longsword') {
      limb(g, A(-4), A(0), 2, C.hilt); dot(g, A(-5).x, A(-5).y, 4, OUT); dot(g, A(-5).x, A(-5).y, 3, C.metal);
      seg(g, A(1, 4), A(1, -4), 3, OUT); seg(g, A(1, 3.5), A(1, -3.5), 1, C.metalL);
      limb(g, A(2), tip, 3, C.blade);
      seg(g, A(3), { x: tip.x - d.x * 4, y: tip.y - d.y * 4 }, 1, C.bladeD); seg(g, A(3, -1), { x: tip.x - d.x * 2 - n.x, y: tip.y - d.y * 2 - n.y }, 1, '#ffffff');
      P(tip.x, tip.y, '#ffffff');
      for (let i = 0; i < this.swordBlood; i++) { const t = 0.45 + i * 0.1, q = { x: wh.x + (tip.x - wh.x) * t, y: wh.y + (tip.y - wh.y) * t }; P(q.x, q.y, i % 2 ? '#7a0f0f' : '#b3201c'); }
      return;
    }
    limb(g, A(-3), wh, 2, C.hilt);
    dot(g, A(-4).x, A(-4).y, 3, C.belt);
    seg(g, A(1, 2.5), A(1, -2.5), 2, OUT); seg(g, A(1, 2), A(1, -2), 1, C.belt);
    const b0 = A(2);
    if (W === 'sica') {
      limb(g, b0, md, 2, C.blade); limb(g, md, tip, 2, C.blade); seg(g, md, tip, 1, C.blade);
      seg(g, b0, md, 1, '#ffffff'); seg(g, { x: b0.x + n.x, y: b0.y + n.y }, { x: md.x + n.x, y: md.y + n.y }, 1, C.bladeD);
    } else {
      limb(g, b0, tip, 3, C.blade);
      seg(g, { x: b0.x + n.x, y: b0.y + n.y }, { x: tip.x + n.x * 0.5, y: tip.y + n.y * 0.5 }, 1, C.bladeD);
      seg(g, A(4), { x: tip.x - d.x * 2, y: tip.y - d.y * 2 }, 1, '#ffffff'); P(tip.x, tip.y, '#ffffff');
    }
    for (let i = 0; i < this.swordBlood; i++) { const t = 0.45 + i * 0.09, q = { x: wh.x + (tip.x - wh.x) * t, y: wh.y + (tip.y - wh.y) * t }; P(q.x, q.y, i % 2 ? '#7a0f0f' : '#b3201c'); if (i > 1) P(q.x + n.x, q.y + n.y, '#5e0a0a'); }
  }

  // savurma izi: kılıcın taradığı alan dolu bir yay (smear kareleri)
  drawTrail() {
    const tr = this.trail; if (tr.length < 2) return;
    const heavy = this.atk && this.atk.k === 'heavy';
    const cols = heavy ? ['#a8786a', '#d8b8a8', '#f4e4d8', '#ffffff'] : ['#8a9aa6', '#c4d0d8', '#e8f0f4', '#ffffff'];
    for (let i = 1; i < tr.length; i++) {
      const a = tr[i - 1], b = tr[i];
      if (Math.hypot(b.x - a.x, b.y - a.y) > 34) continue;
      const age = tr.length - 1 - i, c = cols[Math.max(0, cols.length - 1 - age)];
      ctx.globalAlpha = Math.max(0.25, 1 - age * 0.22);
      poly(ctx, [a.m, a, b, b.m], c);
      seg(ctx, a, b, i === tr.length - 1 ? 2 : 1, '#ffffff');
    }
    ctx.globalAlpha = 1;
  }

  drawShadow() {
    let cx = this.x, w = 24;
    if (this.dead) { const J = this.joints(); cx = (J.hip.x + J.head.x) / 2; w = 24 + Math.abs(Math.sin(this.rot)) * 28; }
    for (let y = -1; y <= 1; y++) { const ww = R(w * (y === 0 ? 1 : 0.7)); for (let x = -ww / 2; x < ww / 2; x++) if (((R(cx + x) + y) & 1) === 0 || y === 0) { ctx.fillStyle = '#a07c4a'; ctx.fillRect(R(cx + x), GROUND + 1 + y, 1, 1); } }
  }
}

// ============================================================
//  Yapay zekâ
// ============================================================
class AI {
  constructor() { this.reset(1); }
  reset(round) {
    this.lvl = [0.42, 0.55, 0.68][round - 1] ?? 0.68; this.react = [9, 8, 6][round - 1] ?? 6;
    this.think = 30; this.mode = 'wait'; this.hold = 0; this.plan = null; this.seen = 0; this.punishRolled = false;
  }
  input(me, pl) {
    const inp = { left: 0, right: 0, light: 0, heavy: 0, block: 0, dodge: 0 };
    if (game.state !== 'fight' || me.dead) return inp;
    const dist = Math.abs(pl.x - me.x), tow = pl.x > me.x ? 'right' : 'left', away = tow === 'right' ? 'left' : 'right', reach = me.reach || 36;
    // oyuncunun hazırlığına tepki
    this.seen = pl.state === 'windup' ? this.seen + 1 : 0;
    if (this.seen === this.react && dist < reach + 16 && me.canAct()) {
      const r = Math.random(), h = pl.atk.k === 'heavy';
      if (r < this.lvl + (h ? 0.15 : 0)) { this.plan = 'block'; this.hold = pl.atk.wind - pl.t + pl.atk.act + 5; }
      else if (r < this.lvl + 0.3 && me.st > 25) { this.plan = 'dodge'; this.hold = 1; }
    }
    if (this.hold > 0) {
      this.hold--; if (this.plan === 'block') inp.block = 1; else if (this.plan === 'dodge') inp.dodge = 1;
      if (this.hold === 0) this.plan = null; return inp;
    }
    // açık yakala (oyuncu toparlanırken / savunması kırılmışken)
    const open = pl.state === 'recover' || pl.state === 'stagger';
    if (open && !this.punishRolled) { this.punishRolled = true; if (Math.random() < this.lvl + 0.15 && me.canAct()) { this.mode = dist < reach + 4 ? (pl.state === 'stagger' ? 'heavy' : 'light') : 'approachAtk'; this.think = 20; } }
    if (!open) this.punishRolled = false;

    if (--this.think <= 0) {
      this.think = R(rnd(8, 22));
      const r = Math.random();
      if (me.st < 22) this.mode = r < 0.7 ? 'retreat' : 'wait';
      else if (dist > reach + 4) this.mode = r < 0.8 ? 'approach' : 'wait';
      else if (dist < reach - 10) this.mode = r < 0.55 ? 'retreat' : 'light';
      else this.mode = r < 0.38 ? 'light' : r < 0.58 ? 'heavy' : r < 0.7 ? 'guard' : r < 0.84 ? 'retreat' : 'wait';
      if (this.mode === 'guard') { this.plan = 'block'; this.hold = R(rnd(14, 30)); }
    }
    switch (this.mode) {
      case 'approach': inp[tow] = 1; break;
      case 'retreat': inp[away] = 1; break;
      case 'approachAtk': inp[tow] = 1; if (dist < reach + 2) { inp.light = 1; this.mode = 'wait'; } break;
      case 'light': if (me.canAct()) { inp.light = 1; this.mode = 'wait'; } break;
      case 'heavy': if (me.canAct()) { inp.heavy = 1; this.mode = 'wait'; } break;
    }
    return inp;
  }
}

// ============================================================
//  Parçacıklar
// ============================================================
const parts = [], popups = [], motes = [];
const BLOODC = ['#b3201c', '#8f1414', '#c9302a', '#6e0c0c', '#a01818'];
function blood(x, y, n, dir, spd, up) {
  for (let i = 0; i < n; i++) {
    const s = rnd(0.3, 1) * spd;
    parts.push({ t: 'b', x, y, vx: dir * s * rnd(0.4, 1.2) + rnd(-0.6, 0.6), vy: -rnd(0, 2.6) * up + rnd(-0.4, 0.6), c: pick(BLOODC), sz: Math.random() < 0.25 ? 2 : 1, floor: GROUND + rnd(-8, 16), life: 240 });
  }
}
function sparks(x, y, n, dir) {
  for (let i = 0; i < n; i++) parts.push({ t: 's', x, y, px: x, py: y, vx: dir * rnd(0.5, 3.5) + rnd(-1.5, 1.5), vy: rnd(-3, 1), c: pick(['#fff6c0', '#ffd34d', '#ff9a2e', '#ffffff']), life: R(rnd(8, 18)) });
}
function dust(x, n) {
  for (let i = 0; i < n; i++) parts.push({ t: 'd', x: x + rnd(-7, 7), y: GROUND + rnd(-1, 2), vx: rnd(-0.6, 0.6), vy: -rnd(0.1, 0.5), c: pick(['#e2c590', '#d6b67f', '#ead2a4']), life: R(rnd(20, 40)) });
}
function petals(cam, n) {
  for (let i = 0; i < n; i++) parts.push({ t: 'f', x: cam + rnd(0, W), y: rnd(-40, 0), vx: rnd(-0.4, 0.6), vy: rnd(0.3, 0.8), ph: rnd(0, 6), c: pick(['#c9302a', '#e0485a', '#f2e6d0', '#d94a3a', '#e8b84a']), floor: GROUND + rnd(-14, 24), life: 600 });
}
function popup(s, x, y, c) { popups.push({ s, x, y, c, life: 50 }); }
for (let i = 0; i < 40; i++) motes.push({ x: rnd(0, W), y: rnd(20, 240), ph: rnd(0, 6), sp: rnd(0.05, 0.18) });

function stamp(x, y, c, w = 1) { dcx.fillStyle = c; dcx.fillRect(R(x), R(clamp(y, 214, H - 1)), w, 1); }
function updateParts() {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.px = p.x; p.py = p.y;
    if (p.t === 'b') {
      p.vy += 0.16; p.x += p.vx; p.y += p.vy; p.vx *= 0.99;
      if (p.vy > 0 && p.y >= p.floor) {
        stamp(p.x, p.floor, Math.random() < 0.5 ? '#6e0c0c' : pick(BLOODC), p.sz + (Math.abs(p.vx) > 1.5 ? 1 : 0));
        if (p.sz > 1 && Math.random() < 0.5) stamp(p.x + 1, p.floor + 1, '#5e0a0a');
        parts.splice(i, 1); continue;
      }
    } else if (p.t === 's') { p.vy += 0.12; p.x += p.vx; p.y += p.vy; p.vx *= 0.94; if (p.y > GROUND + 4) { p.y = GROUND + 4; p.vy *= -0.4; } }
    else if (p.t === 'f') {
      p.ph += 0.08; p.x += p.vx + Math.sin(p.ph) * 0.5; p.y += p.vy;
      if (p.y >= p.floor) { stamp(p.x, p.floor, p.c, 2); parts.splice(i, 1); continue; }
    }
    else if (p.t === 'm') { p.x += p.vx; p.y += p.vy; p.vx *= 0.86; p.vy = p.vy * 0.86 + 0.06; }
    else if (p.t === 'e') { p.x += p.vx; p.y += p.vy; p.vy *= 0.97; }
    else if (p.t === 'k') { p.x += p.vx; p.y += p.vy; }
    else if (p.t === 'w') { p.x += p.vx; p.y += Math.sin(p.x * 0.1) * 0.1; }
    else if (p.t === 'v') { p.x += p.vx; p.y += p.vy; }
    else { p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy *= 0.97; }
    if (--p.life <= 0 || p.x < -20 || p.x > WW + 20) parts.splice(i, 1);
  }
  for (const pl of game.pools) if (pl.r < pl.max) {
    pl.r += 0.06;
    const rr = pl.r, ry = rr * 0.28;
    for (let yy = -ry; yy <= ry; yy++) { const w = rr * Math.sqrt(Math.max(0, 1 - (yy * yy) / (ry * ry + 0.01))); dcx.fillStyle = Math.abs(yy) > ry - 1 ? '#7a0f0f' : '#5e0a0a'; dcx.fillRect(R(pl.x - w), R(pl.y + yy), R(w * 2), 1); }
    dcx.fillStyle = '#8f1c1c'; dcx.fillRect(R(pl.x - rr * 0.4), R(pl.y - ry * 0.4), R(rr * 0.3), 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) { popups[i].y -= 0.35; if (--popups[i].life <= 0) popups.splice(i, 1); }
  // ara sıra rüzgârla kum savrulması
  if (Math.random() < 0.02) { const y = rnd(218, 266), x0 = game.cam - 20; for (let i = 0; i < 14; i++) parts.push({ t: 'w', x: x0 + rnd(-30, 30), y: y + rnd(-3, 3), vx: rnd(1.2, 2.4), life: R(rnd(120, 260)), c: pick(['#ecd3a4', '#e2c590', '#f3e0b8']) }); }
}
function drawParts(fire) {
  for (const p of parts) {
    if ((p.t === 'e' || p.t === 'k') !== fire) continue;
    if (p.t === 's') { seg(ctx, { x: p.px, y: p.py }, p, 1, p.c); }
    else if (p.t === 'd') { ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillRect(R(p.x), R(p.y), 1, 1); ctx.globalAlpha = 1; }
    else if (p.t === 'e') { const k = p.life / p.max; ctx.fillStyle = k > 0.7 ? '#fff2b0' : k > 0.45 ? '#ffc040' : k > 0.25 ? '#f06a20' : '#a8301a'; ctx.fillRect(R(p.x), R(p.y), k > 0.5 ? 2 : 1, k > 0.5 ? 2 : 1); }
    else if (p.t === 'k') { ctx.globalAlpha = 0.25 * p.life / 80; ctx.fillStyle = '#6a5a52'; ctx.fillRect(R(p.x), R(p.y), 2, 2); ctx.globalAlpha = 1; }
    else if (p.t === 'v') { const k = p.life / p.max; ctx.globalAlpha = 0.35 * k; dot(ctx, p.x, p.y, R(2 + (1 - k) * 5), '#eef4ff'); ctx.globalAlpha = 1; }
    else if (p.t === 'm') { ctx.globalAlpha = Math.min(1, p.life / 8); ctx.fillStyle = p.c; ctx.fillRect(R(p.x), R(p.y), 1, 1); ctx.globalAlpha = 1; }
    else if (p.t === 'f') { ctx.fillStyle = p.c; ctx.fillRect(R(p.x), R(p.y), Math.sin(p.ph) > 0 ? 2 : 1, 1); }
    else if (p.t === 'w') { ctx.globalAlpha = 0.6; ctx.fillStyle = p.c; ctx.fillRect(R(p.x), R(p.y), 3, 1); ctx.globalAlpha = 1; }
    else { ctx.fillStyle = p.c; ctx.fillRect(R(p.x), R(p.y), p.sz, p.sz); if (Math.abs(p.vy) > 2) ctx.fillRect(R(p.x), R(p.y - Math.sign(p.vy)), 1, 1); }
  }
}

// ============================================================
//  Oyun akışı
// ============================================================
// ============================================================
//  Kesme hissi: kesik çizgisi, yönlü kan türleri, fışkırma kaynakları, kopan parçalar
// ============================================================
const slashes = [], emitters = [], props = [];
// kesik: vuruş noktasından kılıcın gittiği yöne bembeyaz bir çizgi çakar, sonra kırmızıya döner ve incelir
function slashMark(x, y, dx, dy, heavy) {
  const n = Math.hypot(dx, dy) || 1;
  slashes.push({ x, y, dx: dx / n, dy: dy / n, len: heavy ? rnd(30, 40) : rnd(20, 28), life: heavy ? 14 : 10, max: heavy ? 14 : 10, heavy });
}
function drawSlashes() {
  for (const s of slashes) {
    const k = s.life / s.max, grow = Math.min(1, (1 - k) * 4 + 0.35), L = s.len * grow / 2;
    const a = { x: s.x - s.dx * L, y: s.y - s.dy * L }, b = { x: s.x + s.dx * L, y: s.y + s.dy * L };
    if (k > 0.55) { seg(ctx, a, b, s.heavy ? 4 : 3, '#ff4a3a'); seg(ctx, a, b, s.heavy ? 2 : 1, '#ffffff'); }
    else if (k > 0.25) { seg(ctx, a, b, 2, '#c42a22'); seg(ctx, { x: (a.x + s.x) / 2, y: (a.y + s.y) / 2 }, { x: (b.x + s.x) / 2, y: (b.y + s.y) / 2 }, 1, '#ffd0c0'); }
    else seg(ctx, { x: (a.x + s.x) / 2, y: (a.y + s.y) / 2 }, { x: (b.x + s.x) / 2, y: (b.y + s.y) / 2 }, 1, '#8f1414');
  }
}
// kan: kılıcın hareket yönüne göre farklı biçimlerde sıçrar; her vuruşta rastgele bir karışım
function drop(x, y, vx, vy, sz = 1, life = 240, c = pick(BLOODC)) { parts.push({ t: 'b', x, y, vx, vy, c, sz, floor: GROUND + rnd(-8, 16), life }); }
function bloodSpray(x, y, dx, dy, heavy) {
  const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
  const ang = Math.atan2(dy, dx), kinds = heavy ? ['arc', 'gush', 'chunks', 'mist', 'ribbon'] : ['arc', 'mist', 'ribbon', 'arc', 'chunks'];
  const pickN = heavy ? 3 : 2, used = new Set();
  while (used.size < pickN) used.add(pick(kinds));
  for (const k of used) {
    if (k === 'arc') for (let i = 0; i < (heavy ? 30 : 16); i++) { const a = ang + rnd(-0.6, 0.6), s = rnd(1.2, heavy ? 4.6 : 3.6); drop(x, y, Math.cos(a) * s, Math.sin(a) * s - rnd(0.5, 1.6), Math.random() < 0.3 ? 2 : 1); }
    if (k === 'mist') for (let i = 0; i < (heavy ? 40 : 24); i++) { const a = ang + rnd(-1, 1), s = rnd(2, 5.5); parts.push({ t: 'm', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.5, life: R(rnd(8, 16)), c: pick(['#d22a24', '#f05a4a', '#b3201c']) }); }
    if (k === 'chunks') for (let i = 0; i < (heavy ? 8 : 4); i++) { const a = ang + rnd(-0.4, 0.4), s = rnd(1, 2.6); drop(x, y, Math.cos(a) * s, Math.sin(a) * s - rnd(1, 2.5), 3, 260, pick(['#6e0c0c', '#8f1414'])); }
    if (k === 'ribbon') { // ince, kesik yönünde uzun bir kan şeridi
      for (let i = 0; i < 14; i++) { const s = 1 + i * 0.25; drop(x + dx * i * 0.6, y + dy * i * 0.6, dx * s + rnd(-0.2, 0.2), dy * s - 0.8 + rnd(-0.2, 0.2), 1); }
    }
    if (k === 'gush') emitters.push({ x, y, dx, dy, t: 0, max: 14, rate: 4, spd: 3.2, spread: 0.25 });
  }
  // geri sıçrama
  for (let i = 0; i < (heavy ? 8 : 4); i++) { const a = ang + Math.PI + rnd(-0.5, 0.5), s = rnd(0.6, 1.8); drop(x, y, Math.cos(a) * s, Math.sin(a) * s - 1, 1); }
}
// fışkırma kaynağı (atardamar): bir eklemi takip eder, kalp atışıyla nabız gibi atar
function fountain(owner, joint, dx, dy, frames, power) {
  emitters.push({ owner, joint, dx, dy, t: 0, max: frames, rate: 3, spd: power, spread: 0.18, pulse: true });
}
function updateGore() {
  for (let i = slashes.length - 1; i >= 0; i--) if (--slashes[i].life <= 0) slashes.splice(i, 1);
  for (let i = emitters.length - 1; i >= 0; i--) {
    const e = emitters[i]; e.t++;
    let x = e.x, y = e.y;
    if (e.owner) { const J = e.owner.joints(); const q = J[e.joint]; x = q.x; y = q.y; if (e.joint === 'neck') { x += J.u.x * 1; y += J.u.y * 1; } }
    const beat = e.pulse ? Math.max(0, Math.sin(e.t * 0.32)) ** 3 : 1, fade = 1 - e.t / e.max;
    const n = R(e.rate * (e.pulse ? beat * 1.6 : 1));
    for (let j = 0; j < n; j++) {
      const a = Math.atan2(e.dy, e.dx) + rnd(-e.spread, e.spread), s = e.spd * (0.6 + beat * 0.6) * (0.4 + fade * 0.6) * rnd(0.8, 1.1);
      drop(x, y, Math.cos(a) * s, Math.sin(a) * s, Math.random() < 0.25 ? 2 : 1);
    }
    if (e.t >= e.max) emitters.splice(i, 1);
  }
  for (let i = props.length - 1; i >= 0; i--) {
    const p = props[i];
    if (!p.rest) {
      p.vy += 0.2; p.x += p.vx; p.y += p.vy; p.a += p.va;
      if (p.kind === 'head' && Math.random() < 0.6) drop(p.x, p.y, rnd(-0.3, 0.3), rnd(-0.3, 0.6), 1);
      if (p.y >= p.floor) {
        p.y = p.floor;
        if (Math.abs(p.vy) > 1.2) { p.vy *= -0.38; p.vx *= 0.6; p.va *= 0.5; dust(p.x, 4); SFX.play(p.kind === 'head' ? 'fall' : 'clash', { vol: 0.4, rate: p.kind === 'head' ? 1.5 : 0.7 }); if (p.kind === 'head') { for (let k = 0; k < 6; k++) stamp(p.x + rnd(-3, 3), p.floor + rnd(-1, 2), pick(BLOODC), 2); } }
        else { p.rest = true; p.vx = 0; p.va = 0; if (p.kind !== 'head') p.a = Math.round(p.a / Math.PI) * Math.PI; }
      }
      if (p.rest === false && p.kind === 'head' && Math.abs(p.vy) < 1.2 && p.y >= p.floor - 0.5) { p.vx *= 0.9; p.x += p.vx; p.a += p.vx * 0.25; }
    }
  }
}
function drawProps() {
  for (const p of props) {
    const c = Math.cos(p.a), s = Math.sin(p.a);
    if (p.kind === 'head') {
      const fw = { x: c * p.face, y: s * p.face }, u = { x: s, y: -c };
      p.owner.drawHelmet(ctx, { x: p.x, y: p.y }, fw, u, p.owner.pal, 0, false);
      // boyun kesiti
      const nk = { x: p.x - u.x * 6, y: p.y - u.y * 6 }; dot(ctx, nk.x, nk.y, 4, '#7a0f0f'); dot(ctx, nk.x, nk.y, 2, '#d22a24');
    } else if (p.kind === 'helmet') {
      const fw = { x: c * p.face, y: s * p.face }, u = { x: s, y: -c };
      p.owner.drawHelmet(ctx, { x: p.x, y: p.y }, fw, u, p.owner.pal, 0, false);
    } else if (p.kind === 'sword') {
      const d = { x: c, y: s }, wh = { x: p.x - d.x * 6, y: p.y - d.y * 6 };
      const WG = WEAPONS[p.owner.weapon]; p.owner.drawWeapon(ctx, wh, { x: wh.x + d.x * WG.mid, y: wh.y + d.y * WG.mid }, { x: wh.x + d.x * (WG.curve ? WG.mid + WG.tip * 0.95 : WG.tip), y: wh.y + d.y * (WG.curve ? WG.mid + WG.tip * 0.95 : WG.tip) }, p.owner.pal);
    } else if (p.kind === 'shield') {
      const sf = { x: s, y: -c }, su = { x: c, y: s }, scut = p.owner.shieldType === 'scutum';
      p.owner.drawShield(ctx, { x: p.x, y: p.y }, sf, su, p.owner.pal, p.owner.shieldType, ...SHIELD_SIZE[p.owner.shieldType]);
    }
  }
}
function dropGear(F) {
  const J = F.joints();
  if (!F.noWeapon) { F.noWeapon = true; props.push({ kind: 'sword', owner: F, x: J.wh.x, y: J.wh.y, vx: -F.face * rnd(0.6, 1.6), vy: -rnd(1.5, 3), a: rnd(0, 6), va: rnd(-0.3, 0.3), floor: GROUND + rnd(2, 8), face: F.face }); }
  if (!F.noShield && F.shieldType !== 'none') { F.noShield = true; props.push({ kind: 'shield', owner: F, x: J.sha.x, y: J.sha.y, vx: -F.face * rnd(0.3, 1.2), vy: -rnd(1, 2), a: 0.2, va: rnd(-0.15, 0.15), floor: GROUND + rnd(-2, 4), face: F.face }); }
}

// ============================================================
//  İnfazlar: maçı bitiren darbeden sonra rastgele bir bitiriş hareketi
//  Her biri kare kare bir zaman çizelgesi: kazananın pozu, kaybedenin pozu, olaylar
// ============================================================
const FP = {
  kneel:   P(28, 10, 8, 5, 0, 20, -12, -96, 88, 2, 0),
  kneelUp: P(-10, 60, 120, 40, 90, 30, -12, -96, 88, 2, 0),     // yukarı bakar, eller açık
  behW:    P(-10, 30, 70, -70, -100, -88, -30, -12, 26, 6, 3),  // kılıç geride, yatay
  behA:    P(22, 10, 30, 95, 100, 94, -40, -18, 40, 14, 4),     // yatay savuruş boyun hizasında
  behF:    P(26, 5, 20, 125, 150, 150, -42, -20, 42, 16, 4),    // savuruşun devamı
  impW:    P(-10, 40, 80, -55, 55, 80, -30, -12, 28, 8, 3),
  impA:    P(30, 15, 40, 70, 72, 72, -44, -22, 46, 18, 6),      // öne-aşağı saplama
  impHold: P(26, 15, 40, 72, 74, 74, -44, -22, 46, 18, 6),
  impPull: P(-6, 35, 70, -30, 60, 85, -30, -12, 30, 8, 3),
  impaled: P(-8, 70, 55, 60, 50, 20, -12, -96, 88, 2, -1),       // bıçağa uzanan eller
  cleaveW: P(-16, 25, 55, 170, 195, 225, -16, -6, 30, 8, 4),
  cleaveA: P(34, 5, 15, 58, 35, 20, -46, -24, 46, 24, 7),
  bash:    P(26, 95, 95, -20, 30, 110, -44, -20, 42, 14, 4),
  pinW:    P(4, 30, 60, 165, 175, 2, -22, -8, 24, 8, 2),         // kılıç ucu aşağı, baş üstünde
  pinA:    P(42, 20, 40, 75, 20, 0, -30, -40, 50, 30, 10),       // aşağı saplama
  salute:  P(-6, 30, 70, 170, 178, 178, -18, -6, 22, 6, 0),
  iaiW:    P(22, 85, 100, 75, 105, 25, -44, -16, 46, 22, 9),     // çömelir, el kabzada
  iaiA:    P(30, 70, 95, 92, 96, 96, -52, -22, 52, 22, 7),       // atılış: kılıç ileri
  iaiF:    P(16, 50, 100, 135, 165, 172, -40, -16, 40, 16, 5),   // savuruşun sonu, sırtı dönük
  chiburi: P(8, 40, 80, 45, 15, 55, -22, -8, 24, 8, 2),          // kanı silkeler
};
const FINISHERS = {
  // KAFA KESME: yatay savuruş, kafa uçar, boyundan kan fışkırır
  behead: { name: 'DECAPITATED!', dist: 34, steps: [
    [0, 'behW', 0.14], [34, 'behA', 0.75, (w, l) => {
      const J = l.joints();
      l.headless = true; game.slow(0.22, 70); game.feedback(1, msF(150), w.face, [w]); game.flash = 0.55; game.zoomPunch = 0.25;
      props.push({ kind: 'head', owner: l, x: J.head.x, y: J.head.y, vx: w.face * rnd(1.6, 2.6), vy: -rnd(2.8, 3.6), a: 0, va: w.face * rnd(0.12, 0.22), floor: GROUND - 3, face: l.face });
      slashMark(J.neck.x, J.neck.y - 2, w.face, -0.1, true); bloodSpray(J.neck.x, J.neck.y, w.face, -0.4, true);
      fountain(l, 'neck', w.face * 0.25, -1, 150, 3.4);
      fxWorld.spawn(FX.critHit, { x: J.neck.x, y: GROUND, height: GROUND - J.neck.y, palette: PAL.blood, flip: w.face < 0, seed: 21 });
      SFX.flesh(true); SFX.play('crit', { vol: 1, rate: 0.8 }); SFX.ko(); SFX.crowdBig();
    }], [42, 'behF', 0.3], [96, null, 0, (w, l) => { l.fallDir = 1; l.set('dead'); l.dead = true; }], [150, 'salute', 0.1]
  ] },
  // SAPLAMA: dizüstündeki rakibi göğsünden delip geçer, kılıç sırtından çıkar
  impale: { name: 'IMPALED!', dist: 24, steps: [
    [0, 'impW', 0.15], [30, 'impA', 0.8, (w, l) => {
      const J = w.joints(), lJ = l.joints();
      game.slow(0.25, 60); game.feedback(0.95, msF(140), w.face, [w, l]); game.flash = 0.4; game.zoomPunch = 0.2;
      l.finPose = FP.impaled; l.finK = 0.35; l.set('fin');
      const ent = { x: lJ.neck.x * 0.6 + lJ.hip.x * 0.4, y: lJ.neck.y * 0.6 + lJ.hip.y * 0.4 };
      slashMark(ent.x, ent.y, w.face, 0.3, true); bloodSpray(ent.x, ent.y, -w.face, -0.6, true);
      bloodSpray(J.tip.x, J.tip.y, w.face, 0.2, true); fountain(w, 'tip', w.face * 0.3, 0.6, 60, 1.4);
      w.swordBlood = 5; fxWorld.spawn(FX.critHit, { x: ent.x, y: GROUND, height: GROUND - ent.y, palette: PAL.blood, flip: w.face < 0, seed: 33 });
      SFX.flesh(true); SFX.play('cut', { vol: 1, rate: 0.7 }); SFX.ko(); SFX.crowdBig();
    }], [34, 'impHold', 0.2], [88, 'impPull', 0.22, (w, l) => {
      const J = w.joints(); bloodSpray(J.tip.x, J.tip.y, -w.face, -0.5, false); SFX.play('cut', { vol: 0.8, rate: 1.2 });
      fountain(l, 'neck', -w.face * 0.6, -0.5, 70, 2.2);
    }], [100, null, 0, (w, l) => { l.fallDir = 1; l.set('dead'); l.dead = true; }], [160, 'salute', 0.1]
  ] },
  // IAI-GIRI: tek çekişte rakibin içinden geçer; sessizlik... sonra kan
  iai: { name: 'IAI-GIRI!', dist: 34, steps: [
    [0, 'iaiW', 0.12], [46, 'iaiA', 0.9, (w, l) => {
      game.dash = { w, from: w.x, to: l.x + w.face * 34, t: 0 }; w.noFace = true; game.ghosts = [];
      SFX.play('blade', { vol: 1, rate: 0.75, jitter: 0 }); SFX.play('draw', { vol: 0.9 }); game.flash = 0.3; game.feedback(0.4, 0, w.face);
      const J = l.joints(); slashMark((J.hip.x + J.neck.x) / 2, (J.hip.y + J.neck.y) / 2, w.face, -0.6, true);
    }], [54, 'iaiF', 0.3, () => { SFX.music(false); SFX.setLoopMute(true); }],
    [120, 'chiburi', 0.22, (w, l) => {
      const J = l.joints(), c = { x: (J.hip.x + J.neck.x) / 2, y: (J.hip.y + J.neck.y) / 2 };
      SFX.setLoopMute(false); game.slow(0.3, 60); game.feedback(1, msF(120), w.face, [l]); game.flash = 0.55; game.zoomPunch = 0.3;
      slashMark(c.x, c.y, -w.face, 0.7, true); bloodSpray(c.x, c.y, -w.face, -0.6, true); bloodSpray(c.x, c.y, w.face, -0.4, true);
      emitters.push({ owner: l, joint: 'neck', dx: -w.face * 0.5, dy: -1, t: 0, max: 110, rate: 3, spd: 3, spread: 0.25, pulse: true });
      fxWorld.spawn(FX.critHit, { x: c.x, y: GROUND, height: GROUND - c.y, palette: PAL.blood, flip: w.face > 0, seed: 17 });
      SFX.flesh(true); SFX.ko(); SFX.crowdBig(); l.wounds.push({ t: 0.55, s: 0, dx: 0.8, dy: -0.6, f: l.face, len: 10, drip: 3 });
    }], [140, null, 0, (w, l) => { l.fallDir = 1; l.set('dead'); l.dead = true; }], [190, 'salute', 0.1]
  ] },
  // KAFA YARMA: baş üstünden inen darbe, kask uçar
  cleave: { name: 'SKULL SPLIT!', dist: 27, steps: [
    [0, 'cleaveW', 0.12], [36, 'cleaveA', 0.8, (w, l) => {
      const J = l.joints();
      game.slow(0.25, 60); game.feedback(1, msF(160), w.face, [w]); game.flash = 0.6; game.zoomPunch = 0.3;
      l.helmetless = true;
      props.push({ kind: 'helmet', owner: l, x: J.head.x, y: J.head.y - 4, vx: -w.face * rnd(1.5, 2.5), vy: -rnd(3.5, 4.5), a: 0, va: -w.face * 0.3, floor: GROUND - 2, face: l.face });
      slashMark(J.head.x, J.head.y, w.face * 0.3, 1, true); bloodSpray(J.head.x, J.head.y - 3, -w.face * 0.4, -1, true);
      fountain(l, 'head', -w.face * 0.2, -1, 90, 2.6);
      fxWorld.spawn(FX.critHit, { x: J.head.x, y: GROUND, height: GROUND - J.head.y, palette: PAL.blood, angle: w.face * 1.2, seed: 9 });
      SFX.clang(true); SFX.flesh(true); SFX.ko(); SFX.crowdBig();
      l.fallDir = -1; l.set('dead'); l.dead = true; l.rotV = -0.01;
    }], [120, 'salute', 0.1]
  ] },
  // ÇİVİLEME: kalkanla sırt üstü yere serer, kılıcı yukarıdan göğsüne saplar
  pin: { name: 'PINNED!', dist: 22, steps: [
    [0, 'bash', 0.5], [8, 'bash', 0.5, (w, l) => {
      game.feedback(0.7, msF(90), w.face, [w, l]); SFX.clang(true); SFX.play('block', { vol: 1, rate: 0.8 });
      l.fallDir = -1; l.set('dead'); l.dead = true; l.vx = w.face * 2.5;
      fxWorld.spawn(FX.parry, { x: l.x - w.face * 6, y: GROUND, height: 30, seed: 5, flip: w.face < 0 });
    }], [60, 'idle', 0.2, (w, l) => { w.walkTo = () => { const J = l.joints(); return (J.hip.x + J.neck.x) / 2 - w.face * 12; }; }],
    [100, 'pinW', 0.16, (w) => { w.walkTo = null; }], [128, 'pinA', 0.85, (w, l) => {
      const J = l.joints(), c = { x: (J.hip.x + J.neck.x) / 2, y: (J.hip.y + J.neck.y) / 2 };
      game.slow(0.25, 60); game.feedback(1, msF(150), 0, [w]); game.flash = 0.45; game.zoomPunch = 0.25;
      slashMark(c.x, c.y - 4, 0.1, 1, true); bloodSpray(c.x, c.y - 2, 0, -1, true);
      emitters.push({ x: c.x, y: c.y - 2, dx: 0, dy: -1, t: 0, max: 110, rate: 3, spd: 3, spread: 0.2, pulse: true });
      w.swordBlood = 5; fxWorld.spawn(FX.critHit, { x: c.x, y: GROUND, height: 6, palette: PAL.blood, angle: -1.57, seed: 13 });
      SFX.flesh(true); SFX.play('crit', { vol: 1, rate: 0.75 }); SFX.ko(); SFX.crowdBig();
    }], [200, 'salute', 0.1]
  ] }
};
function startFinisher(winner, loser) {
  const type = game.forceFin && LV.def.fin.includes(game.forceFin) ? game.forceFin : pick(LV.def.fin), F = FINISHERS[type];
  game.fin = { type, F, w: winner, l: loser, t: 0, step: 0, phase: 'kneel' };
  game.state = 'finish'; game.timer = 0; game.excite = 1;
  loser.set('fin'); loser.finPose = FP.kneel; loser.finK = 0.1; loser.vx = winner.face * 1.5;
  winner.set('fin'); winner.finPose = POSES.idle; winner.finK = 0.2;
  dropGear(loser);
  SFX.crowdBig(); SFX.music(false);
  setTimeout(() => SFX.play('crowdCheer', { vol: 0.8, rate: 0.85 }), 900);
}
function updateFinisher() {
  const fn = game.fin, w = fn.w, l = fn.l, F = fn.F;
  fn.t++;
  if (fn.phase === 'kneel') {
    if (fn.t === 60) { l.finPose = FP.kneelUp; l.finK = 0.06; }
    // kazanan infaz mesafesine yürür
    const tx = l.x - w.face * F.dist;
    if (fn.t > 50) {
      const d = tx - w.x;
      if (Math.abs(d) > 1) { w.x += Math.sign(d) * Math.min(Math.abs(d), 0.9); w.walkAmp = Math.min(1, w.walkAmp + 0.2); w.walkPh += 0.2 * Math.sign(d) * w.face; }
      else if (fn.t > 110) { fn.phase = 'exec'; fn.t = 0; l.finPose = FP.kneel; l.finK = 0.15; }
    }
    return;
  }
  if (fn.phase === 'exec') {
    while (fn.step < F.steps.length && fn.t >= F.steps[fn.step][0]) {
      const [, pose, k, ev] = F.steps[fn.step];
      if (pose) { w.finPose = pose === 'idle' ? POSES.idle : FP[pose]; w.finK = k; if (w.state !== 'fin') w.set('fin'); }
      if (ev) ev(w, l);
      fn.step++;
    }
    if (game.dash) { const D = game.dash; D.t++; const k = Math.min(1, D.t / 6); game.ghosts.push({ x: w.x, life: 22 }); w.x = D.from + (D.to - D.from) * (1 - (1 - k) ** 3); if (k >= 1) game.dash = null; }
    if (w.walkTo) { const tx = w.walkTo(), d = tx - w.x; if (Math.abs(d) > 1) { w.x += Math.sign(d) * 0.8; w.walkAmp = 1; w.walkPh += 0.2 * Math.sign(d) * w.face; } }
    if (fn.step >= F.steps.length && fn.t > F.steps[F.steps.length - 1][0] + 30 && fn.phase !== 'done') { fn.phase = 'done'; fn.t = 0; popup(LV.def.finNames[fn.type] || F.name, (w.x + l.x) / 2, GROUND - 78, '#ff5a3c'); }
    return;
  }
  if (fn.phase === 'done' && fn.t === 60) { petals(game.cam, 90); SFX.crowdBig(); }
  if (fn.phase === 'done' && fn.t > 170) {
    game.wins[w === player ? 0 : 1]++; game.state = 'end'; game.timer = 0; game.wave = 1; SFX.gong();
    if (w !== player) SFX.boo();
  }
}

const FIGHTERS_INIT = { murmillo: { name: 'MURMILLO', kind: 'murmillo', helm: 'murmillo', body: 'bare', legs: 'greave', manica: true, weapon: 'gladius', shield: 'scutum' }, thraex: { name: 'THRAEX', kind: 'thraex', helm: 'thraex', body: 'bare', legs: 'greave', manica: true, weapon: 'sica', shield: 'parma' } };
const keys = {}, pressed = {};
addEventListener('keydown', e => {
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (!keys[e.code]) pressed[e.code] = true; keys[e.code] = true; SFX.init();
});
addEventListener('keyup', e => { keys[e.code] = false; });
const any = (...c) => c.some(k => keys[k]);
const tap = (...c) => c.some(k => pressed[k]);

const player = new Fighter('MURMILLO', 'murmillo', 'gladius', 'scutum');
const enemy = new Fighter('THRAEX', 'thraex', 'sica', 'parma');

const ai = new AI();

const game = {
  state: 'title', tick: 0, timer: 0, round: 1, wins: [0, 0], hitstop: 0, shake: 0, timeScale: 1, excite: 0, pools: [], winner: null,
  cam: 0, camT: 0, lb: 22, music: false, sel: 0, events: [], lightning: 0, dash: null, ghosts: [],
  strike() { strikeLightning(); }, slowT: 0, zoom: 1, zoomPunch: 0, fin: null,
  slow(s, n) { this.timeScale = s; this.slowT = n; }, trauma: 0, kick: 0, flash: 0, frozen: 0, frozenWho: [], wave: 0,
  // opengame game-feel: tek feedback(tier) noktası — kamera travması (sarsıntı = travma²), yönlü tepme, aktöre özel donma
  feedback(trauma, stopFrames = 0, dir = 0, who = null) {
    this.trauma = Math.min(1, this.trauma + trauma * TUNE.shakeScale * 0.8);
    this.kick += dir * TUNE.kick * trauma;
    if (stopFrames > 0) { this.frozen = Math.max(this.frozen, stopFrames); this.frozenWho = who || [player, enemy]; }
  },
  newMatch() { this.dash = null; this.ghosts = []; this.round = 1; this.wins = [0, 0]; dcx.clearRect(0, 0, WW, H); props.length = 0; this.pools = []; player.swordBlood = enemy.swordBlood = 0; this.newRound(); },
  newRound() {
    player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); ai.reset(this.round); parts.length = 0; popups.length = 0; emitters.length = 0; slashes.length = 0; props.length = 0; this.fin = null; SFX.music(true);
    this.state = 'intro'; this.timer = 0; this.timeScale = 1; this.wave = 0; SFX.horn(); fxWorld.list = fxWorld.list.filter(fx => fx.meta.loop);
    this.cam = this.round % 2 ? 0 : WW - W; // kamera arenayı tarayarak gelir
    if (!this.music) { this.music = true; SFX.music(true); }
  },
  ko(winner, loser, pt) {
    const final = this.wins[winner === player ? 0 : 1] + 1 >= 2;
    bloodSpray(pt.x, pt.y, winner.face, -0.3, true); bloodSpray(pt.x, pt.y, winner.face, 0.4, true);
    if (final) {
      // maçı bitiren darbe: diz çöktür ve infaz
      this.feedback(1, msF(TUNE.hitstopKoMs), winner.face, [winner, loser]); this.flash = 0.5; this.excite = 1; this.slow(0.35, 50);
      fxWorld.spawn(FX.critHit, { x: pt.x, y: GROUND, height: GROUND - pt.y, palette: PAL.blood, flip: winner.face < 0, seed: 7 });
      SFX.ko(); startFinisher(winner, loser); return;
    }
    loser.dead = true; loser.set('dying'); loser.fallDir = pick([-1, 1]); loser.vx = winner.face * 2.4;
    this.state = 'ko'; this.timer = 0; this.timeScale = 0.35; this.winner = winner; this.excite = 1; this.wave = 1;
    this.feedback(1, msF(TUNE.hitstopKoMs), winner.face, [winner, loser]); this.flash = 0.5;
    fxWorld.spawn(FX.critHit, { x: pt.x, y: GROUND, height: GROUND - pt.y, palette: PAL.blood, flip: winner.face < 0, seed: 7 });
    SFX.ko(); SFX.crowd(1); if (winner !== player) setTimeout(() => SFX.boo(), 900);
  },
  step() {
    this.tick++;
    this.updateCam();
    if (this.state === 'title') { if (tap('Enter', 'Space', 'KeyJ')) { SFX.gate(); this.state = 'select'; } this.idleAnim(); return; }
    if (this.state === 'select') {
      let s = this.sel;
      if (tap('KeyA', 'ArrowLeft')) s = (s + 3) % 4; if (tap('KeyD', 'ArrowRight')) s = (s + 1) % 4;
      ['Digit1', 'Digit2', 'Digit3', 'Digit4'].forEach((k, i) => { if (tap(k)) s = i; });
      if (s !== this.sel) { this.sel = s; useLevel(LEVEL_ORDER[s]); dcx.clearRect(0, 0, WW, H); player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); SFX.blip(); }
      if (tap('Enter', 'KeyJ', 'Space')) { SFX.gate(); this.newMatch(); }
      this.idleAnim(); this.tickEvents(); return;
    }
    if (tap('KeyR')) { this.newMatch(); return; }
    this.timer++;
    if (this.slowT > 0) this.slowT--; else if (this.state !== 'ko' && this.timeScale < 1) this.timeScale = Math.min(1, this.timeScale + 0.03);
    if (this.state === 'finish') { updateFinisher(); player.update({}, enemy); enemy.update({}, player); updateParts(); updateGore(); this.excite = Math.max(0.6, this.excite - 0.002); return; }
    if (this.state === 'intro' && this.timer > 150) { this.state = 'fight'; SFX.fight(); SFX.crowd(0.25); }
    if (this.state === 'ko') {
      if (this.timer > 60) this.timeScale = Math.min(1, this.timeScale + 0.02);
      if (this.timer === 70) petals(this.cam, 70);
      if (this.timer === 90 && !this.winner.dead) { this.winner.set('win'); }
      if (this.timer > 120 && this.timer < 200 && this.timer % 10 === 0) petals(this.cam, 6);
      if (this.timer > 280) {
        this.wins[this.winner === player ? 0 : 1]++;
        if (this.wins[0] >= 2 || this.wins[1] >= 2) { this.state = 'end'; this.timer = 0; SFX.gong(); SFX.crowd(1); petals(this.cam, 90); this.wave = 1; }
        else { this.round++; this.newRound(); }
        return;
      }
    }
    if (this.state === 'end') { if (tap('Enter')) { this.state = 'select'; props.length = 0; emitters.length = 0; player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); SFX.music(false); return; } if (this.timer % 40 === 0) petals(this.cam, 8); }
    const pin = {
      left: any('KeyA', 'ArrowLeft'), right: any('KeyD', 'ArrowRight'), block: any('KeyL', 'KeyC', 'ArrowDown'),
      light: tap('KeyJ', 'KeyZ'), heavy: tap('KeyK', 'KeyX'), dodge: tap('Space', 'KeyV')
    };
    // aktöre özel donma: sadece çarpışan dövüşçüler durur, parçacıklar/kalabalık/efektler akmaya devam eder
    const ein = ai.input(enemy, player);
    if (this.frozen > 0) {
      this.frozen--;
      for (const k of ['light', 'heavy', 'dodge']) { if (pin[k]) player.buffer = { k, t: 10 }; } // donmada girdileri tamponla
    } else { player.update(pin, enemy); enemy.update(ein, player); }
    if (!player.dead && !enemy.dead) {
      const d = enemy.x - player.x, min = 19;
      if (Math.abs(d) < min) { const push = (min - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); player.x -= push; enemy.x += push; }
    }
    updateParts(); updateGore(); this.tickEvents();
    const danger = Math.min(player.hp, enemy.hp) < 35 ? 0.3 : 0;
    this.excite = Math.max(0, this.excite - 0.004);
    SFX.setIntensity(this.state === 'fight' ? Math.min(1, 0.35 + this.excite * 0.6 + danger) : this.excite);
  },
  updateCam() {
    const mid = (player.x + enemy.x) / 2;
    let target = clamp(mid - W / 2, 0, WW - W);
    if (this.state === 'title' || this.state === 'select') target = (WW - W) / 2 + Math.sin(this.tick * 0.004) * (WW - W) / 2;
    const k = this.state === 'intro' && this.timer < 110 ? 0.025 : (this.state === 'title' || this.state === 'select') ? 1 : 0.08;
    this.cam += (target - this.cam) * k;
    const zT = this.state === 'finish' ? 1.7 + this.zoomPunch : 1; this.zoom += (zT - this.zoom) * (this.state === 'finish' ? 0.05 : 0.1); this.zoomPunch *= 0.9;
    const lbT = this.state === 'fight' || this.state === 'title' || this.state === 'select' ? 0 : 22;
    this.lb += (lbT - this.lb) * 0.08;
  },
  tickEvents() { this.lightning *= 0.86; for (const e of this.events) if (--e.t <= 0) { e.fn(); e.t = R(rnd(e.every[0], e.every[1])); } },
  idleAnim() { player.update({}, enemy); enemy.update({}, player); updateParts(); updateGore(); }
};

// ============================================================
//  Çizim
// ============================================================
const [sil, sg] = mkCanvas(W, H);
function drawHUD() {
  const BW = 180;
  const bar = (x, w, v, dv, col, dir) => {
    ctx.fillStyle = OUT; ctx.fillRect(x - 1, 9, w + 2, 8);
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(x, 10, w, 6);
    const lw = R(w * dv / 100), cw = R(w * v / 100);
    ctx.fillStyle = '#f3e2b0'; dir > 0 ? ctx.fillRect(x, 10, lw, 6) : ctx.fillRect(x + w - lw, 10, lw, 6);
    ctx.fillStyle = col; dir > 0 ? ctx.fillRect(x, 10, cw, 6) : ctx.fillRect(x + w - cw, 10, cw, 6);
    ctx.fillStyle = '#ffffff40'; dir > 0 ? ctx.fillRect(x, 10, cw, 1) : ctx.fillRect(x + w - cw, 10, cw, 1);
  };
  const sbar = (x, w, v, dir) => {
    ctx.fillStyle = OUT; ctx.fillRect(x - 1, 18, w + 2, 4);
    const cw = R(w * v / 100); ctx.fillStyle = v < 25 ? '#d9583a' : '#e0b04e';
    dir > 0 ? ctx.fillRect(x, 19, cw, 2) : ctx.fillRect(x + w - cw, 19, cw, 2);
  };
  const pc = player.hp < 30 ? '#d9583a' : '#c4302a', ec = enemy.hp < 30 ? '#d9583a' : '#2f8fb0';
  bar(12, BW, player.hp, player.dhp, pc, 1); bar(W - 12 - BW, BW, enemy.hp, enemy.dhp, ec, -1);
  sbar(12, 110, player.st, 1); sbar(W - 122, 110, enemy.st, -1);
  text(player.name, 12, 25, 1, '#f3e2b0'); text(enemy.name + ' - AI', W - 12, 25, 1, '#f3e2b0', OUT, 'r');
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = OUT; ctx.fillRect(W / 2 - 22 + i * 6, 10, 5, 5); ctx.fillRect(W / 2 + 11 + i * 6, 10, 5, 5);
    ctx.fillStyle = game.wins[0] > i ? '#ffd34d' : '#4a3a2c'; ctx.fillRect(W / 2 - 21 + i * 6, 11, 3, 3);
    ctx.fillStyle = game.wins[1] > i ? '#ffd34d' : '#4a3a2c'; ctx.fillRect(W / 2 + 12 + i * 6, 11, 3, 3);
  }
  text('VS', W / 2, 10, 1, '#c9b48d', OUT, 'c');
}
function render() {
  // travma tabanlı sarsıntı (Squirrel Eiserloh / opengame): genlik = travma², artı vuruş yönüne tepme
  const tr = game.trauma * game.trauma, sm = TUNE.shakeMax;
  const ox = R(rnd(-1, 1) * sm * tr + game.kick), oy = R(rnd(-1, 1) * sm * 0.7 * tr);
  game.trauma = Math.max(0, game.trauma - TUNE.traumaDecay / 60); game.kick *= 0.72;
  const cam = game.cam;
  ctx.save(); ctx.translate(ox, oy);
  // arka katmanlar
  drawLayer(LSKY, cam);
  if (fxSky.list.length) { if (game.tick % 2 === 0 || !skyReady) { skyReady = true; fxSky.list[0].update(1 / 30); fxSky.renderTo(0); } ctx.drawImage(fxSky.canvas, 0, 0); }
  if (game.lightning > 0.03) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = game.lightning * 0.6; ctx.fillStyle = '#c8d4ff'; ctx.fillRect(0, 0, W, 160); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  drawLayer(LFAR, cam); drawLayer(LSTAND, cam); drawCrowd(cam);
  // dünya
  ctx.save(); ctx.translate(-R(cam), 0);
  ctx.drawImage(LARENA.c, 0, 0);
  drawArenaDyn(); drawParts(true);
  ctx.restore(); fxWorld.render(ctx, R(cam), 'back'); ctx.save(); ctx.translate(-R(cam), 0);
  ctx.drawImage(decals, 0, 0);
  // uzun gün batımı gölgeleri: siluet → yere yatırılmış
  const SH = LV.def.shadow;
  if (SH) { sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, W, H); sg.translate(-R(cam), 0);
    player.draw(sg); enemy.draw(sg);
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = SH.c; sg.fillRect(0, 0, W, H); sg.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  if (SH) { ctx.save(); ctx.globalAlpha = SH.a; ctx.setTransform(1, 0, -SH.k, -SH.s, SH.k * GROUND + ox, GROUND * (1 + SH.s) + oy); ctx.drawImage(sil, 0, 0); ctx.restore(); }
  ctx.save(); ctx.translate(-R(cam), 0);
  player.drawShadow(); enemy.drawShadow();
  const order = player.dead ? [player, enemy] : enemy.dead ? [enemy, player] : (player.state === 'active' ? [enemy, player] : [player, enemy]);
  drawProps();
  for (let i = game.ghosts.length - 1; i >= 0; i--) { const gh = game.ghosts[i], w = game.fin && game.fin.w; if (--gh.life <= 0 || !w) { game.ghosts.splice(i, 1); continue; } const x0 = w.x; w.x = gh.x; ctx.globalAlpha = gh.life / 22 * 0.45; w.draw(); ctx.globalAlpha = 1; w.x = x0; }
  const fo = game.fin && game.fin.type === 'impale' ? [game.fin.l, game.fin.w] : order;
  for (const f of fo) f.draw();
  player.drawTrail(); enemy.drawTrail(); drawSlashes();
  drawParts(false);
  ctx.restore(); fxWorld.render(ctx, R(cam), 'front'); ctx.save(); ctx.translate(-R(cam), 0);
  for (const p of popups) text(p.s, p.x, p.y, 1, p.c, OUT, 'c');
  ctx.restore();
  // ön plan + tente
  drawLayer(LFORE, cam); drawLayer(LAWN, cam);
  // ışık: huzmeler, zerreler, renk tonu, vinyet
  if (fxWeather.list.length) fxWeather.render(ctx, 0, 'front');
  if (TUNE.rays && raysFx) {
    if (game.tick % 2 === 0 || !raysReady) { raysReady = true; raysFx.update(1 / 30); fxRays.renderTo(0); }
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = LV.def.rays.alpha; ctx.drawImage(fxRays.canvas, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = WARM; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(LIGHT.vig, 0, 0);
  ctx.restore();
  if (game.flash > 0.01) { ctx.fillStyle = '#fff6e0'; ctx.globalAlpha = game.flash; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; game.flash *= 0.6; }

  // infaz yakın çekimi: tam sayı olmayan ölçekte de en yakın komşu (pixel bozulmasın)
  if (game.zoom > 1.01) {
    zg.drawImage(cv, 0, 0); const z = game.zoom, vw = W / z, vh = H / z;
    const fx = (game.fin ? (game.fin.w.x + game.fin.l.x) / 2 : (player.x + enemy.x) / 2) - game.cam, fy = GROUND - 34;
    ctx.drawImage(zc, clamp(fx - vw / 2, 0, W - vw), clamp(fy - vh * 0.55, 0, H - vh), vw, vh, 0, 0, W, H);
  }
  // sinematik bantlar
  const lb = R(game.lb);
  if (lb > 0) { ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 0, W, lb); ctx.fillRect(0, H - lb, W, lb); }

  if (game.state === 'title') {
    ctx.fillStyle = '#0d0a0866'; ctx.fillRect(0, 0, W, H);
    text('ARENA', W / 2, 70, 8, '#f0c060', '#4a1a12', 'c');
    text('DORT DIYAR - TEK KILIC', W / 2, 120, 2, '#f3e2b0', OUT, 'c');
    if ((game.tick >> 5) % 2) text('ENTER ILE BASLA', W / 2, 180, 2, '#ffffff', OUT, 'c');
    return;
  }
  if (game.state === 'select') { drawSelect(); return; }
  if (game.state === 'finish') { const fn = game.fin; if (fn.phase === 'kneel' && fn.t > 20 && fn.t < 120) { text(LV.def.chant[0], W / 2, 60, 5, '#e23a2a', '#2a0808', 'c'); text(LV.def.chant[1], W / 2, 98, 1, '#f3e2b0', OUT, 'c'); } return; }
  if (game.state !== 'intro' || game.timer > 110) drawHUD();
  if (game.state === 'intro') {
    if (game.timer < 110) { text('ROUND ' + game.round, W / 2, 96, 4, '#f3e2b0', '#4a1a12', 'c'); text(LV.def.rounds[game.round - 1] || '', W / 2, 126, 1, '#e0b04e', OUT, 'c'); }
    else text('FIGHT!', W / 2, 100, 5, '#ffd34d', '#7a1a12', 'c');
  }
  if (game.state === 'ko' && game.timer < 160) {
    const sc = game.timer < 6 ? 9 - game.timer / 2 : 6;
    text('K.O.', W / 2, 90, R(sc), '#e23a2a', '#2a0808', 'c');
  }
  if (game.state === 'end') {
    const won = game.wins[0] > game.wins[1];
    text(won ? 'ZAFER!' : 'YENILDIN', W / 2, 90, 5, won ? '#ffd34d' : '#e23a2a', OUT, 'c');
    text(won ? LV.def.winMsg : LV.def.loseMsg, W / 2, 128, 1, '#f3e2b0', OUT, 'c');
    if ((game.tick >> 5) % 2) text('ENTER - BOLUM SEC', W / 2, 142, 1, '#ffffff', OUT, 'c');
  }
}
let WARM;
const [zc, zg] = mkCanvas(W, H);

// ============================================================
//  Döngü (sabit 60 adım/sn)
// ============================================================
buildWorld();
const fxWorld = new FxLayer(W, H);
// ============================================================
//  Seviye sistemi: silahlar, kalkanlar, savaşçılar, bölümler
// ============================================================
const WEAPONS = {
  gladius:   { mid: 9, tip: 16, curve: 0, reach: 36 },
  sica:      { mid: 9, tip: 8, curve: 38, reach: 36 },
  axe:       { mid: 9, tip: 17, curve: 0, reach: 37 },
  katana:    { mid: 11, tip: 11, curve: 7, reach: 42 },
  longsword: { mid: 10, tip: 20, curve: 0, reach: 42 },
};
const SHIELD_SIZE = { scutum: [13, 3.5], parma: [8, 3], round: [11, 4], heater: [11, 4], none: [0, 0] };
Object.assign(PALS, {
  viking:    ramp({ skin: '#e0a888', skinD: '#b87a5e', hair: '#c4622a', beard: '#c4622a', metal: '#9aa6b8', metalD: '#5e6878', cloth: '#2f4f7a', trim: '#c8a040', leather: '#5a3a22', leatherD: '#3a2414',
                    gold: '#e0b850', leg: '#4a3a30', wrap: '#8a7a60', wrapD: '#5a4c3a', cape: '#6a5240', capeD: '#4a3828', fur: '#8a7a6a', shield: '#a82a22', shield2: '#e8e0d0', rim: '#3a2a1c',
                    blade: '#c8d0da', hilt: '#3a2414', haft: '#6a4a2a', haftL: '#8a6a40', belt: '#5a3a22', mail: '#8a92a0', manica: '#888', crest: '#888' }),
  berserker: ramp({ skin: '#d49878', skinD: '#a87058', hair: '#2a1a12', beard: '#3a2418', metal: '#7a8494', metalD: '#4a5260', cloth: '#3a2a22', trim: '#6a2a22', leather: '#4a2c1a', leatherD: '#2a180e',
                    gold: '#c8a040', leg: '#2e2a28', wrap: '#5a4a3a', wrapD: '#3a2e24', cape: '#3e2e22', capeD: '#2a1e16', fur: '#6a5a4a', furD: '#4a3c30', furL: '#9a8a7a', shield: '#1e1e22', shield2: '#d8b040',
                    rim: '#2a1a12', blade: '#bcc4ce', hilt: '#2a1a12', haft: '#5a3e24', haftL: '#7a5a36', belt: '#4a2c1a', mail: '#888', manica: '#888', crest: '#888' }),
  samurai:   ramp({ skin: '#e8c0a0', skinD: '#c09878', hair: '#141014', metal: '#1e1a22', metalD: '#0e0c10', cloth: '#2a2a3a', lacquer: '#a82020', lacquerD: '#6a1212', lace: '#3a5aa8', mask: '#8a1414',
                    gold: '#e8c040', leg: '#2a2c3e', leather: '#3a2a1a', leatherD: '#1e140e', blade: '#e4eaf0', hilt: '#141014', belt: '#e8c040', obi: '#c8b080', mail: '#888', manica: '#888', crest: '#888', shield: '#888', rim: '#888' }),
  ronin:     ramp({ skin: '#dcb090', skinD: '#b08868', hair: '#141014', metal: '#4a4a52', metalD: '#2a2a30', cloth: '#26324e', obi: '#d8d0b8', leg: '#585a62', leather: '#3a2a1a', leatherD: '#1e140e',
                    gold: '#b8a060', blade: '#dce2ea', hilt: '#2a1a14', belt: '#b8a060', mail: '#888', manica: '#888', crest: '#888', shield: '#888', rim: '#888' }),
  teuton:    ramp({ skin: '#e0b8a0', skinD: '#b89078', metal: '#b8c0cc', metalD: '#727a88', mail: '#8a909c', mailD: '#5a606c', cloth: '#eeeae2', clothD: '#c8c2b6', cape: '#e8e4dc', capeD: '#bab4a8',
                    shield: '#eeeae2', shieldD: '#c8c2b6', rim: '#3a3a42', blade: '#d4dbe4', hilt: '#3a2414', leather: '#4a2e1a', leatherD: '#2a180e', gold: '#c8a040', belt: '#4a2e1a', manica: '#888', crest: '#888' }),
  polish:    ramp({ skin: '#dcb498', skinD: '#b48c70', metal: '#a8b0bc', metalD: '#666e7c', mail: '#828894', mailD: '#545a66', cloth: '#a82424', clothD: '#741818', cape: '#7a1a1a', capeD: '#521010',
                    shield: '#b02828', shieldD: '#7a1a1a', rim: '#2a2a30', blade: '#ccd4de', hilt: '#2a1a10', leather: '#4a2e1a', leatherD: '#2a180e', gold: '#c8a040', belt: '#4a2e1a', manica: '#888', crest: '#888' }),
});
const FIGHTERS = {
  murmillo:  { name: 'MURMILLO', kind: 'murmillo', helm: 'murmillo', body: 'bare', legs: 'greave', manica: true, weapon: 'gladius', shield: 'scutum' },
  thraex:    { name: 'THRAEX', kind: 'thraex', helm: 'thraex', body: 'bare', legs: 'greave', manica: true, weapon: 'sica', shield: 'parma' },
  viking:    { name: 'ULFR', kind: 'viking', helm: 'viking', body: 'tunic', legs: 'trousers', cape: true, fur: true, weapon: 'axe', shield: 'round' },
  berserker: { name: 'BJORN', kind: 'berserker', helm: 'wolf', body: 'bare', tattoo: true, legs: 'trousers', cape: true, fur: true, weapon: 'axe', shield: 'round' },
  samurai:   { name: 'KENJI', kind: 'samurai', helm: 'kabuto', body: 'armor', legs: 'hakama', weapon: 'katana', shield: 'none' },
  ronin:     { name: 'RONIN', kind: 'ronin', helm: 'topknot', body: 'gi', legs: 'hakama', weapon: 'katana', shield: 'none' },
  teuton:    { name: 'KONRAD', kind: 'teuton', helm: 'greathelm', body: 'mail', legs: 'mail', cape: true, capeCross: true, emblem: 'cross', weapon: 'longsword', shield: 'heater' },
  polish:    { name: 'JAN', kind: 'polish', helm: 'bascinet', body: 'mail', legs: 'mail', cape: true, emblem: 'eagle', weapon: 'longsword', shield: 'heater' },
};
const GRADE = (a, b, c) => ({ a, b, c });
const LEVELS = {
  rome: {
    name: 'KOLEZYUM', sub: 'ROMA - GUN BATIMI', p: 'murmillo', e: 'thraex',
    build: [romeSky, romeFar, romeStands, romeArena, romeAwning, romeFore],
    fires: () => braziers.map(b => ({ mod: FX.brazier, x: b.x, y: b.y, o: { light: 0.8 } })),
    rays: { palette: PAL.sunset, flip: false, alpha: 1 }, weather: null, sky: null,
    grade: GRADE('#ffe6d6', '#fffaf2', '#f6e2d2'), shadow: { k: 0.9, s: 0.16, a: 0.45, c: '#2a1430' },
    audio: { loops: { crowd: 0.5, wind: 0.1, fire: 0.08 }, step: 'step', swing: 'swing', clash: 'clash', crowdRate: 1, music: 'rome' },
    chant: ['IUGULA!', 'IMPARATOR BASPARMAGINI ASAGI INDIRDI'], rounds: ['ILK KAN', 'IKINCI TUR', 'SON TUR'], loseMsg: 'THRAEX ARENAYI SELAMLIYOR', winMsg: 'KALABALIK ADINI HAYKIRIYOR',
    fin: ['behead', 'impale', 'cleave', 'pin'], finNames: { behead: 'DECAPITATED!', impale: 'IMPALED!', cleave: 'SKULL SPLIT!', pin: 'PINNED!' },
  },
  north: {
    name: 'KUZEY', sub: 'FIYORT - KUZEY ISIKLARI', p: 'viking', e: 'berserker',
    build: [northSky, northFar, northStand, northArena, northAwn, northFore],
    fires: () => [{ mod: FX.campfire, x: 150, y: 207, o: { light: 1 } }, { mod: FX.campfire, x: 570, y: 207, o: { light: 1 } }],
    rays: { palette: ['#02040c', '#06102a', '#102a54', '#2a5a96', '#6a9ad0', '#c4e0fa', '#ffffff'], flip: true, alpha: 0.55 },
    weather: { mod: FX.snow, palette: null }, sky: { mod: FX.aurora }, footprints: '#9aaccc', breath: true,
    grade: GRADE('#b8c6f0', '#e2e8fa', '#c6d0ea'), shadow: { k: -0.7, s: 0.14, a: 0.4, c: '#060c22' },
    audio: { loops: { crowd: 0.22, mountain: 0.45, bigfire: 0.14 }, step: 'snowstep', swing: 'whoosh', clash: 'axewood', crowdRate: 0.78, music: 'north' },
    events: [{ every: [900, 1600], fn: () => SFX.play('wolf', { vol: 0.5, jitter: 0.1 }) }, { every: [1200, 2400], fn: () => SFX.play('icecrack', { vol: 0.35 }) }],
    chant: ['VALHALLA!', 'ODIN IZLIYOR - KANINI SUNA DOK'], rounds: ['ILK KAN', 'BUZ VE DEMIR', 'RAGNAROK'], loseMsg: 'BJORN BALTASINI KALDIRIYOR', winMsg: 'SKALDLAR ADINI SOYLEYECEK',
    fin: ['behead', 'impale', 'cleave', 'pin'], finNames: { behead: 'HEAD TAKEN!', impale: 'AXE TO THE HEART!', cleave: 'SKULL SPLIT!', pin: 'PINNED TO THE ICE!' },
  },
  japan: {
    name: 'SAMURAY', sub: 'KYOTO - SAKURA ALACAKARANLIGI', p: 'samurai', e: 'ronin',
    build: [japanSky, japanFar, japanStand, japanArena, japanAwn, japanFore],
    fires: () => [{ mod: FX.candle, x: 150, y: 192, o: { light: 0.9 } }, { mod: FX.candle, x: 570, y: 192, o: { light: 0.9 } }],
    rays: { palette: ['#1a0610', '#4a1430', '#8a2a50', '#d8607a', '#f8a8a0', '#fff0d8', '#ffffff'], flip: false, alpha: 0.9 },
    weather: { mod: FX.blossoms }, sky: null,
    grade: GRADE('#ffd8e8', '#fff4f2', '#f0dae2'), shadow: { k: 1.1, s: 0.16, a: 0.42, c: '#3a1840' },
    audio: { loops: { crowd: 0.12, trees: 0.35, crickets: 0.14 }, step: 'gravel', swing: 'blade', clash: 'clash', crowdRate: 1.05, music: 'japan' },
    events: [{ every: [1500, 2600], fn: () => SFX.play('gongswell', { vol: 0.25 }) }],
    chant: ['KAISHAKU', 'SEREFLI BIR SON'], rounds: ['ICHI', 'NI', 'SAN'], loseMsg: 'RONIN KILICINI KINIYOR', winMsg: 'KLAN SEREFINI KORUDU',
    fin: ['behead', 'impale', 'cleave', 'iai'], finNames: { behead: 'KAISHAKU!', impale: 'RUN THROUGH!', cleave: 'KABUTO-WARI!', iai: 'IAI-GIRI!' },
  },
  teuton: {
    name: 'TOTON', sub: 'MARIENBURG - FIRTINA', p: 'teuton', e: 'polish',
    build: [teutonSky, teutonFar, teutonStand, teutonArena, teutonAwn, teutonFore],
    fires: () => [120, 360, 600].map(x => ({ mod: FX.torch, x, y: 178, o: { light: 1 } })),
    rays: null, weather: { mod: FX.rain }, sky: null, lightning: true,
    grade: GRADE('#c2c8d8', '#e4e8f0', '#ccd2de'), shadow: null,
    audio: { loops: { crowd: 0.25, rain: 0.5, wind: 0.12 }, step: 'puddle', swing: 'whoosh', clash: 'metalhit', crowdRate: 0.88, music: 'teuton' },
    events: [{ every: [500, 1100], fn: () => game.strike() }, { every: [700, 1500], fn: () => SFX.play('crow', { vol: 0.4 }) }, { every: [1800, 3000], fn: () => SFX.play('neigh', { vol: 0.3 }) }],
    chant: ['DEUS VULT!', 'MERHAMET YOK'], rounds: ['ILK KAN', 'CELIK VE INANC', 'SON HACLI'], loseMsg: 'JAN KILICINI GOGE KALDIRIYOR', winMsg: 'TARIKAT ZAFERINI ILAN EDIYOR',
    fin: ['behead', 'impale', 'cleave', 'pin'], finNames: { behead: 'HEAD TAKEN!', impale: 'DEUS VULT!', cleave: 'HELM SPLITTER!', pin: 'MERCY STROKE!' },
  },
};
const LEVEL_ORDER = ['rome', 'north', 'japan', 'teuton'];
const BUILT = {};
let LV = null;
const fxSky = new FxLayer(W, 190), fxWeather = new FxLayer(W, H), fxRays = new FxLayer(W, H);
let raysFx = null, raysReady = false, skyReady = false;

function buildLevel(id) {
  const def = LEVELS[id];
  LSKY = layer(0.08); LFAR = layer(0.3); LSTAND = layer(0.6); LARENA = layer(1); LAWN = layer(0.85); LFORE = layer(1.3);
  crowd = []; braziers = []; banners = [];
  for (const f of def.build) f();
  return BUILT[id] = { id, def, LSKY, LFAR, LSTAND, LARENA, LAWN, LFORE, crowd, braziers, banners };
}
function useLevel(id) {
  const L = BUILT[id] || buildLevel(id);
  ({ LSKY, LFAR, LSTAND, LARENA, LAWN, LFORE, crowd, braziers, banners } = L);
  LV = L; const d = L.def;
  WARM = (() => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, d.grade.a); g.addColorStop(0.45, d.grade.b); g.addColorStop(1, d.grade.c); return g; })();
  fxWorld.clear(); for (const f of d.fires()) fxWorld.spawn(f.mod, { x: f.x, y: f.y, seed: f.x, ...f.o });
  fxRays.clear(); raysFx = d.rays ? fxRays.spawn(FX.rays, { x: 240, y: 262, palette: d.rays.palette, flip: d.rays.flip, seed: 3 }) : null; raysReady = false;
  fxSky.clear(); if (d.sky) fxSky.spawn(d.sky.mod, { x: 240, y: 190, seed: 5 }); skyReady = false;
  fxWeather.clear(); if (d.weather) for (const [x, s] of [[160, 11], [400, 23]]) fxWeather.spawn(d.weather.mod, { x, y: 262, seed: s, ...(d.weather.palette ? { palette: d.weather.palette } : {}) });
  for (const [F, k] of [[player, d.p], [enemy, d.e]]) F.configure(FIGHTERS[k]);
  game.events = (d.events || []).map(e => ({ ...e, t: R(rnd(e.every[0], e.every[1])) }));
  SFX.setLevel(d.audio);
}
function strikeLightning() { game.lightning = 1; game.flash = Math.max(game.flash, 0.35); setTimeout(() => SFX.play(Math.random() < 0.5 ? 'thunder' : 'thunderroll', { vol: 0.9 }), R(rnd(200, 1100))); }

// bölüm seçim ekranı: arkada seçili bölüm canlı oynar
function drawSelect() {
  const t = game.tick, sel = game.sel;
  ctx.fillStyle = 'rgba(10,8,8,0.55)'; ctx.fillRect(0, 0, W, 54); ctx.fillRect(0, H - 92, W, 92);
  text('ARENA', W / 2, 10, 5, '#f0c060', '#4a1a12', 'c');
  text('BOLUM SEC', W / 2, 40, 1, '#f3e2b0', OUT, 'c');
  const cw = 108, gap = 8, x0 = (W - (cw * 4 + gap * 3)) / 2, y0 = H - 82;
  LEVEL_ORDER.forEach((id, i) => {
    const d = LEVELS[id], x = x0 + i * (cw + gap), on = i === sel;
    ctx.fillStyle = on ? '#2a1a10' : '#16100c'; ctx.fillRect(x, y0, cw, 64);
    ctx.fillStyle = on ? ((t >> 3) % 2 ? '#ffd34d' : '#e0b04e') : '#4a3a2c';
    ctx.fillRect(x, y0, cw, 2); ctx.fillRect(x, y0 + 62, cw, 2); ctx.fillRect(x, y0, 2, 64); ctx.fillRect(x + cw - 2, y0, 2, 64);
    text((i + 1) + '. ' + d.name, x + cw / 2, y0 + 8, 2, on ? '#ffffff' : '#a89a88', OUT, 'c');
    text(d.sub, x + cw / 2, y0 + 26, 1, on ? '#f3e2b0' : '#7a6e60', null, 'c');
    text(FIGHTERS[d.p].name + ' VS ' + FIGHTERS[d.e].name, x + cw / 2, y0 + 40, 1, on ? '#e0b04e' : '#6a5e50', null, 'c');
    if (on) text('ENTER', x + cw / 2, y0 + 52, 1, (t >> 4) % 2 ? '#ffffff' : '#c8b898', null, 'c');
  });
  text('A / D  -  1 2 3 4', W / 2, H - 9, 1, '#a89a88', null, 'c');
}

for (const id of LEVEL_ORDER) buildLevel(id);
useLevel('rome');
player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1);
addEventListener('keydown', e => { if (e.code === 'KeyM') SFX.toggle(); });
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(100, now - last) * game.timeScale; last = now;
  while (acc >= 1000 / 60) { game.step(); fxWeather.update(1 / 60); fxWorld.update(1 / 60 * (game.state === 'ko' ? game.timeScale : 1)); for (const k in pressed) delete pressed[k]; acc -= 1000 / 60; }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// ---------- opengame test sözleşmesi: window.__omGame (getState / runSelfTests / sendAction / tuning) ----------
const PHASE = { title: 'menu', intro: 'playing', fight: 'playing', ko: 'playing', end: 'over' };
const finite = o => Object.values(o).every(v => typeof v !== 'number' || Number.isFinite(v));
window.__omGame = {
  get phase() { return PHASE[game.state]; },
  getState() {
    const f = F => ({ x: +F.x.toFixed(1), hp: +F.hp.toFixed(1), st: +F.st.toFixed(1), state: F.state, dead: F.dead });
    return { phase: PHASE[game.state], state: game.state, round: game.round, wins: [...game.wins], player: f(player), enemy: f(enemy), fx: fxWorld.list.length, audioReady: SFX.ready };
  },
  sendAction(a) { if (a && a.key) { pressed[a.key] = true; keys[a.key] = !!a.hold; if (!a.hold) setTimeout(() => keys[a.key] = false, 80); } },
  tuning: { get: () => ({ ...TUNE }), set: (id, v) => { if (id in TUNE) TUNE[id] = v; } },
  runSelfTests() {
    const r = {};
    r.ready = { pass: crowd.length > 100 && Object.keys(BUILT).length === 4, detail: `${LV.id}: ${crowd.length} seyirci, ${Object.keys(BUILT).length} bölüm` };
    r.pixelfx = { pass: fxWorld.list.filter(fx => fx.meta.loop).length >= 2, detail: `${fxWorld.list.length} efekt, hava: ${fxWeather.list.length}, gök: ${fxSky.list.length}` };
    r.fighters = { pass: !!(player.helm && enemy.helm && WEAPONS[player.weapon] && PALS[enemy.kind]), detail: `${player.name} vs ${enemy.name}` };
    r.finiteState = { pass: finite(player) && finite(enemy) && finite(game.pose || {}), detail: 'NaN yok' };
    r.hpRange = { pass: [player, enemy].every(F => F.hp >= 0 && F.hp <= 100 && F.st >= 0 && F.st <= 100), detail: `${player.hp | 0}/${enemy.hp | 0}` };
    r.arenaBounds = { pass: [player, enemy].every(F => F.dead || (F.x >= 16 && F.x <= WW - 16)), detail: `${player.x | 0}, ${enemy.x | 0}` };
    r.camera = { pass: game.cam >= -1 && game.cam <= WW - W + 1, detail: `${game.cam | 0}` };
    r.phase = { pass: !!PHASE[game.state], detail: game.state };
    return r;
  }
};
window.__game = { game, player, enemy, ai, keys, pressed, fxWorld, TUNE, FINISHERS, useLevel, LEVELS, get LV() { return LV; } };

