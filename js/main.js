// Arena — 2D pixel art 1v1 düello. pixelfx (efektler), earshot + sfxwright (sesler), opengame (oyun hissi kuralları,
// tuning.json ve window.__omGame test kancası sözleşmesi) ile.
import { makeUI } from './ui.js';
import { makeInput, makeTriggers } from './input.js';
import * as CAR from './career.js';
import { readRoad, writeRoad, encounter, record, score, testRoad } from './campaign.js';
import { landscape } from './realms.js';
import { hellas } from './hellas.js';
import { egypt } from './egypt.js';
import { steppe } from './steppe.js';
import { ottoman } from './ottoman.js';
import { tilt } from './tilt.js';
import { alley } from './alley.js';
import { boxing } from './boxing.js';
import { olympus } from './olympus.js';
import { plasma, cyber, ninja, pirate, setRealms2Kit, LEGENDS2 } from './realms2.js';
import { fightStyles } from './styles.js';
import { L as LT, lang, setLang, MISSED } from './lang.js';
window.__missed = MISSED;
import { legendKit, rivalFor, bodyFor, pairFor, nameFor, bioFor, STORY, WHY, rng, addEra } from './legends.js';
import { SFX } from './audio.js';
import { FX, PAL, FxLayer } from './fx.js';

// Oyun hissi ayarları: opengame game-feel tablosuna göre (orta vuruş 45–70 ms donma / 0.25–0.45 travma,
// ağır 80–120 ms / 0.55–0.85). tuning.json yüklenirse üzerine yazar.
const TUNE = {
  linkStartMs: 30, linkEndMs: 420, bufferMs: 110, lightCost: 10, heavyCost: 21, specialCost: 26, missCost: 7, missMs: 220, earlyMs: 120, repeat2: 0.82, repeat3: 0.6, refund: 6, parryMs: 95,
  hitstopLightMs: 65, hitstopHeavyMs: 115, hitstopBlockMs: 55, hitstopKoMs: 170, shakeMax: 11, shakeScale: 1.35, kick: 5, traumaDecay: 1.5, animFps: 15, rays: 1, gore: 1.7 };
fetch('./tuning.json').then(r => r.ok ? r.json() : null).then(j => { if (j && j.values) for (const v of j.values) if (v.id in TUNE) TUNE[v.id] = v.value; }).catch(() => {});
// Zor, ilk sürümün zamanlamasını ve saldırı sıklığını korur.
const difficulties = [
  {id:'easy', name:'Kolay', damage:.5, defense:.42, delay:10, regen:1.5, extraMs:100, grace:12, color:'#89e9bf'},
  {id:'normal', name:'Normal', damage:.75, defense:.73, delay:5, regen:1.2, extraMs:50, grace:6, color:'#ffcf73'},
  {id:'hard', name:'Zor', damage:1, defense:1, delay:0, regen:1, extraMs:0, grace:0, color:'#ff967b'},
];
const difficultyKey = 'arena.zorluk';
function savedDifficulty() {
  try { return difficulties.find(d=>d.id===localStorage.getItem(difficultyKey)) || difficulties[0]; }
  catch { return difficulties[0]; }
}
function linkEnd(F) {
  return TUNE.linkEndMs + (F === player ? game.difficulty.extraMs : 0) + (F.perks?.has('USTA ZİNCİR') ? 120 : 0) + (F.techMs || 0);
}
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
  '+':'000010111010000', '>':'100010001010100', '<':'001010100010001', '%':'101001010100101',
  A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
  G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',
  M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',
  S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',
  Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110',
  '4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',
  '!':'010010010000010', ',':'000000000010100', "'":'010010000000000', '?':'110001010000010', '(':'010100100100010', ')':'010001001001010','.':'000000000000010','-':'000000111000000','/':'001001010100100',':':'000010000010000',' ':'000000000000000'
};
function textW(s, sc) { return s.length * 4 * sc - sc; }
function text(s, x, y, sc = 1, c = '#fff', sh = OUT, align = 'l') {
  s = LT(String(s)); s = lang() === 'en' ? s.toUpperCase() : s.toLocaleUpperCase('tr-TR');
  const base = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (align === 'c') x -= textW(s, sc) / 2; else if (align === 'r') x -= textW(s, sc);
  x = R(x); y = R(y);
  for (const pass of sh ? [1, 0] : [0]) {
    ctx.fillStyle = pass ? sh : c;
    const o = pass ? Math.min(sc, 2) : 0;
    for (let i = 0; i < s.length; i++) {
      const gl = GL[base[i]] || GL[' '];
      const mark = (dx,dy) => ctx.fillRect(x + (i*4+dx)*sc + o, y + dy*sc + o, sc, sc);
      if ('ŞÇ'.includes(s[i])) mark(1,5);
      if ('ÖÜĞ'.includes(s[i])) { mark(0,-1); mark(2,-1); }
      if (s[i] === 'İ') mark(1,-2);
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
  // taşların ıslak parlaklığı, meşale ışığı ve yosun
  for (let i = 0; i < 700; i++) { const x = R(rnd(0, w)), y = R(rnd(213, H)); g.fillStyle = pick(['#6a6e7a', '#5a5e6a', '#7a7e8a']); g.fillRect(x, y, R(rnd(1, 4)), 1); }
  for (let i = 0; i < 120; i++) { const x = R(rnd(0, w)), y = R(rnd(212, H)); g.fillStyle = pick(['#3a4a2a', '#4a5a30']); g.fillRect(x, y, 2, 1); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const x of [120, 360, 600]) { g.translate(x, 226); g.scale(1, .3); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 80); gr.addColorStop(0, 'rgba(255,150,70,.28)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 80, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); }
  g.restore();
  { const gr = g.createLinearGradient(0, 212, 0, 226); gr.addColorStop(0, 'rgba(10,10,16,.5)'); gr.addColorStop(1, 'rgba(10,10,16,0)'); g.fillStyle = gr; g.fillRect(0, 212, w, 14); }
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
// ---------- canlı seyirciler ----------
// Her seyirci kendi bedeni, kıyafeti, şapkası ve huyuyla çizilir (6 kare: oturur, sola/sağa bakar, alkışlar,
// tek kol kaldırır, iki kolla ayağa fırlar). Kafalar dövüşü izler, bazıları yanındakiyle konuşur, kalabalık
// vuruşlara gecikmeli tepki verir.
const CROWD_STYLE = {
  rome:   { hats: ['laurel', null, null, 'scarf', null], cloth: ['#f0e8d8', '#d8c8a8', '#b83a2a', '#6a3a7a', '#e8d8b0', '#8a6a4a'] },
  north:  { hats: ['hood', 'fur', 'fur', null, 'helm'], cloth: ['#5a4a3a', '#3a4a5a', '#6a3a2a', '#7a6a5a', '#4a3a30'] },
  japan:  { hats: ['straw', null, 'knot', 'knot'], cloth: ['#2a2a3a', '#6a2a2a', '#3a5a6a', '#e8e0d0', '#5a4a6a'], skins: ['#f0d0b0', '#e8c0a0', '#d8b090'] },
  teuton: { hats: ['hood', 'helm', 'hood', null], cloth: ['#5a5450', '#3a3a42', '#e8e4dc', '#6a4a2a', '#4a5a3a'] },
  alley:  { hats: ['cap', 'cap', null, 'scarf', 'fez'], cloth: ['#3a2a2a', '#2a2a3a', '#5a4a3a', '#6a2a2a', '#4a4a3a'] },
  hellas: { hats: ['laurel', null, null, 'scarf'], cloth: ['#f0ead8', '#c8a070', '#2a5a8a', '#8a2a2a', '#e8dcc0'] },
  egypt:  { hats: ['nemes', 'scarf', null, null], cloth: ['#f4f0e4', '#e8dcc0', '#2a5a8a', '#c8a040'], skins: ['#a0603a', '#8a5030', '#6a3a22', '#c08050'] },
  steppe: { hats: ['fur', 'fur', 'cap', null], cloth: ['#7a2a2a', '#2a5a6a', '#6a5a2a', '#4a3a2a', '#3a6a3a'], skins: ['#d8a878', '#c89868', '#e0b088'] },
  ottoman:{ hats: ['turban', 'turban', 'bork', null, 'fez'], cloth: ['#b02a22', '#2a5a3a', '#e8dcc0', '#2a3a7a', '#6a2a5a'] },
  tilt:   { hats: ['hood', 'hennin', 'hood', null, 'hennin'], cloth: ['#2a4a8a', '#8a2a3a', '#e8c050', '#3a6a3a', '#6a3a7a'] },
  boxing: { hats: ['cap', 'afro', null, 'shades', 'afro', 'visor', null], cloth: ['#e83a8a', '#1ea8c8', '#f4f0e6', '#ffe03a', '#2a2a30', '#6a2aa8', '#e85a2a', '#2ae86a'], skins: ['#f0c8a0', '#c8946a', '#8a5a3a', '#5a3220', '#3a2014'] },
  olympus:{ hats: ['laurel', 'laurel', 'halo', null], cloth: ['#f4f0e6', '#e8c050', '#c8d8f0', '#e8b8c8', '#ffffff'], skins: ['#f0d0b0', '#e0b898', '#c89070'] },
};
const SKINS = ['#f0c8a0', '#e0b088', '#c8946a', '#a87050', '#7a4a30'], HAIRS = ['#1a120e', '#3a2414', '#5a3a1e', '#8a5a2a', '#c8a050', '#d8d0c8', '#2a1a12'];
const CCW = 13, CCH = 24, CX = 6;
function paintPerson(p, f, px) {
  const S = !p.big, hw = S ? 2 : 3, hh = S ? 2 : 3, bw = S ? 3 : 5, bh = S ? 5 : 7;
  const lift = f >= 4 ? (S ? 1 : 2) : 0, b0 = -Math.floor(bw / 2), b1 = b0 + bw - 1;
  const top = -bh - lift + 1, hy = top - hh, hx = (f === 1 ? -1 : f === 2 ? 1 : 0) - Math.floor(hw / 2);
  const C = p.cloth, CL = p.clothL, CD = p.clothD, sk = p.skin;
  for (let y = top; y <= 0; y++) for (let x = b0; x <= b1; x++) px(x, y, x === b0 ? CL : x === b1 ? CD : (p.trim && y === top + 1 ? p.trim : C));
  if (p.belt && !S) for (let x = b0; x <= b1; x++) px(x, top + 4, p.belt);
  for (let y = hy; y < hy + hh; y++) for (let x = hx; x < hx + hw; x++) px(x, y, sk);
  if (!p.bald) { for (let x = hx; x < hx + hw; x++) px(x, hy, p.hair); if (!S) px(f === 2 ? hx : hx + hw - 1 + (f === 1 ? 0 : 0), hy + 1, p.long ? p.hair : null); }
  if (p.long) { px(hx - 1, hy + 1, p.hair); px(hx + hw, hy + 1, p.hair); if (!S) { px(hx - 1, hy + 2, p.hair); px(hx + hw, hy + 2, p.hair); } }
  if (!S) { const ey = hy + 1, d = f === 1 ? -1 : f === 2 ? 1 : 0; px(hx + (d < 0 ? 0 : d > 0 ? 2 : 0), ey, '#1a1010'); if (!d) px(hx + 2, ey, '#1a1010'); if (p.beard) for (let x = hx; x < hx + hw; x++) px(x, hy + 2, p.beard); if (f === 5) px(hx + 1, hy + 2, '#5a1a1a'); }
  const hat = p.hat, hc = p.hatC;
  if (hat === 'cap') { for (let x = hx; x < hx + hw; x++) px(x, hy - 1, hc); px(f === 1 ? hx - 1 : hx + hw, hy, hc); }
  if (hat === 'fedora') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy, hc); for (let x = hx; x < hx + hw; x++) { px(x, hy - 1, hc); if (!S) px(x, hy - 2, hc); } if (!S) for (let x = hx; x < hx + hw; x++) px(x, hy - 1, p.band); }
  if (hat === 'bowler') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy, hc); for (let x = hx; x < hx + hw; x++) px(x, hy - 1, hc); if (!S) px(hx + 1, hy - 2, hc); }
  if (hat === 'hood') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy - 1, hc); px(hx - 1, hy, hc); px(hx + hw, hy, hc); if (!S) { px(hx - 1, hy + 1, hc); px(hx + hw, hy + 1, hc); } }
  if (hat === 'fur') { for (let x = hx - 1; x <= hx + hw; x++) { px(x, hy - 1, hc); px(x, hy, x === hx - 1 || x === hx + hw ? hc : null); } if (!S) for (let x = hx; x < hx + hw; x++) px(x, hy - 2, p.band); }
  if (hat === 'helm') { for (let x = hx; x < hx + hw; x++) { px(x, hy - 1, '#8a929c'); px(x, hy, '#a8b0ba'); } px(hx + 1, hy + 1, '#6a727c'); }
  if (hat === 'straw') { for (let x = hx - 2; x <= hx + hw + 1; x++) px(x, hy, hc); for (let x = hx; x < hx + hw; x++) px(x, hy - 1, hc); }
  if (hat === 'knot') px(hx + 1, hy - 1, p.hair);
  if (hat === 'laurel') { px(hx - 1, hy, '#6a9a38'); px(hx + hw, hy, '#6a9a38'); px(hx, hy - 1, '#8aba48'); px(hx + hw - 1, hy - 1, '#8aba48'); }
  if (hat === 'scarf' || hat === 'nemes') { const c1 = hat === 'nemes' ? '#e8c050' : hc; for (let x = hx - 1; x <= hx + hw; x++) px(x, hy - 1, c1); for (let y = hy; y < hy + hh + 1; y++) { px(hx - 1, y, c1); px(hx + hw, y, hat === 'nemes' && y % 2 ? '#2a4a9a' : c1); } }
  if (hat === 'turban') { for (let x = hx - 1; x <= hx + hw; x++) { px(x, hy - 1, '#f0ead8'); px(x, hy, x % 2 ? '#d8cfb8' : '#f0ead8'); } if (!S) for (let x = hx; x < hx + hw; x++) px(x, hy - 2, '#f0ead8'); }
  if (hat === 'bork') for (let y = hy - (S ? 3 : 5); y < hy; y++) for (let x = hx; x < hx + hw; x++) px(x, y, x === hx ? '#ffffff' : '#e8e0cc');
  if (hat === 'fez') { for (let y = hy - (S ? 1 : 2); y < hy; y++) for (let x = hx; x < hx + hw; x++) px(x, y, '#b01e1e'); }
  if (hat === 'hennin') { for (let i = 0; i < (S ? 4 : 7); i++) px(hx + Math.floor(hw / 2) + (i > 3 ? 1 : 0), hy - 1 - i, hc); px(hx, hy - 1, hc); }
  if (hat === 'afro') { for (let y = hy - (S ? 1 : 2); y <= hy + (S ? 0 : 1); y++) for (let x = hx - 1; x <= hx + hw; x++) if (y < hy || x === hx - 1 || x === hx + hw) px(x, y, p.hair); }
  if (hat === 'visor') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy, hc); }
  if (hat === 'shades' && !S) for (let x = hx; x < hx + hw; x++) px(x, hy + 1, '#0a0a10');
  if (hat === 'halo') for (let x = hx; x < hx + hw; x++) px(x, hy - 2, '#ffe070');
  // kollar
  const shY = top + 1, L = b0 - 1, Rr = b1 + 1, hand = (x, y) => px(x, y, sk);
  const down = side => { const x = side < 0 ? L : Rr; for (let y = shY; y < shY + (S ? 3 : 4); y++) px(x, y, y === shY + (S ? 2 : 3) ? sk : CD); };
  const up = (side, flag) => { const x = side < 0 ? L : Rr; for (let k = 0; k < (S ? 3 : 5); k++) px(x + (k > (S ? 1 : 2) ? side : 0), shY - 1 - k, k === (S ? 2 : 4) ? sk : C); if (flag && p.rag) { const fx = x + (S ? side : side), fy = shY - (S ? 4 : 6); px(fx, fy, p.rag); px(fx + side, fy, p.rag); px(fx, fy - 1, p.rag); px(fx + side, fy - 1, p.rag); } };
  if (f <= 2) { down(-1); down(1); if (p.cup && !S) { hand(Rr, shY + 2); px(Rr + 1, shY + 1, p.cup); px(Rr + 1, shY + 2, p.cup); } }
  if (f === 3) { px(L, shY, CD); px(Rr, shY, CD); px(L + 1, shY + 1, CD); px(Rr - 1, shY + 1, CD); hand(-1 + (S ? 1 : 0), shY + 2); hand(S ? 0 : 1, shY + 2); }
  if (f === 4) { down(-p.side); up(p.side, false); }
  if (f === 5) { up(-1, p.side < 0); up(1, p.side > 0); }
}
function reviveCrowd(id) {
  if (!crowd.length) return;
  const st = CROWD_STYLE[id] || CROWD_STYLE.rome, big = (LSTAND.CH || 14) >= 14;
  crowd.sort((a, b) => a.y - b.y);
  for (const c of crowd) {
    const cloth = pick(st.cloth), female = Math.random() < .3;
    Object.assign(c, {
      big: big && !c.small, cloth: mix(cloth, pick(['#000000', '#ffffff']), rnd(0, .15)), skin: pick(st.skins || SKINS), hair: pick(HAIRS),
      long: female && Math.random() < .8, bald: !female && Math.random() < .08, beard: !female && Math.random() < .3 ? pick(HAIRS) : null,
      hat: pick(st.hats), hatC: pick(['#2a2420', '#3a3a42', '#6a4a2a', '#5a2a2a', '#e8e0d0', '#2a3a2a', cloth]), band: pick(['#1a1a1a', '#8a2a22', '#e8d8b0']),
      trim: Math.random() < .3 ? pick(['#e8c050', '#b02a22', '#2a4a8a']) : null, belt: Math.random() < .4 ? '#3a2414' : null,
      rag: Math.random() < .25 ? pick(['#e8e0d0', '#b02a22', '#e8c050', '#2a5a8a']) : null, cup: Math.random() < .12 ? '#b8a080' : null,
      cigar: Math.random() < (st.cigar || 0), side: Math.random() < .5 ? -1 : 1,
      zeal: rnd(.55, 1.45), lag: R(rnd(0, 28)), sp: rnd(.05, .17), ph: rnd(0, 6.3),
      chat: R(rnd(260, 900)), chatDir: Math.random() < .5 ? 1 : 2, restless: Math.random() < .12,
    });
    c.clothL = mix(c.cloth, '#fff1d6', .25); c.clothD = mix(c.cloth, '#1a0c14', .3);
  }
  const PER = 60, [atlas, ag] = mkCanvas(CCW * 6 * PER, CCH * Math.max(1, Math.ceil(crowd.length / PER)));
  crowd.forEach((p, i) => {
    const ax = (i % PER) * CCW * 6, ay = ((i / PER) | 0) * CCH;
    for (let f = 0; f < 6; f++) { const ox = ax + f * CCW + CX, oy = ay + CCH - 1; paintPerson(p, f, (x, y, c) => { if (c) { ag.fillStyle = c; ag.fillRect(ox + x, oy + y, 1, 1); } }); }
    p.ax = ax; p.ay = ay;
  });
  LSTAND.atlas = atlas; LSTAND.CW = CCW; LSTAND.CH = CCH; LSTAND.live = true;
}
const exHist = new Float32Array(32);
function drawCrowd(cam) {
  const t = game.tick, ox = -R(cam * LSTAND.p), A = LSTAND.atlas, CW = LSTAND.CW, CH = LSTAND.CH;
  const wave = game.wave > 0, act = (player.x + enemy.x) / 2 - cam;
  exHist[t & 31] = game.excite;
  for (const c of crowd) {
    const x = c.x + ox; if (x < -8 || x > W + 8) continue;
    const e = clamp(exHist[(t - c.lag) & 31] * c.zeal, 0, 1), s = Math.sin(t * c.sp + c.ph);
    let f = 0, y = c.y;
    if (wave && Math.sin(t * 0.09 - c.x * 0.035) > 0.75) f = 5;
    else if (e > 0.68) f = s > -0.2 ? 5 : 4;
    else if (e > 0.38) f = ((t + c.lag) >> 3) & 1 ? 3 : 0;
    else if (e > 0.2 && s > 0.75) f = 4;
    else {
      const dx = act - x; f = Math.abs(dx) < 16 ? 0 : dx < 0 ? 1 : 2;
      if ((t + c.lag * 13) % c.chat < 50) f = c.chatDir;
      if (c.restless && (t + c.lag * 7) % 1100 < 70) f = 4;
    }
    if (f >= 4 && ((t + c.lag) >> 2) & 1) y -= 1;
    ctx.drawImage(A, c.ax + f * CW, c.ay, CW, CH, x + 2 - CX, y - CH + 1, CW, CH);
    if (c.cigar && c.big && f <= 2 && ((t + c.lag * 5) % 160) < 90) { ctx.fillStyle = (t >> 3) & 1 ? '#ff7a2a' : '#ffb040'; ctx.fillRect(x + 2 + (f === 1 ? -2 : 2), y - 8, 1, 1);
      if (((t + c.lag) % 160) < 40) { ctx.fillStyle = '#8a827a66'; ctx.fillRect(x + 3, y - 12 - ((t >> 2) & 3), 1, 2); } }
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
// ============================================================
//  Savaşçıya özel dövüş stilleri: duruş, 3'lü hafif kombo, ağır saldırı, özel hareket, istatistikler
//  P(lean, su, sf, wu, wf, sw, bt, bs, ft, fs, hy) — açılar derece: 0 aşağı, 90 ileri, 180 yukarı
//  İki elle tutulan silahlarda (kalkansız) kalkan kolu otomatik olarak kılıç koluna kilitlenir.
// ============================================================
const MA = (o) => ({ k: 'light', wind: 9, act: 5, rec: 13, dmg: 8, cost: 12, kb: 2.2, stun: 15, lunge: 2.2, gdmg: 1.4, sever: 0.08, ...o });
const MH = (o) => MA({ k: 'heavy', wind: 21, act: 6, rec: 24, dmg: 18, cost: 26, kb: 4.5, stun: 26, lunge: 3.4, gdmg: 2.4, sever: 0.32, ...o });
const MS = (o) => MA({ k: 'special', wind: 14, act: 7, rec: 22, dmg: 6, cost: 30, kb: 3, stun: 20, lunge: 2, gdmg: 1, sever: 0, cool: 300, ...o });
const LEGS = { wide: [-30, -12, 30, 10], lunge: [-44, -20, 44, 16], low: [-46, -18, 48, 24], std: [-22, -8, 24, 8] };
const Q = (lean, su, sf, wu, wf, sw, legs = 'std', hy = 2) => { const l = LEGS[legs]; return P(lean, su, sf, wu, wf, sw, l[0], l[1], l[2], l[3], hy); };
const FS = fightStyles({ Q, MA, MH });

const MOVES = {
  // Murmillo: kalkan önde, gladius kalça hizasında; kısa saplamalar ve kalkan darbesi
  murmillo: { stats: { armor: 0.12, speed: 1, regen: 0.42, dmg: 1 }, idle: Q(8, 70, 95, -10, 85, 95, 'std', 3), block: Q(2, 80, 100, -20, 60, 100, 'wide', 4),
    light: [
      MA({ name: 'Saplama', w: Q(0, 72, 96, -45, 40, 95, 'wide', 3), a: Q(24, 62, 92, 82, 90, 91, 'lunge', 3), f: Q(18, 66, 94, 70, 86, 92, 'lunge', 3), dmg: 7, wind: 7, rec: 11 }),
      MA({ name: 'Yüksek saplama', w: Q(2, 72, 96, -40, 60, 110, 'wide', 3), a: Q(22, 62, 94, 96, 110, 104, 'lunge', 2), f: Q(18, 66, 94, 86, 100, 100, 'lunge', 2), dmg: 7, wind: 6 }),
      MA({ name: 'Kalkan altından', w: Q(14, 82, 102, -25, 20, 60, 'low', 6), a: Q(26, 72, 96, 70, 118, 132, 'lunge', 3), f: Q(20, 70, 96, 80, 130, 145, 'lunge', 3), dmg: 10, wind: 8, sever: 0.14 }),
    ],
    heavy: MH({ name: 'Tepeden', w: Q(-14, 60, 90, 165, 195, 225, 'wide', 4), a: Q(32, 50, 80, 62, 40, 30, 'lunge', 5), f: Q(38, 45, 75, 40, 15, 6, 'lunge', 7) }),
    special: MS({ name: 'KALKAN DARBESİ', kind: 'bash', w: Q(-8, 50, 60, -20, 40, 100, 'wide', 4), a: Q(28, 96, 96, -10, 60, 100, 'lunge', 3), f: Q(20, 90, 96, -10, 70, 100, 'lunge', 3), lunge: 4.5, dmg: 4, kb: 6, stun: 34 }) },
  // Thraex: çömelik, eğri sica yukarıda; kanca savuruşlar ve diz arkası kesiği
  thraex: { stats: { armor: 0, speed: 1.15, regen: 0.5, dmg: 1 }, idle: Q(14, 60, 85, 120, 160, 200, 'wide', 6), block: Q(4, 80, 100, 100, 140, 170, 'wide', 5),
    light: [
      MA({ name: 'Kanca', w: Q(-4, 55, 85, 150, 190, 215, 'wide', 4), a: Q(24, 40, 70, 70, 40, 30, 'lunge', 4), f: Q(28, 30, 60, 40, 10, -10, 'lunge', 5), dmg: 7, wind: 7 }),
      MA({ name: 'Ters kanca', w: Q(20, 50, 80, 40, 20, -10, 'lunge', 4), a: Q(8, 50, 80, 120, 150, 160, 'lunge', 3), f: Q(0, 50, 80, 140, 170, 190, 'wide', 3), dmg: 7, wind: 5 }),
      MA({ name: 'Dönen kesik', w: Q(-12, 40, 80, -50, -20, 200, 'wide', 4), a: Q(22, 30, 60, 88, 92, 94, 'lunge', 3), f: Q(26, 30, 60, 110, 130, 140, 'lunge', 3), dmg: 10, sever: 0.14 }),
    ],
    heavy: MH({ name: 'Sıçrayan kanca', w: Q(-16, 50, 80, 168, 196, 228, 'low', 8), a: Q(34, 40, 70, 60, 36, 22, 'lunge', 4), f: Q(38, 40, 70, 40, 10, -12, 'lunge', 6), lunge: 4.5, wind: 18 }),
    special: MS({ name: 'DİZ ARKASI', kind: 'hamstring', w: Q(30, 50, 80, 40, 20, 200, 'low', 10), a: Q(40, 40, 70, 60, 40, 22, 'low', 13), f: Q(42, 40, 70, 40, 20, 0, 'low', 13), dmg: 6, wind: 10, lunge: 3.5, cool: 260 }) },
  // Viking: balta omuzda, yuvarlak kalkan ortada; yatay yarmalar, kalkan çengeli
  viking: { stats: { armor: 0.1, speed: 0.95, regen: 0.42, dmg: 1.05 }, idle: Q(8, 60, 90, 30, 150, 170, 'std', 3), block: Q(0, 82, 100, 20, 140, 170, 'wide', 4),
    light: [
      MA({ name: 'Yatay yarma', w: Q(-10, 62, 92, -55, -75, -95, 'wide', 3), a: Q(22, 50, 82, 90, 92, 92, 'lunge', 3), f: Q(26, 44, 76, 115, 140, 150, 'lunge', 3), dmg: 8 }),
      MA({ name: 'Ters yarma', w: Q(20, 52, 84, 120, 145, 160, 'lunge', 3), a: Q(24, 52, 84, 60, 38, 28, 'lunge', 4), f: Q(28, 50, 80, 30, 5, -15, 'lunge', 5), dmg: 8, wind: 7 }),
      MA({ name: 'Tepeden balta', w: Q(-14, 62, 92, 160, 192, 220, 'wide', 3), a: Q(30, 52, 84, 60, 34, 18, 'lunge', 5), f: Q(34, 50, 80, 40, 10, 0, 'lunge', 6), dmg: 12, wind: 11, sever: 0.18 }),
    ],
    heavy: MH({ name: 'Çift el yarma', w: Q(-20, 150, 175, 165, 192, 222, 'wide', 5), a: Q(38, 40, 25, 56, 30, 12, 'lunge', 7), f: Q(40, 30, 10, 36, 8, -5, 'lunge', 8), gdmg: 3.6, wind: 24, dmg: 20 }),
    special: MS({ name: 'KALKAN ÇENGELİ', kind: 'hook', w: Q(4, 60, 90, 100, 140, 160, 'std', 3), a: Q(20, 50, 90, 95, 100, 80, 'lunge', 3), f: Q(-12, 60, 90, 40, 60, 60, 'wide', 3), dmg: 4, kb: -3, wind: 9 }) },
  // Berserker: kambur, balta aşağıda sallanır; vahşi seri savuruşlar ve öfke
  berserker: { stats: { armor: 0, speed: 1.1, regen: 0.5, dmg: 1.1 }, idle: Q(22, 50, 70, -20, 10, 30, 'wide', 6), block: Q(6, 80, 100, 20, 100, 150, 'wide', 5),
    light: [
      MA({ name: 'Yükselen', w: Q(16, 50, 70, -40, -60, -20, 'wide', 6), a: Q(10, 50, 70, 100, 140, 160, 'lunge', 4), f: Q(4, 50, 70, 130, 170, 190, 'wide', 4), dmg: 7, wind: 6, rec: 10 }),
      MA({ name: 'Çakılan', w: Q(0, 50, 70, 150, 180, 205, 'wide', 4), a: Q(30, 50, 70, 60, 30, 12, 'lunge', 6), f: Q(34, 50, 70, 30, 5, -10, 'lunge', 7), dmg: 8, wind: 5, rec: 10 }),
      MA({ name: 'Savurma', w: Q(-8, 50, 70, -60, -90, -95, 'wide', 4), a: Q(24, 50, 70, 90, 92, 92, 'lunge', 4), f: Q(28, 50, 70, 120, 140, 150, 'lunge', 4), dmg: 10, wind: 6, sever: 0.16 }),
    ],
    heavy: MH({ name: 'Atlayan balta', w: Q(30, 40, 60, 150, 180, 212, 'low', 12), a: Q(38, 40, 40, 58, 30, 12, 'lunge', 6), f: Q(40, 40, 40, 36, 8, -6, 'lunge', 8), lunge: 6, wind: 18 }),
    special: MS({ name: 'ÖFKE', kind: 'rage', w: Q(-22, 140, 160, 130, 160, 175, 'wide', 0), a: Q(-26, 150, 170, 140, 170, 180, 'wide', 0), f: Q(-10, 100, 130, 90, 120, 150, 'wide', 2), wind: 20, act: 12, rec: 16, cost: 10, cool: 900 }) },
  // Samuray: chudan-no-kamae (kılıç ucu rakibin gözüne); kesa-giri, gyaku, tsuki, jodan; iai atılışı
  samurai: { stats: { armor: 0.15, speed: 1.1, regen: 0.46, dmg: 1.05 }, idle: Q(4, 0, 0, 40, 80, 120, 'std', 3), block: Q(2, 0, 0, 70, 140, 160, 'wide', 4),
    light: [
      MA({ name: 'Kesa-giri', w: Q(-6, 0, 0, 150, 170, 200, 'wide', 3), a: Q(24, 0, 0, 72, 46, 40, 'lunge', 4), f: Q(28, 0, 0, 42, 16, 12, 'lunge', 5), dmg: 8, wind: 8 }),
      MA({ name: 'Gyaku', w: Q(22, 0, 0, 40, 14, -8, 'lunge', 5), a: Q(8, 0, 0, 120, 150, 152, 'lunge', 3), f: Q(2, 0, 0, 140, 170, 175, 'wide', 3), dmg: 8, wind: 6 }),
      MA({ name: 'Tsuki', w: Q(-6, 0, 0, 28, 70, 95, 'wide', 3), a: Q(28, 0, 0, 86, 92, 92, 'lunge', 3), f: Q(24, 0, 0, 82, 90, 92, 'lunge', 3), dmg: 11, wind: 8, lunge: 3.6, sever: 0.12 }),
    ],
    heavy: MH({ name: 'Jodan', w: Q(-12, 0, 0, 176, 186, 200, 'wide', 4), a: Q(32, 0, 0, 75, 50, 30, 'lunge', 5), f: Q(36, 0, 0, 50, 22, 5, 'lunge', 6), dmg: 19, sever: 0.4 }),
    special: MS({ name: 'IAI', kind: 'dash', w: Q(24, 0, 0, 75, 105, 25, 'low', 9), a: Q(30, 0, 0, 92, 96, 96, 'lunge', 7), f: Q(16, 0, 0, 135, 165, 172, 'lunge', 5), dmg: 16, wind: 16, act: 9, rec: 20, sever: 0.45, cool: 420 }) },
  // Ronin: hasso-no-kamae (kılıç dik, sağ omuzda); hızlı kesikler, yükselen darbe, karşı-saldırı duruşu
  ronin: { stats: { armor: 0, speed: 1.2, regen: 0.5, dmg: 1 }, idle: Q(4, 0, 0, 100, 160, 176, 'std', 3), block: Q(2, 0, 0, 70, 140, 160, 'wide', 4),
    light: [
      MA({ name: 'Çapraz', w: Q(-2, 0, 0, 132, 172, 196, 'wide', 3), a: Q(24, 0, 0, 70, 44, 40, 'lunge', 4), f: Q(28, 0, 0, 42, 16, 12, 'lunge', 5), dmg: 7, wind: 5, rec: 10 }),
      MA({ name: 'Yatay', w: Q(-8, 0, 0, -40, -70, -90, 'wide', 3), a: Q(20, 0, 0, 90, 92, 93, 'lunge', 3), f: Q(22, 0, 0, 120, 140, 150, 'lunge', 3), dmg: 7, wind: 5, rec: 10 }),
      MA({ name: 'Yükselen', w: Q(22, 0, 0, 30, 10, -20, 'lunge', 6), a: Q(6, 0, 0, 130, 160, 165, 'lunge', 3), f: Q(0, 0, 0, 150, 176, 182, 'wide', 3), dmg: 9, wind: 6, sever: 0.12 }),
    ],
    heavy: MH({ name: 'Kiri-age', w: Q(30, 0, 0, 20, 0, -30, 'low', 8), a: Q(-4, 0, 0, 150, 180, 190, 'lunge', 2), f: Q(-8, 0, 0, 165, 190, 200, 'wide', 2), dmg: 17, wind: 16 }),
    special: MS({ name: 'KARŞI DURUŞ', kind: 'counter', w: Q(12, 0, 0, 60, 100, 25, 'low', 7), a: Q(12, 0, 0, 60, 100, 25, 'low', 7), f: Q(26, 0, 0, 95, 100, 100, 'lunge', 3), dmg: 18, wind: 4, act: 40, rec: 14, sever: 0.55, cool: 360 }) },
  // Cermen şövalyesi: vom Tag (kılıç omuzda), ağır zırh; oberhau, unterhau, saplama; zornhau; mordhau
  teuton: { stats: { armor: 0.3, speed: 0.85, regen: 0.36, dmg: 1.05 }, idle: Q(4, 70, 95, 120, 175, 200, 'std', 2), block: Q(0, 82, 100, 60, 130, 150, 'wide', 4),
    light: [
      MA({ name: 'Oberhau', w: Q(-8, 70, 95, 150, 186, 212, 'wide', 3), a: Q(24, 60, 90, 70, 44, 34, 'lunge', 4), f: Q(28, 50, 80, 44, 18, 8, 'lunge', 5), dmg: 8, wind: 10 }),
      MA({ name: 'Unterhau', w: Q(20, 60, 90, 30, 10, -16, 'lunge', 4), a: Q(6, 60, 90, 120, 150, 156, 'lunge', 3), f: Q(0, 60, 90, 140, 170, 180, 'wide', 3), dmg: 8, wind: 8 }),
      MA({ name: 'Saplama', w: Q(-4, 70, 95, 112, 64, 95, 'wide', 3), a: Q(26, 60, 90, 88, 92, 92, 'lunge', 3), f: Q(22, 60, 90, 84, 90, 92, 'lunge', 3), dmg: 11, wind: 9, lunge: 3.4, sever: 0.12 }),
    ],
    heavy: MH({ name: 'Zornhau', w: Q(-16, 60, 90, 165, 196, 226, 'wide', 4), a: Q(34, 50, 80, 60, 34, 20, 'lunge', 5), f: Q(38, 45, 75, 40, 12, 4, 'lunge', 7), gdmg: 3.2, wind: 24, dmg: 20 }),
    special: MS({ name: 'MORDHAU', kind: 'mordhau', reverse: true, w: Q(-14, 60, 90, 165, 190, 30, 'wide', 3), a: Q(30, 50, 80, 70, 50, 225, 'lunge', 4), f: Q(34, 50, 80, 50, 30, 210, 'lunge', 5), dmg: 10, wind: 16, kb: 4, stun: 34, cool: 360 }) },
  // Polonyalı şövalye: pflug (kılıç kalçada, uç yukarı); saplamalar; yarım-kılıç zırh delen saplama
  polish: { stats: { armor: 0.25, speed: 0.9, regen: 0.38, dmg: 1 }, idle: Q(8, 70, 95, 0, 60, 110, 'std', 3), block: Q(0, 82, 100, 60, 130, 150, 'wide', 4),
    light: [
      MA({ name: 'Saplama', w: Q(-2, 70, 95, -30, 50, 95, 'wide', 3), a: Q(26, 60, 90, 86, 92, 92, 'lunge', 3), f: Q(22, 60, 90, 82, 90, 92, 'lunge', 3), dmg: 8, wind: 8, lunge: 3 }),
      MA({ name: 'Çapraz', w: Q(-8, 70, 95, 150, 186, 212, 'wide', 3), a: Q(24, 60, 90, 70, 44, 34, 'lunge', 4), f: Q(28, 50, 80, 44, 18, 8, 'lunge', 5), dmg: 8, wind: 9 }),
      MA({ name: 'Yükselen', w: Q(20, 60, 90, 30, 10, -16, 'lunge', 4), a: Q(6, 60, 90, 120, 150, 156, 'lunge', 3), f: Q(0, 60, 90, 140, 170, 180, 'wide', 3), dmg: 10, wind: 8, sever: 0.12 }),
    ],
    heavy: MH({ name: 'Tepeden', w: Q(-16, 60, 90, 165, 196, 226, 'wide', 4), a: Q(34, 50, 80, 60, 34, 20, 'lunge', 5), f: Q(38, 45, 75, 40, 12, 4, 'lunge', 7), wind: 22 }),
    special: MS({ name: 'YARIM KILIÇ', kind: 'pierce', w: Q(-6, 70, 95, -30, 50, 95, 'wide', 3), a: Q(32, 60, 90, 85, 90, 91, 'lunge', 3), f: Q(28, 60, 90, 84, 90, 92, 'lunge', 3), dmg: 13, wind: 13, lunge: 5, cool: 300 }) },
};

const buttons = { light: 'J', heavy: 'K', special: 'I', dodge: 'BOŞLUK' };
function makeCombos(kind, M, weapon) {
  const [first, second, last] = M.light, heavy = M.heavy, isShaft = !!WEAPONS[weapon || FIGHTERS[kind]?.weapon]?.shaft;
  const names = { murmillo: 'Scutum darbesi', thraex: 'Sica kancası', viking: 'Buz kıran',
    berserker: 'Kurt öfkesi', samurai: 'Hilal', ronin: 'Sessiz adım', teuton: 'Zırh yaran', polish: 'Yarım kılıç' };
  const sam = kind === 'samurai' || kind === 'ronin';
  const combo = (input, name, a, props = {}, unlock = null) => ({
    input, name, move: { ...a, ...props, name }, unlock,
    get window() { return [TUNE.linkStartMs, TUNE.linkEndMs]; }
  });
  const list = [
    combo('JJ', second.name, second, { dmg: sam ? 15 : second.dmg }),
    combo('JK', names[kind] || heavy.name, heavy, { wind: sam ? 8 : 11, dmg: sam ? 23 : 17, cost: 21, knock: true }),
    combo('KJ', 'Açığa sapla', first, { kind: 'pierce', wind: 7, lunge: 6, dmg: 13 }),
    combo('>J', 'İleri baskı', kind === 'murmillo' ? M.special : first, { k:'light', wind:8, lunge:5, cost:15, kb:1, dmg:7 }),
    combo('>K', 'Yarma', heavy, { gdmg:4, lunge:5, knock:true, cost:30 }),
    combo('<J', 'Geri kes', second, { wind:5, lunge:0.5, kb:4, dmg:9 }),
    combo('<K', 'Ters darbe', last, { k:'heavy', kind:'mordhau', wind:16, cost:24, dmg:14 }),
    combo('B-J', 'Blok misillemesi', second, { wind:4, dmg:12 }),
    combo('D-K', 'Kaç ve atıl', heavy, { wind:8, lunge:8, act:9, dmg:19 }),
    combo('P-K', 'Sav ve sapla', first, { kind:'pierce', wind:4, dmg:sam ? 30 : 23, cost:17 }),
    combo('Y-J', 'Yerde darbe', heavy, { kind:'ground', wind:5, cost:11, dmg:12, kb:1 }),
  ];
  if (!sam) list.push(combo('JJJ', last.name, last));
  // yönlü saldırılar: eğilerek (v), zıplayarak (^)
  const low = m => ({ ...m, w: m.w && { ...m.w, hy: m.w.hy + 12, lean: m.w.lean + 12, wu: m.w.wu - 20, wf: m.w.wf - 30, sw: m.w.sw - 25, bt: -38, bs: -100, ft: 62, fs: -6 },
    a: m.a && { ...m.a, hy: m.a.hy + 13, lean: m.a.lean + 14, wu: 70, wf: 60, sw: 70, bt: -38, bs: -100, ft: 70, fs: 0 }, f: m.f && { ...m.f, hy: m.f.hy + 12, bt: -38, bs: -100, ft: 62, fs: -6 } });
  const rise = m => ({ ...m, w: m.w && { ...m.w, hy: m.w.hy + 12, lean: m.w.lean + 10, wu: -30, wf: -10, sw: 10, bt: -38, bs: -100, ft: 62, fs: -6 }, a: m.a && { ...m.a, hy: 0, lean: -6, wu: 160, wf: 175, sw: 175 }, f: m.f && { ...m.f, wu: 150, wf: 168, sw: 170 } });
  const air = m => ({ ...m, w: m.w && { ...m.w, wu: 175, wf: 200, sw: 225, lean: -10 }, a: m.a && { ...m.a, wu: 70, wf: 40, sw: 25, lean: 20 }, f: m.f && { ...m.f, wu: 50, wf: 20, sw: 5, lean: 22 } });
  list.push(
    combo('vJ', 'Alçak kesik', low(first), { h: 'low', kind: 'low', wind: 6, lunge: 2, dmg: 8, sever: 0.2 }),
    combo('vK', 'Yükselen darbe', rise(heavy), { h: 'high', wind: 12, lunge: 2, dmg: 16, knock: true }),
    combo('^J', 'Havadan kesik', air(first), { h: 'air', wind: 3, act: 7, lunge: 1, dmg: 10, gdmg: 2.6 }),
    combo('^K', 'Tepeden çakış', air(heavy), { h: 'air', wind: 6, act: 9, lunge: 1.5, dmg: 18, gdmg: 4, stun: 30 }),
    combo('vJJ', 'Alçak ve yüksek', second, { h: 'high', wind: 6, dmg: 10 }),
    combo('JJK', 'Bitirici', heavy, { wind: 9, dmg: 20, knock: true, cost: 20 }),
    combo('JKJ', 'Geri dönüş', first, { wind: 5, dmg: 10, lunge: 3 }),
    combo('KK', isShaft ? 'Dönen mızrak' : 'Çifte ağır', heavy, isShaft ? { spin: true, wind: 10, act: 12, dmg: 16, kb: 6, knock: true } : { wind: 13, dmg: 18, cost: 22 }),
    combo('KJJ', 'Ağırdan seriye', second, { wind: 5, dmg: 9 }),
    combo('JJJK', 'Son söz', heavy, { wind: 8, dmg: 24, knock: true, cost: 18 }),
    combo('yJ', 'Dip darbesi', first, { reverse: true, kind: 'shove', wind: 4, act: 6, lunge: 0, dmg: 6, kb: 7, stun: 22, h: 'mid' }),
    combo('yK', 'Dönen mızrak', heavy, { spin: true, wind: 10, act: 12, lunge: 0, dmg: 15, kb: 7, knock: true, h: 'mid' }),
  );
  // yeni animasyonlu kombolar: tepeden, yatay süpürme, saplama, dönüş
  const over = m => ({ ...m, w: m.w && { ...m.w, wu: 190, wf: 212, sw: 222, lean: -12 }, a: m.a && { ...m.a, wu: 62, wf: 22, sw: -8, lean: 26, hy: (m.a.hy || 0) + 6 }, f: m.f && { ...m.f, wu: 40, wf: 10, sw: -20, lean: 24, hy: (m.f.hy || 0) + 6 } });
  const sweep = m => ({ ...m, w: m.w && { ...m.w, wu: -40, wf: -60, sw: -80, lean: -6 }, a: m.a && { ...m.a, wu: 95, wf: 102, sw: 104, lean: 18 }, f: m.f && { ...m.f, wu: 120, wf: 140, sw: 150, lean: 10 } });
  const thrust = m => ({ ...m, w: m.w && { ...m.w, wu: -20, wf: 60, sw: 90, lean: -12 }, a: m.a && { ...m.a, wu: 92, wf: 90, sw: 90, lean: 26 }, f: m.f && { ...m.f, wu: 88, wf: 88, sw: 88, lean: 22 } });
  list.push(
    combo('JKK', 'Ezici final', over(heavy), { wind: 10, dmg: 22, knock: true, cost: 22, gdmg: 3 }),
    combo('KJK', 'Yarım ay', sweep(heavy), { h: 'low', wind: 9, dmg: 17, sever: .3, cost: 20 }),
    combo('>JJ', 'Hücum serisi', thrust(first), { kind: 'pierce', wind: 4, lunge: 5, dmg: 11 }),
    combo('<JK', 'Geri sıçrama', over(heavy), { wind: 8, lunge: -1, dmg: 15, kb: 5 }),
    combo('vJK', 'Diz biçen', low(sweep(heavy)), { h: 'low', kind: 'low', wind: 9, dmg: 16, sever: .38, cost: 20 }),
    combo('^JJ', 'Hava serisi', air(second), { h: 'air', wind: 3, act: 7, dmg: 11 }),
    combo('D-J', 'Kaçış kesiği', sweep(first), { wind: 3, lunge: 6, dmg: 12 }),
    combo('P-J', 'Sav ve kes', sweep(second), { wind: 3, dmg: 18, sever: .3 }),
    combo('B-K', 'Kalkan kır', over(heavy), { wind: 7, gdmg: 6, dmg: 12, knock: true }),
  );
  if (kind !== 'berserker') list.push(combo('JJJJ', 'Kasırga', second, { spin: true, wind: 6, act: 12, dmg: 12, kb: 5, cost: 18 }));
  if (kind === 'berserker') list.push(combo('JJJJ','Kurt pençesi',second,{cost:18,rec:24}),combo('JJJJK','Son nefes',heavy,{wind:12,dmg:30,rec:42,knock:true}));
  if (kind === 'murmillo') list.push(combo('>JK','Kalkan ve gladius',first,{kind:'pierce',dmg:18}));
  for (const [id,d] of Object.entries(LEVELS)) {
    const [input,name,kind,dmg,traits] = d.unlock;
    list.push(combo(input,name,kind === 'mordhau' ? heavy : last,
      {kind,dmg,wind:9,cost:17,gdmg:3,lunge:5,...traits},id));
  }
  return list;
}
function available(c, F) { return !c.unlock || F !== player || game.mode === 'practice' || game.unlocked.includes(c.unlock); }
function nextCombo(F, key) {
  const seq = F.sequence + buttons[key];
  return F.moves.combos.find(c => c.input === seq && available(c,F));
}
function opener(F, opp, b) {
  const k = buttons[b.k], dir = b.dir > 0 ? '>' : b.dir < 0 ? '<' : '';
  // mızrak dipte: sap ile vur ya da dönerek savur
  if (WEAPONS[F.weapon].shaft && Math.abs(opp.x - F.x) < 34 && !b.st && (b.k === 'light' || b.k === 'heavy')) {
    const c = F.moves.combos.find(c => c.input === (b.k === 'light' ? 'yJ' : 'yK'));
    if (c) return { move: c.move, input: c.input };
  }
  const options = [b.st, opp.state === 'down' && 'Y-', F.parried && 'P-', F.riposte && 'B-', F.evaded && 'D-', dir];
  for (const prefix of options) {
    if (!prefix) continue;
    const c = F.moves.combos.find(c => c.input === prefix + k && available(c,F));
    if (c) return { move:c.move, input:c.input };
  }
  return { move: b.k === 'light' ? F.moves.light[0] : F.moves[b.k], input:k };
}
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

// Temas saati donma sırasında da işler. Tampon bir tuşu daha geç basılmış gibi gösteremez.
function timing(age, window = [TUNE.linkStartMs, TUNE.linkEndMs]) {
  return age < msF(window[0]) ? 'ERKEN' : age > msF(window[1]) ? 'GEÇ' : 'KUSURSUZ';
}
function spend(F, cost) {
  F.st = Math.max(0, F.st - cost);
  if (!F.st) F.tired = true;
}
function repeatFactor(F, id) {
  F.repeat = F.lastMove === id ? F.repeat + 1 : 1;
  F.lastMove = id;
  return F.repeat >= 3 ? TUNE.repeat3 : F.repeat === 2 ? TUNE.repeat2 : 1;
}
function breakChain(F, result) {
  F.broken = true; F.combo = 0; F.buffer = null; F.verdict = result;
  if (result === 'ERKEN') F.penalty += msF(TUNE.earlyMs);
}
class Fighter {
  configure(s) {
    Object.assign(this, { name: s.name, kind: s.kind, helm: s.helm, body: s.body, legs: s.legs, cape: !!s.cape, capeCross: !!s.capeCross, fur: !!s.fur, weapon: s.weapon, shieldType: s.shield, emblem: s.emblem || null, manica: !!s.manica, tattoo: !!s.tattoo });
    this.pal = PALS[s.pal || s.kind]; this.reach = WEAPONS[s.weapon].reach; this.moves = this.baseMoves = s.moves || MOVES[s.kind]; this.look = s.look || null; this.title = s.title || s.name; this.persona = s.persona || { lean: rnd(-5, 5), guard: rnd(-12, 12), sguard: rnd(-10, 10), grip: rnd(-14, 14), crouch: rnd(-1.5, 2.5), stride: rnd(0.8, 1.25), bob: rnd(0.7, 1.4) }; this.bio = s.bio || null; this.why = s.why || ''; this.variant = s.vid || null; this.stats = this.moves.stats; this.baseShield = s.shield; this.baseWeapon = s.weapon; this._charPal = null; this.app = s.app || null; this.perks = s.perks || new Set(); this.techMs = s.techMs || 0;
  }
  constructor(name, kind, weapon, shieldType) { this.name = name; this.kind = kind; this.weapon = weapon; this.shieldType = shieldType; this.pal = PALS[kind]; }
  reset(x, face) {
    this.warningFx = null;
    Object.assign(this, { x, face, mountY:0, vx: 0, hp: 100, dhp: 100, st: 100, state: 'idle', t: 0, pose: { ...POSES.idle }, rot: 0, rotV: 0,
      flash: 0, wounds: [], atk: null, hitDone: false, trail: [], walkPh: 0, walkAmp: 0, invuln: false, buffer: null, dead: false,
      landed: false, stun: 0, swordBlood: 0, dripT: 0, guardFlash: 0, stepAcc: 0, spose: null, stepT: 0, lastState: '', headless: false, helmetless: false, noWeapon: false, noShield: false, fallDir: -1, finPose: null, finK: 0.2, hitPose: null, sway: 0, swayV: 0, walkTo: null, noFace: false,
      disarmed:0, sequence: '', evaded: 0, history: [], tired: false, repeat: 0, lastMove: null, factor: 1, broken: false, contact: null, penalty: 0,
      miss: false, verdict: '', riposte: 0, parried: 0, perfect: false, attempted: 0, precise: 0, variety: new Set(),
      lost: { w: false, s: false }, cut: {}, jy: 0, vy: 0, crouch: false, weaponHand: 'w', lastBreath: !!this.perks?.has('SON NEFES'), lastDodge: -999, combo: 0, cool: 0, rage: 0, bleed: 0, burn: 0, slow: 0, guardBroken: 0, pickupT: 0, char: 0, gore: [], dent: 0, ghost: 0 });
    if (this.burnFx) { this.burnFx.stop(); this.burnFx = null; }
    this.reach = WEAPONS[this.baseWeapon].reach;
    this.moves = this.baseMoves || MOVES[this.kind]; this.stats = this.moves.stats;
    if (this.baseShield) this.shieldType = this.baseShield; if (this.baseWeapon) this.weapon = this.baseWeapon;
  }
  set(s) {
    if (this.warningFx) { this.warningFx.stop(); this.warningFx=null; }
    if (['down','wake'].includes(this.state) && s !== 'wake') this.rot = 0;
    if (['hit','down','stagger','fin','dying'].includes(s)) {
      this.buffer = null; this.invuln = false; this.broken = true;
    }
    this.state = s; this.t = 0;
  }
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
    if (this.weaponHand === 's') J.wh = J.sha;
    const WG = WEAPONS[this.weapon];
    J.mid = dir(p.sw, WG.mid, J.wh); J.tip = WG.curve ? dir(p.sw + WG.curve, WG.tip, J.mid) : dir(p.sw, WG.tip, J.wh);
    const c = Math.cos(this.rot), s = Math.sin(this.rot), ox = this.x, oy = GROUND + (this.mountY || 0) - (this.jy || 0);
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
      const st = this.persona?.stride || 1; p.bt += s * 22 * a * st; p.ft -= s * 22 * a * st;
      p.bs = p.bt - (8 + Math.max(0, -s) * 22) * a; p.fs = p.ft - (8 + Math.max(0, s) * 22) * a;
      p.hy += Math.abs(Math.cos(this.walkPh)) * -1 * a;
      p.su += s * 4 * a; p.wu -= s * 5 * a;
    }
    const pe = this.persona;
    if (pe && (this.canAct() || this.state === 'jump')) { p.lean += pe.lean; p.wu += pe.guard; p.wf += pe.guard * 0.6; p.sw += pe.grip; p.su += pe.sguard; p.sf += pe.sguard * 0.5; p.hy += pe.crouch; }
    if (this.crouch && this.canAct()) { p.hy += 11; p.lean += 10; p.bt = -38; p.bs = -100; p.ft = 62; p.fs = -6; p.wu -= 8; p.su -= 4; }
    if (this.jy > 0) { p.bt = -20; p.bs = -95; p.ft = 55; p.fs = -40; p.hy += 2; }
    if (this.state === 'active' && this.atk?.spin) { const sp = 360 * Math.min(1, this.t / this.atk.act); p.sw += sp; p.wu = 90 + Math.sin(sp * DEG) * 30; p.wf = p.wu + 10; p.lean += Math.sin(sp * DEG) * 8; }
    if (this.cut?.leg) { p.hy += 9; p.lean += 6; if (this.cut.leg === 'b') { p.bt = -70; p.bs = -110; } else { p.ft = 80; p.fs = -10; } }
    if (this.weaponHand === 's') { p.su = p.wu; p.sf = p.wf; }
    if (this.state !== 'aim' && this.shieldType === 'none' && !WEAPONS[this.weapon].free && !this.noWeapon && this.state !== 'fin' && this.state !== 'dead' && this.state !== 'dying') { p.su = p.wu - 6; p.sf = p.wf + 4; }
    if (this.canAct()) {
      const breath = Math.sin(game.tick * (this.tired ? .18 : .065) + this.face);
      p.hy += breath * (this.tired ? 1.6 : .65);
      p.lean += breath * (this.tired ? 5 : 1.5); p.bt += 3 * breath; p.ft += 2 * breath;
      p.wf += 3 * breath; p.su -= 3 * breath;
    } else if (this.state === 'windup') {
      const pull = Math.sin(Math.PI * Math.min(1, this.t / this.atk.wind));
      p.lean -= 8 * pull; p.ft += 14 * pull; p.fs -= 25 * pull; p.wu -= 10 * pull;
    } else if (this.state === 'active') {
      const drive = Math.sin(Math.PI * this.t / this.atk.act);
      p.bt -= 9 * drive; p.ft += 10 * drive; p.lean += 6 * drive;
    } else if (this.state === 'hit' || this.state === 'stagger') {
      const force = this.state === 'stagger' ? 18 : this.stun > 20 ? 14 : 6;
      p.lean -= force * Math.cos(this.t * .26) * Math.exp(-this.t / 14);
      p.fs += force * Math.sin(this.t * .32);
    }
    return p;
  }

  queue(inp) {
    if (this.disarmed || this.tired || game.state !== 'fight') return;
    const key = ['dodge','special','heavy','light'].find(k => inp[k]);
    if (!key) return;
    const attack = ['windup','active','recover'].includes(this.state);
    const b = { k: key, tick: game.tick, dir: ((+!!inp.right) - (+!!inp.left)) * this.face, st: this.jy > 0 ? '^' : this.crouch ? 'v' : '' };
    if (game.mode === 'practice' && this === player) {
      this.history.push((b.dir > 0 ? '>' : b.dir < 0 ? '<' : '') + buttons[key]);
      if (this.history.length > 9) this.history.shift();
    }
    if (!attack && this.contact != null && game.tick - this.contact < 40 && nextCombo(this,key)) this.verdict = 'GEÇ';
    if (attack && key !== 'dodge') {
      const link = nextCombo(this,key);
      if (this.broken || !link) return;
      const result = this.contact == null ? 'ERKEN' : timing(game.tick - this.contact, [link.window[0], linkEnd(this)]);
      if (result === 'ERKEN' && game.difficulty.id !== 'hard' && !this.buffer?.link) { b.link = link; b.early = true; this.buffer = b; return; }
      if (result !== 'KUSURSUZ' || this.buffer?.link) {
        breakChain(this, this.buffer?.link ? 'ERKEN' : result);
        if (this === player) { popup(this.verdict, this.x, GROUND - 74, '#ff8959'); SFX.play('dropcombo'); }
        return;
      }
      b.link = link; b.beat = LV.id === 'ottoman' && SFX.pulse()<.095;
    }
    this.buffer = b;
  }
  get damageScale() { return this === enemy ? game.difficulty.damage : 1; }
  pay(cost, id) {
    spend(this,cost);
    this.attempted++;
    return repeatFactor(this,id);
  }
  startAtk(atk, combo = 0, input = buttons[atk.k]) {
    const cost = atk.cost * TUNE[atk.k + 'Cost'] / ({light:12, heavy:26, special:30})[atk.k];
    this.buffer = null;
    if (this.tired || this.disarmed || (atk.k === 'special' && this.cool > 0)) return;
    this.onBeat = false; this.sequence = input; this.evaded = this.riposte = this.parried = 0;
    if (atk.alts && atk.k !== 'special' && Math.random() < 0.6) atk = { ...atk, ...pick(atk.alts) };
    this.atk = this === enemy && game.difficulty.delay ? {...atk, wind:atk.wind+game.difficulty.delay} : atk;
    this.combo = combo; this.hitDone = false; this.broken = false;
    this.miss = false; this.penalty = 0; this.contact = null; this.perfect = combo > 0;
    this.factor = this.pay(cost * (this.rage > 0 ? .7 : 1), atk.name);
    this.set('windup');
    if (this === enemy && game.difficulty.id === 'easy') {
      this.warningFx = fxWorld.spawn(FX.alert,{x:this.x,y:GROUND-14,seed:4});
    }
    if (this.tired) SFX.play('exhale', {vol:0.5});
    if (combo) { this.t = 3; this.verdict = 'KUSURSUZ'; }
    if (atk.k === 'special') { this.cool = atk.cool * (this.perks?.has('EFSANE') ? .5 : 1); popup(atk.name, this.x, GROUND - 74, '#ffd34d'); }
  }
  update(inp, opp) {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (LV.def.breath && !this.headless && !this.dead && (game.tick + (this.face > 0 ? 0 : 40)) % 80 === 0) { const J = this.joints(); parts.push({ t: 'v', x: J.head.x + this.face * 6, y: J.head.y + 2, vx: this.face * 0.25, vy: -0.08, life: 50, max: 50 }); }
    if (this.guardFlash > 0) this.guardFlash--;
    if (!this.dead && this.state !== 'dodge' && !this.noFace && !(this.state === 'active' && this.atk && this.atk.kind === 'dash')) this.face = opp.x > this.x ? 1 : -1;
    const M = this.moves, st = this.stats, armed = this.weaponHand !== 'none';
    // durumlar: bekleme süreleri, öfke, yavaşlama, kanama, yanma
    for (const k of ['cool', 'rage', 'slow', 'guardBroken', 'riposte', 'parried', 'evaded']) if (this[k] > 0) this[k]--;
    if (!this.dead && game.state === 'fight') {
      if (this.bleed > 0) { this.bleed -= this.perks?.has('DEMİR DERİ') ? 2 : 1; this.hp -= 0.02; if (this.bleed % 9 === 0) { const J = this.joints(); drop(J.hip.x + rnd(-3, 3), J.hip.y - rnd(2, 12), rnd(-0.3, 0.3), 0.3, 1); } }
      if (this.burn > 0) { this.burn--; this.hp -= 0.085; this.char = Math.min(1, this.char + 0.004); if (this.burn % 10 === 0) parts.push({ t: 'k', x: this.x + rnd(-6, 6), y: GROUND - rnd(20, 50), vx: rnd(-0.2, 0.2), vy: -rnd(0.4, 0.8), life: 70 }); }
      if (this.hp <= 0) { this.hp = 0; const J = this.joints(); game.ko(opp, this, J.neck); return; }
    }
    this.syncBurnFx();
    if (this.disarmed && --this.disarmed === 0) { this.noWeapon = this.weaponHand === 'none'; SFX.play('draw'); }
    if (this.buffer && !this.buffer.early && game.tick - this.buffer.tick > msF(TUNE.bufferMs)) this.buffer = null;
    if (this.buffer?.early && (this.state === 'idle' || (this.state === 'recover' && this.contact == null))) this.buffer = null;
    this.queue(inp);
    if (this.buffer?.link && ['active','recover'].includes(this.state) && (!this.buffer.early || (this.contact != null && game.tick - this.contact >= msF(TUNE.linkStartMs)))) {
      const {link,beat}=this.buffer;
      this.startAtk(link.move, this.combo + 1, link.input);
      this.onBeat = beat;
    }
    const tryDodge = () => {
      if (this.buffer?.k !== 'dodge' || this.st < 16 || this.tired || this.penalty) return false;
      spend(this, this.perks?.has('RÜZGÂR') ? 10 : 16); this.lastDodge = game.tick; this.set('dodge'); this.vx = -this.face * 3.4; this.buffer = null;
      SFX.swish(false); dust(this.x, 6); return true;
    };

    let target = M.idle, k = 0.3, moving = 0;
    // zıplama fiziği: W ile kalkar, yerçekimiyle iner
    if (this.jy > 0 || this.vy < 0) {
      this.vy += 0.32; this.jy = Math.max(0, this.jy - this.vy);
      if (this.jy <= 0) { this.vy = 0; this.jy = 0; dust(this.x, 6); SFX.step(); SFX.play('foot', { vol: 0.5 });
        if (this.state === 'jump') this.set('idle'); else if (['windup', 'active'].includes(this.state) && this.atk?.h === 'air') { this.landLag = 8; } }
    }
    const canMove = this.canAct() && game.state === 'fight';
    this.crouch = !!(canMove && inp.down && !this.cut?.leg) || (this.crouch && ['windup', 'active', 'recover'].includes(this.state) && this.atk?.h === 'low');
    if (canMove && inp.up && !this.cut?.leg && !this.tired && this.st > 8 && this.jy === 0) {
      spend(this, 8); this.set('jump'); this.vy = -4.6; this.jy = 0.5; this.crouch = false;
      this.vx += ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 1.6; SFX.swish(false); dust(this.x, 5);
    }
    switch (this.state) {
      case 'idle': case 'walk': case 'block': {
        const b = this.buffer;
        if (b && game.state === 'fight') {
          if (tryDodge()) break;
          if (armed && !this.disarmed && b.k !== 'dodge' && !b.link) {
            const c = opener(this,opp,{ ...b, st: this.crouch ? 'v' : b.st });
            this.startAtk(c.move, 0, c.input);
          }
        }
        if (this.canAct()) {
          if (inp.block && !this.tired && this.st > 0 && game.state === 'fight' && this.guardBroken <= 0) { if (this.state !== 'block') this.set('block'); this.vx *= 0.6; target = M.block; k = 0.45; }
          else {
            let mv = game.state === 'fight' ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0;
            // tek kolla kalınca: silahı yerden almaya yürü
            if (!armed && game.state === 'fight') { const w = props.find(p => p.kind === 'arm' && p.owner === this && p.weapon && p.rest); if (w) { const d = w.x - this.x; mv = Math.abs(d) > 3 ? Math.sign(d) : 0; if (!mv) { this.set('pickup'); break; } } else if (++this.pickupT > 90) { this.weaponHand = 's'; this.noWeapon = false; } }
            if (mv) {
              const back = mv * this.face < 0, sp = st.speed * (this.tired ? 0.42 : 1) * (this.slow > 0 ? 0.55 : 1) * (this.rage > 0 ? 1.25 : 1) * (this.crouch ? 0.45 : 1) * (this.cut?.leg ? 0.4 : 1);
              this.vx += mv * 0.32; const mx = (back ? 0.85 : 1.15) * sp; this.vx = clamp(this.vx, -mx, mx);
              this.state = 'walk'; moving = 1; this.walkPh += 0.2 * mv * this.face * sp;
              this.stepAcc += Math.abs(this.vx); if (this.stepAcc > 14) { this.stepAcc = 0; SFX.step(); if (LV.def.footprints) { const J = this.joints(); for (const ft of [J.bf, J.ff]) stamp(ft.x, GROUND + 1 + rnd(-1, 1), LV.def.footprints, 3); } }
            } else if (this.state !== 'idle') this.state = 'idle';
          }
        }
        break;
      }
      case 'windup': {
        if (this.warningFx) this.warningFx.options.x = this.x;
        const a = this.atk; target = a.w; k = a.k === 'heavy' ? 0.16 : 0.28;
        if (tryDodge()) break;                                     // opengame: kaçış saldırıyı iptal eder
        if (this.t >= a.wind * (this.rage > 0 ? 0.7 : 1)) {
          this.set('active');
          const J = this.joints(); this.trail = [{x:J.tip.x,y:J.tip.y,m:J.mid}];
          SFX.play('foot',{vol:0.2}); dust(this.x - this.face * 8, 3);
          const dist = Math.abs(opp.x - this.x);
          // opengame: atılma rakibe kadar kırpılır (min(step, dist - standOffset))
          const shaft = WEAPONS[this.weapon].shaft && !['bash','ground'].includes(a.kind);
          const lunge = a.kind === 'dash' ? 0 : shaft ? Math.min(a.lunge, Math.max(0,(dist-39)/6))
            : Math.min(a.lunge, Math.max(.3,(dist-18)/6));
          if (shaft && this.vx*this.face>0) this.vx = 0;
          this.vx += this.face * lunge;
          if (a.kind === 'rage') { this.rage = 420; SFX.play('crowdRoar', { vol: 0.5, rate: 0.6 }); SFX.play('g_burn', { vol: 0.4, rate: 0.6 }); game.feedback(0.5, 0, 0); for (let i = 0; i < 14; i++) parts.push({ t: 'k', x: this.x + rnd(-8, 8), y: GROUND - rnd(10, 50), vx: rnd(-0.4, 0.4), vy: -rnd(0.5, 1), life: 40 }); }
          else if (a.kind !== 'counter') { SFX.swish(a.k === 'heavy'); if (a.k === 'heavy') dust(this.x - this.face * 4, 4); }
          if (a.kind === 'dash') { this.invuln = true; SFX.play('draw', { vol: 0.8 }); }
        }
        break;
      }
      case 'active': {
        const a = this.atk; target = a.a; k = 0.6;
        if (a.kind === 'dash') { this.vx = this.face * 7; this.ghost = 10; }
        if (!this.hitDone && a.kind !== 'rage' && a.kind !== 'counter') this.checkHit(opp);
        if (this.state !== 'active') break;
        if (this.t >= a.act) {
          if (!this.hitDone && a.kind !== 'rage') {
            this.miss = true; this.broken = true; this.penalty += msF(TUNE.missMs); spend(this, TUNE.missCost);
            if (this.tired) SFX.play('exhale',{vol:0.55});
          }
          this.set('recover'); this.invuln = false; if (a.kind === 'dash') this.vx = this.face * 1; }
        break;
      }
      case 'recover': {
        const a = this.atk; target = this.t < 8 ? a.f : M.idle; k = this.t < 8 ? 0.3 : 0.12;
        if (tryDodge()) break;
        const remain = this.contact == null || this.broken ? 0 : msF(linkEnd(this)) - (game.tick - this.contact);
        if (remain < 1 && this.t >= a.rec * (this.rage > 0 ? 0.7 : 1) + this.penalty) this.set('idle');
        break;
      }
      case 'jump': {
        target = M.idle; k = 0.35;
        const mv = (inp.right ? 1 : 0) - (inp.left ? 1 : 0); this.vx = clamp(this.vx + mv * 0.12, -2.6, 2.6);
        const b = this.buffer;
        if (b && (b.k === 'light' || b.k === 'heavy') && game.state === 'fight') { const c = opener(this, opp, { ...b, st: '^' }); this.startAtk(c.move, 0, c.input); }
        break;
      }
      case 'aim': target=Q(4,84,95,12,164,90,'wide');k=.42;break;
      case 'pickup': target = Q(40, 60, 40, 60, 20, 20, 'low', 12); k = 0.3; if (this.t === 16) { const w = props.find(p => p.kind === 'arm' && p.owner === this && p.weapon); if (w) w.weapon = false; this.weaponHand = 's'; this.noWeapon = false; SFX.play('draw', { vol: 0.7 }); } if (this.t >= 26) this.set('idle'); break;
      case 'fin': target = this.finPose || M.idle; k = this.finK; break;
      case 'dying': target = FP.kneel; k = 0.16; if (this.t >= 24) this.set('dead'); break;
      case 'hit': target = this.hitPose || POSES.hit; k = 0.45; if (this.t >= this.stun) this.set('idle'); break;
      case 'down': {
        target = POSES.hit;
        this.rot = -this.face * 1.49 * Math.min(1, (this.t/12)**2);
        if (this.t === 12) {
          SFX.thud(); game.feedback(0.36);
          fxWorld.spawn(FX.landing, { x:this.x-this.face*16, y:GROUND, palette:PAL.sand, seed:21 });
        }
        if (this.t >= 46) { this.set('wake'); this.invuln = true; }
        break;
      }
      case 'wake':
        target = this.t < 9 ? FP.kneel : M.idle;
        this.rot = -this.face * 1.49 * Math.max(0, 1-this.t/10);
        if (this.t >= 15) { this.invuln = false; this.set('idle'); }
        break;
      case 'stagger': target = POSES.stagger; k = 0.2; if (this.t >= 46) this.set('idle'); break;
      case 'dodge': target = POSES.dodge; k = 0.4; this.invuln = this.t > 1 && this.t < 12; if (this.t >= 17) { this.evaded = 19; this.invuln = false; this.set('idle'); } break;
      case 'win': target = POSES.win; k = 0.08; break;
      case 'lock': target = Q(16 + Math.sin(game.tick * .5) * 2, 64, 88, 96 + Math.sin(game.tick * .7) * 3, 112, 64, 'wide', 7); k = 0.3; this.vx *= 0.5; break;
      case 'taunt': { const ph = Math.floor(this.t / 14) % 2; target = this.tauntPose === 1 ? (ph ? POSES.win : Q(-6, 40, 70, 150, 175, 200, 'std', 0)) : Q(-8 + ph * 6, 30, 60, ph ? 120 : 160, ph ? 140 : 170, ph ? 140 : 190, 'wide', 2); k = 0.18; if (this.t >= 56) this.set('idle'); break; }
      case 'throw': target = this.t < 10 ? Q(-12, 40, 70, 170, 200, 210, 'wide', 3) : Q(22, 70, 90, 70, 60, 50, 'lunge', 5); k = 0.35; if (this.t === 10) throwWeapon(this); if (this.t >= 22) this.set('idle'); break;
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
    this.swayV += (-this.vx * this.face * 1.8 - this.sway) * 0.12 + (this.state === 'active' ? -0.6 : 0); this.swayV *= 0.8;
    this.sway = clamp(this.sway + this.swayV, -4, 4);
    if (this.ghost > 0) this.ghost--;

    if (this.state === 'active' || (this.state === 'recover' && this.t < 4)) { const J = this.joints(); this.trail.push({ x: J.tip.x, y: J.tip.y, m: J.mid }); if (this.trail.length > 6) this.trail.shift(); }
    else if (this.trail.length) { this.trail.shift(); if (this.state !== 'recover') this.trail.length = 0; }

    if (!['windup', 'active', 'recover', 'dodge', 'dead', 'stagger'].includes(this.state)) this.st = Math.min(100, this.st + (this.state === 'block' ? 0.12 : st.regen) * (this === player ? game.difficulty.regen : 1) * (this.lost.w || this.lost.s ? 0.8 : 1) * (game.wxDef?.cold ? 0.85 : 1));
    if (this.st <= 0) this.tired = true;
    if (this.st >= 24) this.tired = false;
    if (this.tired && this.canAct()) target = Q(34, 5, 28, 10, 36, 25, 'wide', 6);
    if (this.st < 0) this.st = 0;

    this.x += this.vx; this.vx *= this.onIce() ? 0.95 : game.wxDef?.slip ? 0.88 : 0.82;
    if (!this.dead && game.state !== 'finish') this.envCollide(opp);
    for (const key in target) this.pose[key] += (target[key] - this.pose[key]) * k;
    const stepN = Math.max(1, Math.round(60 / TUNE.animFps / (this.state === 'active' || this.state === 'fin' ? 2 : 1)));
    if (!this.spose || this.state !== this.lastState || ++this.stepT >= stepN) { this.spose = { ...this.pose }; this.swalk = this.walkPh; this.stepT = 0; }
    this.lastState = this.state;
    this.dhp += (this.hp - this.dhp) * (this.dhp > this.hp + 0.5 ? 0.04 : 1);
    if (this.wounds.length && this.hp < 55 && !this.dead && ++this.dripT > (this.hp < 25 ? 18 : 34)) {
      this.dripT = 0; const J = this.joints(), w = pick(this.wounds);
      blood(J.hip.x + (J.neck.x - J.hip.x) * w.t, J.hip.y + (J.neck.y - J.hip.y) * w.t, 1, 0, 0.3, 0.1);
    }
  }

  onIce() { return (LV.def.ice || []).some(([x, w]) => Math.abs(this.x - x) < w); }
  // savaş alanı: duvara çarpma, ateş, devrilen mangal, kırılan fener
  envCollide(opp) {
    const knocked = ['hit', 'stagger', 'dying'].includes(this.state);
    for (const hz of game.hazards) {
      const d = this.x - hz.x, ad = Math.abs(d);
      if (hz.type === 'fire' && ad < hz.w && game.state === 'fight') this.ignite();
      if ((hz.type === 'brazier' || hz.type === 'lantern') && hz.up && ad < 11) {
        if (knocked && Math.abs(this.vx) > 1.3) hazardBreak(hz, this, Math.sign(this.vx) || -Math.sign(d));
        else this.x = hz.x + Math.sign(d || 1) * 11;      // engel: içinden geçilmez
      }
    }
    const lo = 16, hi = WW - 16;
    if (this.x < lo || this.x > hi) {
      const side = this.x < lo ? -1 : 1;
      if (knocked && Math.abs(this.vx) > 2 && game.state === 'fight') wallSplat(this, side, opp);
      this.x = clamp(this.x, lo, hi);
    }
  }
  ignite() {
    if (this.burn <= 0) { SFX.play('g_burn', { vol: 0.9 }); popup('YANIYOR!', this.x, GROUND - 70, '#ff9a2e'); this.vx += (this.x < WW / 2 ? 1 : -1) * 2.5; this.set('hit'); this.stun = 20; this.hitPose = POSES.hitHigh; game.excite = Math.min(1, game.excite + 0.3); SFX.crowd(0.5); }
    this.burn = Math.max(this.burn, 160);
  }
  syncBurnFx() {
    if (this.burn > 0 && !this.burnFx) this.burnFx = fxWorld.spawn(FX.burning, { x: this.x, y: GROUND - 6, seed: 7 });
    if (this.burnFx) { this.burnFx.options.x = this.x; this.burnFx.options.y = GROUND - 6 - (this.dead ? 20 : 0); if (this.burn <= 0) { this.burnFx.stop(); this.burnFx = null; } }
    SFX.setBurn(this.burn > 0 ? 1 : 0, this === player ? 0 : 1);
  }

  // kol koparma: kol (ve tuttuğu silah/kalkan) savrulur, omuzdan kan fışkırır, savaş tek kolla sürer
  severArm(which, dir, by) {
    rumble(this, 1, 1, 450); if (by) rumble(by, .5, .8, 260);
    if (by === player && game.deeds) game.deeds.severs++;
    if (this.lost[which] || LV?.def.noSever || (this === player && game.difficulty.id === 'easy')) return;
    const J = this.joints(), sh = J.sh, el = which === 'w' ? J.we : J.se, hand = which === 'w' ? J.wh : J.sha;
    const holdsWeapon = (which === 'w' && this.weaponHand === 'w') || (which === 's' && this.weaponHand === 's');
    const holdsShield = which === 's' && !this.noShield && this.shieldType !== 'none';
    this.lost[which] = true;
    props.push({ kind: 'arm', owner: this, which, x: el.x, y: el.y, vx: dir * rnd(1.6, 2.8), vy: -rnd(2.4, 3.6), a: Math.atan2(el.y - sh.y, el.x - sh.x), va: dir * rnd(0.14, 0.28),
      bend: Math.atan2(hand.y - el.y, hand.x - el.x) - Math.atan2(el.y - sh.y, el.x - sh.x), floor: GROUND + rnd(0, 8), face: this.face, weapon: holdsWeapon, shield: holdsShield, trail: 40 });
    fountain(this, 'sh', dir * 0.5, -0.6, 110, 2.6); this.bleed += 500;
    bloodSpray(sh.x, sh.y, dir, -0.3, true); slashMark(sh.x, sh.y + 3, dir, 0.4, true);
    SFX.play('g_dismember', { vol: 1, jitter: 0.05 }); SFX.flesh(true); SFX.crowd(1);
    game.feedback(1, msF(140), dir, [by, this]); game.flash = 0.4; game.slow(0.3, 40); game.excite = 1;
    popup(which === 'w' ? 'KILIC KOLU KOPTU!' : 'KALKAN KOLU KOPTU!', this.x, GROUND - 80, '#ff3a2a');
    if (holdsShield) { this.noShield = true; }
    this.shieldType = 'none';
    if (holdsWeapon) {
      // silah koparılan elde kaldı: kalkanı bırakır, diğer eliyle silahını yerden alır
      this.weaponHand = 'none'; this.noWeapon = true; this.pickupT = 0;
      if (!this.noShield && !this.lost.s) { const q = J.sha; props.push({ kind: 'shield', owner: this, x: q.x, y: q.y, vx: -this.face * rnd(0.3, 1.2), vy: -rnd(1, 2), a: 0.2, va: rnd(-0.15, 0.15), floor: GROUND + rnd(-2, 4), face: this.face, type: this.baseShield }); this.noShield = true; }
    }
    if (this.lost.w && this.lost.s) { this.hp = 0; game.ko(by, this, sh); }
  }

  // el bileğinden kopma: silah ya da kalkan eliyle birlikte düşer
  severHand(which, dir, by) {
    rumble(this, 1, 1, 450); if (by) rumble(by, .5, .8, 260);
    if (by === player && game.deeds) game.deeds.severs++;
    if (this.lost[which] || this.cut[which] || LV?.def.noSever || (this === player && game.difficulty.id === 'easy')) return;
    const J = this.joints(), el = which === 'w' ? J.we : J.se, hand = which === 'w' ? J.wh : J.sha;
    const holdsWeapon = this.weaponHand === which, holdsShield = which === 's' && !this.noShield && this.shieldType !== 'none';
    this.cut[which] = true;
    props.push({ kind: 'arm', short: true, owner: this, which, x: hand.x, y: hand.y, vx: dir * rnd(1.4, 2.6), vy: -rnd(2.2, 3.4), a: Math.atan2(hand.y - el.y, hand.x - el.x), va: dir * rnd(0.2, 0.36), bend: 0, floor: GROUND + rnd(0, 8), face: this.face, weapon: holdsWeapon, shield: holdsShield, trail: 30 });
    fountain(this, which === 'w' ? 'wh' : 'sha', dir * 0.4, -0.4, 90, 2.2); this.bleed += 380;
    bloodSpray(hand.x, hand.y, dir, -0.2, true); slashMark(hand.x, hand.y, dir, 0.3, true);
    SFX.play('g_dismember', { vol: 0.9, rate: 1.2 }); SFX.flesh(true); SFX.crowd(1);
    game.feedback(0.9, msF(120), dir, [by, this]); game.flash = 0.35; game.slow(0.35, 34); game.excite = 1;
    popup(which === 'w' ? 'BİLEK KOPTU!' : 'ELİ KOPTU!', this.x, GROUND - 80, '#ff3a2a');
    if (holdsShield) { this.noShield = true; this.shieldType = 'none'; }
    if (holdsWeapon) { this.weaponHand = 'none'; this.noWeapon = true; this.pickupT = 0; }
    if ((this.lost.w || this.cut.w) && (this.lost.s || this.cut.s)) { this.weaponHand = 'none'; this.noWeapon = true; }
  }
  // bacaktan kopma: dizüstü ve sekerek dövüşür
  severLeg(which, dir, by) {
    rumble(this, 1, 1, 450); if (by) rumble(by, .5, .8, 260);
    if (by === player && game.deeds) game.deeds.severs++;
    if (this.cut.leg || LV?.def.noSever || (this === player && game.difficulty.id === 'easy')) return;
    const J = this.joints(), knee = which === 'b' ? J.bk : J.fk, foot = which === 'b' ? J.bf : J.ff;
    this.cut.leg = which; this.jy = 0; this.vy = 0;
    props.push({ kind: 'leg', owner: this, which, x: (knee.x + foot.x) / 2, y: (knee.y + foot.y) / 2, vx: dir * rnd(1.2, 2.2), vy: -rnd(2, 3), a: Math.atan2(foot.y - knee.y, foot.x - knee.x), va: dir * rnd(0.12, 0.26), floor: GROUND + rnd(0, 6), face: this.face, trail: 36 });
    fountain(this, which === 'b' ? 'bk' : 'fk', dir * 0.5, -0.3, 120, 2.6); this.bleed += 520; this.slow = Math.max(this.slow, 9999);
    bloodSpray(knee.x, knee.y, dir, 0.1, true); slashMark(knee.x, knee.y, dir, 0.2, true);
    SFX.play('g_dismember', { vol: 1, rate: 0.9 }); SFX.play('g_crack', { vol: 0.8 }); SFX.crowd(1); SFX.crowdBig();
    game.feedback(1, msF(150), dir, [by, this]); game.flash = 0.45; game.slow(0.3, 44); game.excite = 1;
    popup('BACAĞI KOPTU!', this.x, GROUND - 80, '#ff3a2a');
  }
  // dövüşün içinde kafa uçurma (öldürücü ağır kesik boyna gelirse)
  decapitate(dir, by) {
    rumble(this, 1, 1, 450); if (by) rumble(by, .5, .8, 260);
    if (by === player && game.deeds) game.deeds.heads++;
    if (this.headless) return;
    const J = this.joints();
    this.headless = true; this.helmetless = true;
    props.push({ kind: 'head', owner: this, x: J.head.x, y: J.head.y, vx: dir * rnd(1.8, 2.8), vy: -rnd(3, 4), a: 0, va: dir * rnd(0.14, 0.24), floor: GROUND - 3, face: this.face });
    fountain(this, 'neck', dir * 0.25, -1, 160, 3.6); bloodSpray(J.neck.x, J.neck.y, dir, -0.5, true); slashMark(J.neck.x, J.neck.y - 2, dir, -0.1, true);
    fxWorld.spawn(FX.critHit, { x: J.neck.x, y: GROUND, height: GROUND - J.neck.y, palette: PAL.blood, flip: dir < 0, seed: 11 });
    SFX.play('crit', { vol: 1, rate: 0.75 }); SFX.flesh(true); SFX.crowdBig(); game.zoomPunch = 0.3;
    popup('KAFA UÇTU!', this.x, GROUND - 86, '#ff2a1a');
  }
  checkHit(opp) {
    if (opp.invuln || opp.dead) return;
    const J = this.joints(), oJ = opp.joints(), a = this.atk, f = this.face;
    const top = Math.min(oJ.head.y - 5, oJ.neck.y - 4), x0 = opp.x - 7, x1 = opp.x + 7;
    const pts = [];
    if (a.kind === 'bash') { for (let i = -2; i <= 2; i++) pts.push({ x: J.sha.x + f * 4, y: J.sha.y + i * 5 }); }
    else if (a.reverse) { const d = { x: J.mid.x - J.wh.x, y: J.mid.y - J.wh.y }, n = Math.hypot(d.x, d.y) || 1; for (let i = 0; i < 4; i++) pts.push({ x: J.wh.x - d.x / n * i * 2, y: J.wh.y - d.y / n * i * 2 }); }
    else for (let i = 0; i <= 6; i++) { const p0 = i <= 3 ? J.wh : J.mid, p1 = i <= 3 ? J.mid : J.tip, t = i <= 3 ? i / 3 : (i - 3) / 3; pts.push({ x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t }); }
    const ground = a.kind === 'ground' || (a.grounded && opp.state === 'down');
    if (opp.state === 'down' && !ground) return;
    if (WEAPONS[this.weapon].shaft && a.kind !== 'bash' && !a.reverse && !a.spin && !ground && Math.abs(this.x-opp.x)<34) return;
    if (a.h === 'low' && opp.jy > 6) return;
    if (a.h === 'high' && opp.crouch && opp.state !== 'block') return;
    const hitPt = ground && Math.abs(this.x-opp.x) <= this.reach+8 ? oJ.hip :
      pts.slice().reverse().find(p => p.x >= x0 && p.x <= x1 && p.y >= top && p.y <= GROUND);
    if (!hitPt) return;
    this.hitDone = true;
    const heavy = a.k === 'heavy' || a.kind === 'dash' || a.kind === 'mordhau';
    // karşı duruş: ronin saldırıyı bekliyorsa saldıran kesilir
    if (opp.state === 'active' && opp.atk && opp.atk.kind === 'counter') { opp.counterStrike(this); return; }
    const tr = this.trail; let sdx = f, sdy = heavy ? 0.9 : -0.25;
    if (tr.length >= 2) { const p1 = tr[tr.length - 1], p0 = tr[tr.length - 2]; if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 1) { sdx = p1.x - p0.x; sdy = p1.y - p0.y; } }
    const sn = Math.hypot(sdx, sdy) || 1; sdx /= sn; sdy /= sn;
    const mul = this.stats.dmg * this.damageScale * (['bottle','club'].includes(this.weapon) ? 1.4 : 1) * (this === player && game.boost ? 1.18 : 1) * this.factor * (this.perfect ? 1.12 : 1) * (this.rage > 0 ? 1.4 : 1) * (this.lost.w || this.lost.s ? 0.85 : 1) * (this.perfect && this.perks?.has('KUSURSUZ') ? 1.13 : 1) * (a.h === 'air' && this.perks?.has('AKROBAT') ? 1.3 : 1) * (this.perks?.has('GÖLGE') && game.tick - this.lastDodge < 50 ? 1.25 : 1);
    if (a.kind === 'hook' && LV.id === 'egypt' && opp.state !== 'block') {
      opp.disarmed = 65; opp.noWeapon = true; SFX.play('chain');
      popup('SİLAH DÜŞTÜ',opp.x,GROUND-88,'#ffd37a');
    }
    const blocked = opp.state === 'block' && opp.face === -f && opp.guardBroken <= 0 && !(a.h === 'low' && !opp.crouch) && !(a.h === 'air' && opp.crouch);
    if (blocked) {
      this.broken = true; this.penalty += 6; this.combo = 0;
      opp.riposte = 20;
      if (opp.t < msF(LV.id === 'japan' ? 48 : TUNE.parryMs) + (opp === player ? Math.floor(game.difficulty.grace/2) : 0)) {
        this.penalty += 12; opp.parried = 23; opp.st = Math.min(100, opp.st + 6);
        SFX.clang(true); popup('SAVMA', opp.x, GROUND - 65, '#a9ebff');
        fxWorld.spawn(FX.parry, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, seed: 5 });
        game.feedback(0.44, 4, f); return;
      }
      const bj = opp.shieldType === 'none' ? oJ.mid : oJ.sha, sp = { x: bj.x + f * -2, y: clamp(hitPt.y, bj.y - 8, bj.y + 6) };
      sparks(sp.x, sp.y, heavy ? 22 : 12, -f); clashFx(sp.x, sp.y, heavy); SFX.clang(heavy); opp.guardFlash = 4; rumble(opp, .25, heavy ? .7 : .45, 100); rumble(this, .15, .3, 70);
      if (!game.lock && opp.state === 'block' && this.atk && heavy !== undefined && (WEAPONS[this.weapon] && !WEAPONS[this.weapon].free) && (WEAPONS[opp.weapon] && !WEAPONS[opp.weapon].free) && Math.random() < (heavy ? .45 : .22) && game.mode !== 'practice') { startLock(this, opp); return; }
      game.feedback(heavy ? 0.55 : 0.32, msF(TUNE.hitstopBlockMs) + (heavy ? 2 : 0), f, [this, opp]);
      fxWorld.spawn(FX.parry, { x: sp.x, y: GROUND, height: GROUND - sp.y, seed: R(rnd(1, 99)), flip: f < 0 });
      if (a.kind === 'hook') { opp.guardBroken = 90; opp.vx -= f * 2.5; opp.set('stagger'); opp.t = 24; popup('KALKAN AÇILDI', opp.x, oJ.head.y - 14, '#ffd34d'); SFX.play('axewood', { vol: 0.9 }); return; }
      if (a.kind === 'bash' || a.kind === 'mordhau') opp.st = 0;
      else if (a.kind === 'pierce') { opp.hp = Math.max(0.5, opp.hp - a.dmg * mul * 0.5); opp.flash = 2; bloodSpray(hitPt.x, hitPt.y, sdx, sdy, false); popup('DELDI', opp.x, oJ.head.y - 14, '#9fd3ff'); }
      else spend(opp, a.dmg * a.gdmg * this.factor * (opp.kind === 'hoplite' ? .48 : 1) * (this.perks?.has('KALKAN KIRAN') ? 1.5 : 1));
      opp.vx += f * a.kb * 0.7; this.vx -= f * 1.2;
      if (opp.st <= 0) { opp.st = 0; opp.tired = true; opp.vx += f * 2; opp.set('stagger'); SFX.crack(); game.feedback(0.8, msF(TUNE.hitstopHeavyMs), f, [this, opp]); game.flash = 0.35; popup('KALKAN KIRILDI', opp.x, oJ.head.y - 14, '#ffd34d'); game.excite = Math.min(1, game.excite + 0.3); if (this === player) game.deeds.shields++; }
      return;
    }
    this.contact = game.tick;
    this.variety.add(a.name);
    if (this.perfect) {
      this.precise++; this.st = Math.min(100, this.st + TUNE.refund); game.flash = 0.16;
      popup('KUSURSUZ', this.x, GROUND - 75, '#91ffda'); SFX.play('perfect');
    }
    let dmg = a.dmg * mul, label = null;
    if (this.onBeat) {
      dmg *= 1.12;
      if (this === player) game.favor += 18;
      popup('RİTİM',this.x,GROUND-87,'#ffca67');
    }
    if (opp.state === 'stagger') { dmg *= 1.5; label = 'KRİTİK'; }
    else if (opp.state === 'windup') { dmg *= 1.25; label = 'KARŞI'; }
    if ((LV.id === 'teuton' || game.match?.rank>=2 && LV.def.aiProfile.mix==='armor') && opp === enemy && !['pierce','mordhau'].includes(a.kind) && opp.state !== 'stagger') dmg *= .44;
    if (LV.id === 'japan' && (this.sequence === 'P-K' || a.kind === 'dash' || opp.state === 'recover')) dmg *= 1.35;
    dmg *= 1 - opp.stats.armor * (a.kind === 'pierce' ? 0.3 : 1);
    if (game.bushido && opp.state !== 'block') dmg = Math.max(dmg, opp.hp + 1);
    opp.hp = Math.max(0, opp.hp - dmg); opp.flash = 3; opp.vx += f * a.kb;
    rumble(opp, heavy ? .95 : .5, heavy ? .7 : .4, heavy ? 230 : 120); rumble(this, .1, heavy ? .45 : .22, 80);
    this.bladeBlood = Math.min(1, (this.bladeBlood || 0) + (heavy ? .45 : .25));
    if (a.kind === 'bash' || a.kind === 'mordhau') { opp.set('stagger'); opp.t = a.kind === 'bash' ? 10 : 0; if (a.kind === 'mordhau') { opp.dent = (opp.dent || 0) + 1; SFX.play('g_dent', { vol: 1 }); } else SFX.play('g_slam', { vol: 0.9 }); }
    else if (a.knock || (heavy && this.perks?.has('DEV'))) opp.set('down');
    else { opp.set('hit'); opp.stun = a.stun * (opp.perks?.has('YIKILMAZ') ? .5 : 1); }
    if (a.kind === 'hook') { opp.guardBroken = 90; opp.vx = -f * 2; popup('KALKAN AÇILDI', opp.x, oJ.head.y - 14, '#ffd34d'); }
    if (a.kind === 'hamstring') { opp.slow = 260; opp.bleed += 300; popup('SAKAT', opp.x, oJ.head.y - 14, '#ff8a5a'); }
    const rel = (hitPt.y - oJ.head.y) / Math.max(1, GROUND - oJ.head.y);
    opp.hitPose = rel < 0.22 ? POSES.hitHigh : rel > 0.5 ? POSES.hitLow : POSES.hit;
    if (a.kind !== 'bash') {
      opp.wounds.push({ t: clamp(1 - (hitPt.y - oJ.neck.y) / Math.max(1, oJ.hip.y - oJ.neck.y), 0.15, 0.95), s: rnd(-1.5, 1.5), dx: sdx, dy: sdy, f: opp.face, len: heavy ? R(rnd(6, 8)) : R(rnd(3, 5)), drip: R(rnd(0, 3)) });
      if (opp.wounds.length > 7) opp.wounds.shift();
      for (let i = 0; i < (heavy ? 6 : 3); i++) opp.gore.push({ t: rnd(0.1, 1), s: rnd(-4, 4), c: pick(BLOODC) }); if (opp.gore.length > 40) opp.gore.splice(0, 6);
      this.swordBlood = Math.min(5, this.swordBlood + (heavy ? 2 : 1));
      slashMark(hitPt.x, hitPt.y, sdx, sdy, heavy); bloodSpray(hitPt.x, hitPt.y, sdx, sdy, heavy);
      if (heavy) opp.bleed += 90;
      if (LV.id === 'alley') SFX.play('fist'); else SFX.flesh(heavy);
    }
    const mass = this.moves.mass || 1, weight = clamp(dmg / (heavy ? 20 : 10), .7, 1.12) * mass;
    if (mass >= 1.3) fxWorld.spawn(FX.bluntHit, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: PAL.blood, seed: R(rnd(1, 99)) });
    game.feedback((heavy ? .72 : .37) * weight + (label ? .09 : 0),
      msF((heavy ? TUNE.hitstopHeavyMs : TUNE.hitstopLightMs) * weight), f, [this, opp]);
    if (heavy || label === 'KRİTİK') { fxWorld.spawn(FX.critHit, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: PAL.blood, flip: f < 0, seed: R(rnd(1, 99)) }); game.flash = 0.22; }
    else fxWorld.spawn(FX.hitSpark, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: pick([PAL.bloodSpark, PAL.blood]), angle: Math.atan2(sdy, sdx), seed: R(rnd(1, 99)) });
    game.excite = Math.min(1, game.excite + (heavy ? 0.35 : 0.18));
    if (this === player && (LV.def.aiProfile.style === 'tempo' || game.match?.rank>=2 && LV.def.aiProfile.mix==='tempo')) {
      game.favor = clamp(game.favor + (this.repeat > 1 ? -24 : this.perfect ? 37 : 18),0,100);
      if (this.repeat > 1) SFX.play('jeer',{vol:.35});
      else if(this.perfect) SFX.play('acclaim',{vol:.21});
      if (game.favor >= 100) {
        game.favor = 0; game.boost = 210; SFX.play('acclaim',{vol:.52});
        popup('COŞKU',this.x,GROUND-82,'#ffcf55');
      }
      game.excite = Math.max(game.excite,game.favor/100);
    }
    else if (this.perfect) SFX.play('acclaim',{vol:.18});
    else if (heavy || label) SFX.crowd(0.3);
    if (label) popup(label, opp.x, oJ.head.y - 14, label === 'KRİTİK' ? '#ff5a3c' : '#9fd3ff');
    if (opp.hp <= 0) {
      const neckHit = Math.hypot(hitPt.x - oJ.neck.x, hitPt.y - oJ.neck.y) < 11 || hitPt.y < oJ.neck.y + 3;
      if (LV.id !== 'alley' && !LV.def.noSever && a.kind !== 'pierce' && a.kind !== 'bash' && (heavy || label || neckHit) && Math.random() < (neckHit ? 0.75 : 0.35) * TUNE.gore) opp.decapitate(f, this);
      game.ko(this, opp, hitPt); return;
    }
    // bacak: alçak saldırılar dizden koparabilir
    if (LV.id !== 'alley' && game.mode !== 'practice' && !opp.cut.leg && (a.h === 'low' || hitPt.y > oJ.hip.y + 2) && Math.random() < (a.sever || 0.1) * 0.9 * (label ? 1.5 : 1) * TUNE.gore * (this.perks?.has('KASAP') ? 1.5 : 1)) { opp.severLeg(Math.random() < 0.5 ? 'f' : 'b', f, this); return; }
    // kol kopma: vuruş noktası bir kola yakınsa, şansa bağlı
    if (LV.id !== 'alley' && game.mode !== 'practice' && a.sever && Math.random() < a.sever * (label ? 1.4 : 1) * TUNE.gore * (this.perks?.has('KASAP') ? 1.5 : 1)) {
      const dseg = (p, q0, q1) => { const vx = q1.x - q0.x, vy = q1.y - q0.y, l2 = vx * vx + vy * vy || 1, t = clamp(((p.x - q0.x) * vx + (p.y - q0.y) * vy) / l2, 0, 1); return Math.hypot(p.x - (q0.x + vx * t), p.y - (q0.y + vy * t)); };
      const cand = [];
      if (!opp.lost.w) cand.push(['w', Math.min(dseg(hitPt, oJ.sh, oJ.we), dseg(hitPt, oJ.we, oJ.wh))]);
      if (!opp.lost.s) cand.push(['s', Math.min(dseg(hitPt, oJ.sh, oJ.se), dseg(hitPt, oJ.se, oJ.sha))]);
      cand.sort((p, q) => p[1] - q[1]);
      if (cand.length && cand[0][1] < 11) { const [w2, d2] = cand[0], hand = w2 === 'w' ? oJ.wh : oJ.sha; if (Math.hypot(hitPt.x - hand.x, hitPt.y - hand.y) < 8 || Math.random() < 0.4) opp.severHand(w2, f, this); else opp.severArm(w2, f, this); }
    }
  }
  counterStrike(att) {
    const f = this.face, aJ = att.joints(), pt = { x: (aJ.hip.x + aJ.neck.x) / 2, y: (aJ.hip.y + aJ.neck.y) / 2 };
    this.atk = this.moves.special; this.set('recover'); this.t = 0; this.vx += f * 3;
    SFX.play('blade', { vol: 1, rate: 0.8 }); SFX.play('draw', { vol: 0.8 }); popup('KARŞI!', this.x, GROUND - 74, '#9fd3ff');
    att.hp = Math.max(0, att.hp - this.moves.special.dmg * this.stats.dmg * this.factor * this.damageScale); att.set('hit'); att.stun = 30; att.flash = 3; att.vx += f * 3;
    slashMark(pt.x, pt.y, f, -0.5, true); bloodSpray(pt.x, pt.y, f, -0.4, true); this.swordBlood = 5;
    game.feedback(0.9, msF(130), f, [this, att]); game.flash = 0.35; SFX.flesh(true);
    if (att.hp <= 0) { game.ko(this, att, pt); return; }
    if (Math.random() < 0.55 * TUNE.gore) att.severArm(Math.random() < 0.5 ? 'w' : 's', f, this);
  }

  // ---- kafa: kask tipine göre (kopan kafa / düşen kask da bunu kullanır)
  drawHelmet(g, hd, fw, u, C, sway = 0, bare = false) {
    const at = (o, a, b) => ({ x: o.x + fw.x * a + u.x * b, y: o.y + fw.y * a + u.y * b });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const fl = this.flash > 0, type = bare ? 'bare' : this.helm;
    const face = () => { const e = at(hd, 2.5, 0.5); P(e.x, e.y, '#140c08'); };
    const beard = (c, big) => { for (const [a, b, d] of big ? [[1, -3, 4], [3, -4, 4], [1, -5, 3], [3, -6, 3], [2, -7, 2]] : [[2, -3, 3], [3, -4, 3], [2, -5, 2]]) { const q = at(hd, a, b); dot(g, q.x, q.y, d, c); } };
    if (!bare && this.look && LOOKS[this.look]) { LOOKS[this.look](g,hd,C,(x,y)=>at(hd,x,y),this); return; }
    if (LEVELS[type]?.helmet) { LEVELS[type].helmet(g,hd,C,(x,y)=>at(hd,x,y),this); return; }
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
      this.drawDent(g, hd, at); return;
    }
    if (type === 'bascinet') { // sivri bascinet ve "köpek burunlu" vizör
      for (const [a, b] of [[-3, -5], [0, -6], [3, -5.5]]) { const q = at(hd, a, b); dot(g, q.x, q.y, 4, C.mail); }
      dot(g, hd.x, hd.y, 13, OUT); dot(g, hd.x, hd.y, 11, C.metal);
      limb(g, at(hd, -2, 4), at(hd, -4.5, 8.5), 2, C.metal);
      polyOut(g, [at(hd, 1.5, 3.5), at(hd, 9.5, -1), at(hd, 1.5, -4.5)], C.metalL);
      seg(g, at(hd, 2.5, 1), at(hd, 6, 0), 1, '#0a0808');
      for (const a of [4, 6]) { const q = at(hd, a, -2); P(q.x, q.y, '#0a0808'); }
      { const q = at(hd, -2, 3); dot(g, q.x, q.y, 3, C.metalL); }
      this.drawDent(g, hd, at); return;
    }
  }
  drawDent(g, hd, at) { if (!this.dent) return; for (let i = 0; i < this.dent; i++) { const q = at(hd, 1 - i, 4 - i); dot(g, q.x, q.y, 3, '#2a2a30'); } for (let i = 0; i < this.dent + 1; i++) { const q = at(hd, 3 + (i % 2), -i * 1.5); g.fillStyle = i % 2 ? '#7a0f0f' : '#b3201c'; g.fillRect(R(q.x), R(q.y), 1, 1); } }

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

  charPal() { if (!this._charPal) { this._charPal = {}; for (const k in this.pal) this._charPal[k] = typeof this.pal[k] === 'string' && this.pal[k][0] === '#' ? mix(this.pal[k], '#140c0c', 0.62) : this.pal[k]; } return this._charPal; }
  drawStump(g, p) { dot(g, p.x, p.y, 6, OUT); dot(g, p.x, p.y, 4, '#7a0f0f'); dot(g, p.x, p.y, 2, '#d22a24'); g.fillStyle = '#f0e8d8'; g.fillRect(R(p.x), R(p.y), 1, 1); }
  draw(g = ctx) {
    const J = this.joints(), fl = this.flash > 0, C = fl ? FLASH : (this.char > 0.35 ? this.charPal() : this.pal), f = this.face;
    const at = (o, a, b) => ({ x: o.x + J.fw.x * a + J.u.x * b, y: o.y + J.fw.y * a + J.u.y * b });
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    if (this.rage > 0 && !fl && game.tick % 4 < 2) { g.save(); g.globalAlpha = 0.25; dot(g, J.neck.x, J.neck.y + 6, 30, '#ff2a1a'); g.restore(); }
    this.drawCape(g, J, C);
    if (this.cut?.leg === 'b') { this.drawLeg(g, J.hip, J.bk, J.bk, true, C, J); this.drawStump(g, J.bk); } else this.drawLeg(g, J.hip, J.bk, J.bf, true, C, J);
    if (!this.lost.s) this.drawArm(g, J.sh, J.se, J.sha, true, C, J);
    this.drawTorso(g, J, C);
    LEVELS[this.helm]?.armor?.(g,J,C,this);
    for (const s of this.gore) { const q = { x: J.hip.x + (J.neck.x - J.hip.x) * s.t + J.fw.x * s.s, y: J.hip.y + (J.neck.y - J.hip.y) * s.t + J.fw.y * s.s }; P(q.x, q.y, s.c); }
    if (this.lost.s) this.drawStump(g, at(J.sh, -1, 0));
    else if (this.cut?.s) this.drawStump(g, J.sha);
    // yaralar: kesiğin yönünde
    for (const w of this.wounds) {
      const p = { x: J.hip.x + (J.neck.x - J.hip.x) * w.t + J.fw.x * w.s, y: J.hip.y + (J.neck.y - J.hip.y) * w.t + J.fw.y * w.s };
      const dx = w.dx * f * w.f, dy = w.dy, L2 = w.len / 2;
      seg(g, { x: p.x - dx * L2, y: p.y - dy * L2 }, { x: p.x + dx * L2, y: p.y + dy * L2 }, 1, '#4a0608');
      seg(g, { x: p.x - dx * (L2 - 1), y: p.y - dy * (L2 - 1) + 1 }, { x: p.x + dx * (L2 - 1), y: p.y + dy * (L2 - 1) + 1 }, 1, '#b3201c');
      for (let i = 0; i < w.drip; i++) P(p.x + (i - 1) * dx * 2, p.y + 2 + i, '#8f1414');
    }
    this.drawWaist(g, J, C);
    if (this.cut?.leg === 'f') { this.drawLeg(g, J.hip, J.fk, J.fk, false, C, J); this.drawStump(g, J.fk); } else this.drawLeg(g, J.hip, J.fk, J.ff, false, C, J);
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
    if (!this.lost.w) { this.drawArm(g, J.sh, J.we, J.wh, false, C, J); if (this.cut?.w) this.drawStump(g, this.weaponHand === 's' ? J.we : J.wh); } else this.drawStump(g, at(J.sh, 1, 0));
    if (this.state === 'aim') {
      const bow = (x,y)=>({x:J.sh.x+x*f,y:J.sh.y+y});
      for (const sign of [-1,1]) {
        limb(g,bow(20,0),bow(14,sign*18),1,'#b7884b');
        seg(g,bow(14,sign*18),bow(1,0),1,'#fff4bf');
      }
      seg(g,bow(1,0),bow(25,0),1,C.blade);
    } else if (!this.noWeapon && game.state !== 'tilt') this.drawWeapon(g, J.wh, J.mid, J.tip, C);
    if ((!this.lost.w && !this.cut?.w) || this.weaponHand === 's') dot(g, J.wh.x, J.wh.y, 5, OUT); if ((!this.lost.w && !this.cut?.w) || this.weaponHand === 's') dot(g, J.wh.x, J.wh.y, 3, this.body === 'armor' ? '#2a2026' : this.body === 'mail' ? C.mail : C.skin); P(J.wh.x - 1, J.wh.y - 1, C.skinL);
    if (this.shieldType === 'none' && !this.noWeapon && !this.lost.s && !this.lost.w && !this.cut?.s && this.weaponHand === 'w') { dot(g, J.sha.x, J.sha.y, 5, OUT); dot(g, J.sha.x, J.sha.y, 3, this.body === 'armor' ? '#2a2026' : C.skin); } // iki elle tutuş
  }

  drawShield(g, c0, sf, su, C, type, hh, hw) {
    const P = (x, y, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), 1, 1); };
    const S = (a, b) => ({ x: c0.x + sf.x * a + su.x * b, y: c0.y + sf.y * a + su.y * b });
    const rimC = this.guardFlash ? '#fff6c0' : C.rim;
    if (LEVELS[this.helm]?.shieldArt) { LEVELS[this.helm].shieldArt(g,S,C,this); return; }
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
    if (WEAPONS[W].draw) { WEAPONS[W].draw(g,A,C,this); return; }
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
    const glow = WEAPONS[this.weapon]?.glow; if (glow) { const b = this.pal.blade; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 1; i < tr.length; i++) { const p0 = tr[i - 1], p1 = tr[i]; if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 70) continue; ctx.globalAlpha = .55 * i / tr.length; poly(ctx, [p0.m, p0, p1, p1.m], b); } ctx.restore(); ctx.globalAlpha = 1; return; }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i < tr.length; i++) { const p0 = tr[i - 1], p1 = tr[i]; if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 70) continue; ctx.globalAlpha = (heavy ? .32 : .2) * i / tr.length; poly(ctx, [p0.m, p0, p1, p1.m], heavy ? '#ffb070' : '#a8d8ff'); }
    ctx.restore(); ctx.globalAlpha = 1;
    for (let i = 1; i < tr.length; i++) {
      const a = tr[i - 1], b = tr[i];
      if (Math.hypot(b.x - a.x, b.y - a.y) > 70) continue;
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
  constructor() { this.phase = 1; }
  get lvl() { return this.baseLevel * game.difficulty.defense; }
  get react() { return (this.phase === 2 ? 3 : this.baseReact) + game.difficulty.delay; }
  reset(round) {
    this.baseLevel = [0.42, 0.55, 0.68][round - 1] ?? 0.68; this.baseReact = [9, 8, 6][round - 1] ?? 6;
    const m = game.match;
    this.phase = 1; this.pattern = 0; this.cooldown = 0;
    if (m) { this.baseReact = [15,9,7,5][m.rank]; this.baseLevel = [.22,.38,.52,.67][m.rank]; }
    this.think = 30; this.mode = 'wait'; this.hold = 0; this.plan = null; this.seen = 0; this.punishRolled = false;
  }
  input(me, pl) {
    const inp = { left: 0, right: 0, light: 0, heavy: 0, block: 0, dodge: 0, up: 0, down: 0 };
    if (game.state !== 'fight' || me.dead) return inp;
    const dist = Math.abs(pl.x - me.x), tow = pl.x > me.x ? 'right' : 'left', away = tow === 'right' ? 'left' : 'right', reach = me.reach || 36;
    const m = game.match, profile = LV.def.aiProfile, difficulty = game.difficulty;
    const uses = style => profile.style === style || (m?.rank >= 2 && profile.mix === style);
    if (m?.boss && me.hp <= 50 && this.phase === 1) {
      this.phase = 2; this.cooldown = 0; this.pattern = 0;
      popup('İKİNCİ FAZ',me.x,GROUND-85,'#ffbd49'); SFX.horn();
    }
    if (this.cooldown > 0) this.cooldown--;
    const exposed = pl.state === 'recover' || pl.state === 'stagger' || pl.tired;
    if (me.canAct() && !me.tired && !this.hold) {
      if (uses('range') && dist < 27 && !exposed && game.tick%90 < 20) return {[away]:true};
      if (LV.id==='steppe' && me.ammo && dist<76 && dist>44 && !exposed) return {[away]:true};
      if (WEAPONS[me.weapon].shaft && dist < 34) return Math.random() < 0.5 ? { [Math.random() < 0.5 ? 'light' : 'heavy']: true } : me.cool ? {[away]:true} : {special:true};
      if (uses('guard') && pl.state === 'windup' && dist < reach+20 && pl.t >= this.react/2 && Math.random() < .44 * difficulty.defense) {
        this.plan = 'block'; this.hold = Math.max(9,pl.atk.wind-pl.t+7);
      } else if (uses('counter') && exposed && pl.t >= difficulty.delay && dist < reach+6) {
        return { [me.cool ? 'light':'special']:true };
      } else if (m?.boss && !this.cooldown && dist < reach+3 && me.st > 16) {
        const pattern = profile.pattern;
        const i = this.pattern++ % pattern.length;
        const key = pattern[this.phase === 2 ? (i+1)%pattern.length : i];
        this.cooldown = (this.phase === 2 ? 31 : 54) - (m.final ? 9 : 0) + difficulty.delay*3;
        return { [key === 'special' && me.cool ? 'heavy' : key]:true };
      }
    }
    if (uses('counter') && !exposed && dist < reach+3 && me.canAct() && game.tick % 100 < 54 && pl.state === 'idle') return {};
    // oyuncunun hazırlığına tepki
    this.seen = pl.state === 'windup' ? this.seen + 1 : 0;
    if (pl.state === 'windup' && pl.repeat >= 2 && this.seen === Math.max(1, pl.atk.wind - 2) && me.canAct() && dist < reach + 18 && Math.random() < 0.4 * difficulty.defense + this.lvl) {
      this.plan = Math.random() < 0.45 ? 'dodge' : 'block'; this.hold = this.plan === 'block' ? 9 : 1;
    }
    if (this.seen === this.react && dist < reach + 16 && me.canAct() && Math.random() < 0.35 * difficulty.defense + this.lvl * 0.4) {
      if (pl.atk.h === 'high' || (pl.atk.k === 'heavy' && !pl.atk.h)) { this.plan = 'duck'; this.hold = pl.atk.wind - pl.t + pl.atk.act + 4; }
      else if (pl.atk.h === 'low') { this.plan = 'jump'; this.hold = 1; }
    }
    if (this.seen === this.react && dist < reach + 16 && me.canAct() && !this.plan) {
      const r = Math.random(), h = pl.atk.k === 'heavy';
      if (r < this.lvl + (h ? 0.15 : 0)) { this.plan = 'block'; this.hold = pl.atk.wind - pl.t + pl.atk.act + 5; }
      else if (r < this.lvl + 0.3 * difficulty.defense && me.st > 25) { this.plan = 'dodge'; this.hold = 1; }
    }
    if (this.hold > 0) {
      this.hold--; if (this.plan === 'block') { inp.block = 1; if (pl.crouch) inp.down = 1; } else if (this.plan === 'dodge') inp.dodge = 1; else if (this.plan === 'duck') inp.down = 1; else if (this.plan === 'jump') inp.up = 1;
      if (this.hold === 0) this.plan = null; return inp;
    }
    // açık yakala (oyuncu toparlanırken / savunması kırılmışken)
    const open = (pl.state === 'recover' || pl.state === 'stagger') && pl.t >= difficulty.delay;
    if (pl.miss && open && me.canAct() && !this.punishRolled) {
      this.punishRolled = true;
      if (Math.random() < difficulty.defense) { this.mode = 'approachAtk'; this.think = 25; }
    }
    if (open && !this.punishRolled) { this.punishRolled = true; if (Math.random() < this.lvl + 0.15 && me.canAct()) { this.mode = dist < reach + 4 ? (pl.state === 'stagger' ? 'heavy' : 'light') : 'approachAtk'; this.think = 20; } }
    if (!open) this.punishRolled = false;

    if (--this.think <= 0) {
      this.think = R(rnd(8, 22)) + difficulty.delay + (m ? [15,7,2,0][m.rank] : 0);
      const r = Math.random();
      if (dist <= reach+4 && Math.random() < difficulty.delay*.04) this.mode = 'wait';
      else if (me.st < 22) this.mode = r < 0.7 ? 'retreat' : 'wait';
      else if (dist > reach + 4) this.mode = r < 0.8 ? 'approach' : 'wait';
      else if (dist < reach - 10) this.mode = r < 0.55 ? 'retreat' : 'light';
      else this.mode = r < 0.34 ? 'light' : r < 0.52 ? 'heavy' : r < 0.64 && me.cool <= 0 ? 'special' : r < 0.74 ? 'guard' : r < 0.86 ? 'retreat' : 'wait';
      // savaş alanı: rakip ateşe/duvara yakınsa itmeye çalış
      if (me.cool <= 0 && dist < reach + 6 && (pl.x < 80 || pl.x > WW - 80) && Math.random() < 0.5) this.mode = me.moves.special.kind === 'bash' || me.moves.special.kind === 'mordhau' ? 'special' : 'heavy';
      if (this.mode === 'guard') { this.plan = 'block'; this.hold = R(rnd(14, 30)); }
    }
    if (m?.rank === 0 && this.think > 14 && !exposed) return inp;
    switch (this.mode) {
      case 'approach': inp[tow] = 1; break;
      case 'retreat': { const nx = me.x + (away === 'left' ? -30 : 30); if (game.hazards.some(h => h.type === 'fire' && Math.abs(h.x - nx) < h.w + 10) || nx < 30 || nx > WW - 30) inp[tow] = 1; else inp[away] = 1; break; }
      case 'special': if (me.canAct() && me.cool <= 0) { inp.special = 1; this.mode = 'wait'; } break;
      case 'approachAtk': inp[tow] = 1; if (dist < reach + 2) { inp.light = 1; this.mode = 'wait'; } break;
      case 'light': if (me.canAct()) { inp.light = 1; if (Math.random() < 0.22 + this.lvl * 0.2) inp.down = 1; else if (Math.random() < 0.08) { inp.up = 1; inp.light = 0; this.mode = 'air'; break; } this.mode = 'combo'; this.comboN = Math.random() < this.lvl ? 2 : Math.random() < 0.5 ? 1 : 0; } break;
      case 'combo': if (me.state === 'recover' && !me.broken && me.contact != null && me.combo < this.comboN && timing(game.tick - me.contact) === 'KUSURSUZ') inp.light = 1; if (me.canAct() && me.t > 20) this.mode = 'wait'; break;
      case 'heavy': if (me.canAct()) { inp.heavy = 1; if (Math.random() < 0.15) inp.down = 1; this.mode = 'wait'; } break;
      case 'air': if (me.jy > 6) { inp.light = 1; this.mode = 'wait'; } break;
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
// bıçakta gezen parıltı ve vuruştan sonra bıçağa bulaşan kan
function bladeFx(F) {
  if (F.dead || F.noWeapon || F.weaponHand === 'none' || !WEAPONS[F.weapon] || WEAPONS[F.weapon].free || F.weapon === 'fist' || F.weapon === 'glove') return;
  const J = F.joints(), a = J.wh, b = J.tip;
  F.bladeBlood = Math.max(0, (F.bladeBlood || 0) - .0007);
  if (F.bladeBlood > .05 && !LV.def.burnCut) {
    ctx.globalAlpha = Math.min(.85, F.bladeBlood); const m = { x: a.x + (b.x - a.x) * .45, y: a.y + (b.y - a.y) * .45 };
    seg(ctx, m, b, 1, '#8a1010'); ctx.globalAlpha = 1;
    if (Math.random() < F.bladeBlood * .04) drop(b.x, b.y, 0, .3, 1);
  }
  const ph = (game.tick + (F === player ? 0 : 90)) % 170;
  if (ph < 18 && ['idle', 'walk', 'block'].includes(F.state)) {
    const t = ph / 18, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, k = Math.sin(t * Math.PI);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.fillStyle = '#ffffff';
    ctx.fillRect(R(x) - 2, R(y), 5, 1); ctx.fillRect(R(x), R(y) - 2, 1, 5); ctx.globalAlpha = k * .4; dot(ctx, x, y, 5, '#fff2c8'); ctx.restore();
  }
}
function clashFx(x, y, heavy) {
  parts.push({ t: 'ring', x, y, vx: 0, vy: 0, life: heavy ? 14 : 10, max: heavy ? 14 : 10, r: heavy ? 22 : 14 });
  parts.push({ t: 'star', x, y, vx: 0, vy: 0, life: heavy ? 9 : 6, max: heavy ? 9 : 6, r: heavy ? 16 : 10 });
  for (let i = 0; i < (heavy ? 10 : 5); i++) { const a = rnd(0, 6.28), s = rnd(2, heavy ? 6 : 4); parts.push({ t: 's', x, y, px: x, py: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, c: pick(['#ffffff', '#fff6c0', '#a9ebff']), life: R(rnd(6, 12)) }); }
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
    else if (p.t === 'ring' || p.t === 'star') { }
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
    else if (p.t === 'ring') { const k = 1 - p.life / p.max; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * .9; ctx.strokeStyle = '#fff2c8'; ctx.lineWidth = 1.5 * (1 - k) + .5; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (.3 + k), p.r * (.3 + k) * .6, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    else if (p.t === 'star') { const k = p.life / p.max, r = p.r * k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.fillStyle = '#fffbe8'; ctx.fillRect(R(p.x - r), R(p.y), R(r * 2), 1); ctx.fillRect(R(p.x), R(p.y - r * .6), 1, R(r * 1.2)); ctx.globalAlpha = k * .5; dot(ctx, p.x, p.y, R(4 + r * .4), '#ffe8a0'); ctx.restore(); }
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
  if (LV?.def.burnCut) { sparks(x, y, heavy ? 26 : 12, Math.sign(dx) || 1); for (let i = 0; i < (heavy ? 8 : 4); i++) parts.push({ t: 'm', x, y, vx: rnd(-.6, .6), vy: -rnd(.3, 1), life: R(rnd(20, 40)), c: '#5a5a66' }); return; }
  if (LV?.def.sparkCut) sparks(x, y, heavy ? 18 : 8, Math.sign(dx) || 1);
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
  emitters.push({ owner, joint, dx, dy, t: 0, max: LV?.def.burnCut ? frames * .5 : frames, rate: 3, spd: power, spread: 0.18, pulse: true, spark: !!(LV?.def.burnCut || LV?.def.sparkCut && Math.random() < .5) });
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
      if (e.spark) { if (Math.random() < .45) sparks(x, y, 1, Math.sign(Math.cos(a)) || 1); } else drop(x, y, Math.cos(a) * s, Math.sin(a) * s, Math.random() < 0.25 ? 2 : 1);
    }
    if (e.t >= e.max) emitters.splice(i, 1);
  }
  for (let i = props.length - 1; i >= 0; i--) {
    const p = props[i];
    if (p.kind === 'sword' && p.fly) { updateThrown(p); continue; }
    if (p.kind === 'axeproj') {
      if (p.fly) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.a += p.va;
        const J = p.target.joints();
        if ((p.x - J.head.x) * p.face >= -4) {
          p.fly = false; p.stuck = true; const T = p.target;
          bloodSpray(J.head.x, J.head.y, p.face, -0.5, true); fountain(T, 'head', p.face * 0.3, -0.8, 100, 2.6);
          SFX.play('g_skull', { vol: 1 }); SFX.ko(); SFX.crowdBig(); game.slow(0.25, 60); game.feedback(1, msF(150), p.face, [T]); game.flash = 0.5; game.zoomPunch = 0.3;
          fxWorld.spawn(FX.critHit, { x: J.head.x, y: GROUND, height: GROUND - J.head.y, palette: PAL.blood, flip: p.face < 0, seed: 23 });
          T.fallDir = -1; T.set('dead'); T.dead = true; T.rotV = -0.012 * T.face * 0 - 0.006;
        }
      }
      continue;
    }
    if (!p.rest) {
      p.vy += 0.2; p.x += p.vx; p.y += p.vy; p.a += p.va;
      if ((p.kind === 'head' || p.kind === 'arm' || p.kind === 'leg') && Math.random() < 0.6) drop(p.x, p.y, rnd(-0.3, 0.3), rnd(-0.3, 0.6), 1);
      if (p.y >= p.floor) {
        p.y = p.floor;
        if (Math.abs(p.vy) > 1.2) { p.vy *= -0.38; p.vx *= 0.6; p.va *= 0.5; dust(p.x, 4); SFX.play(p.kind === 'head' || p.kind === 'arm' || p.kind === 'leg' ? 'fall' : p.kind === 'stone' ? 'g_stone' : 'clash', { vol: p.kind === 'stone' ? 0.15 : 0.4, rate: p.kind === 'head' || p.kind === 'arm' ? 1.5 : 0.8 }); if (p.kind === 'head') { for (let k = 0; k < 6; k++) stamp(p.x + rnd(-3, 3), p.floor + rnd(-1, 2), pick(BLOODC), 2); } }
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
    } else if (p.kind === 'arm' && p.short) {
      const O = p.owner, d = { x: Math.cos(p.a), y: Math.sin(p.a) }, hand = { x: p.x + d.x * 3, y: p.y + d.y * 3 }, wr = { x: p.x - d.x * 2, y: p.y - d.y * 2 };
      O.drawStump(ctx, wr); dot(ctx, hand.x, hand.y, 5, OUT); dot(ctx, hand.x, hand.y, 3, O.pal.skin);
      if (p.weapon) { const e = { x: Math.cos(p.a + 1.3), y: Math.sin(p.a + 1.3) }, WG = WEAPONS[O.weapon]; O.drawWeapon(ctx, hand, { x: hand.x + e.x * WG.mid, y: hand.y + e.y * WG.mid }, { x: hand.x + e.x * WG.tip * 1.4, y: hand.y + e.y * WG.tip * 1.4 }, O.pal); }
      if (p.shield) { const ty = O.baseShield, sf = { x: d.x, y: d.y }, su = { x: -d.y, y: d.x }; O.drawShield(ctx, hand, sf, su, O.pal, ty, ...SHIELD_SIZE[ty]); }
    } else if (p.kind === 'leg') {
      const O = p.owner, C = O.pal, d = { x: Math.cos(p.a), y: Math.sin(p.a) }, k0 = { x: p.x - d.x * 6, y: p.y - d.y * 6 }, f0 = { x: p.x + d.x * 6, y: p.y + d.y * 6 };
      limb(ctx, k0, f0, 5, OUT); limb(ctx, k0, f0, 3, O.legs === 'greave' ? C.metal : C.leg || C.cloth); dot(ctx, f0.x + d.y * 2, f0.y - d.x * 2, 4, C.trimD || '#3a2414');
      O.drawStump(ctx, k0);
    } else if (p.kind === 'arm') {
      const O = p.owner, el = { x: p.x, y: p.y }, sh = { x: el.x - Math.cos(p.a) * 9, y: el.y - Math.sin(p.a) * 9 }, b = p.a + p.bend, hand = { x: el.x + Math.cos(b) * 9, y: el.y + Math.sin(b) * 9 };
      O.drawArm(ctx, sh, el, hand, p.which === 's', O.pal, null); O.drawStump(ctx, sh);
      dot(ctx, hand.x, hand.y, 5, OUT); dot(ctx, hand.x, hand.y, 3, O.pal.skin);
      if (p.weapon) { const d = { x: Math.cos(b + 1.2), y: Math.sin(b + 1.2) }, WG = WEAPONS[O.weapon]; O.drawWeapon(ctx, hand, { x: hand.x + d.x * WG.mid, y: hand.y + d.y * WG.mid }, { x: hand.x + d.x * (WG.mid + (WG.curve ? WG.tip : WG.tip - WG.mid)), y: hand.y + d.y * (WG.mid + (WG.curve ? WG.tip : WG.tip - WG.mid)) }, O.pal); }
      if (p.shield) { const ty = O.baseShield, sf = { x: Math.cos(b), y: Math.sin(b) }, su = { x: -Math.sin(b), y: Math.cos(b) }; O.drawShield(ctx, hand, sf, su, O.pal, ty, ...SHIELD_SIZE[ty]); }
    } else if (p.kind === 'stone') {
      ctx.fillStyle = p.c; ctx.fillRect(R(p.x - p.size / 2), R(p.y - p.size / 2), p.size, p.size); ctx.fillStyle = '#8a8890'; ctx.fillRect(R(p.x - p.size / 2), R(p.y - p.size / 2), p.size, 1);
    } else if (p.kind === 'axeproj') {
      const O = p.owner;
      if (p.stuck) { const J = p.target.joints(), tip = { x: J.head.x + J.fw.x * 1, y: J.head.y }, dir = { x: -p.face, y: -0.25 }; O.drawWeapon(ctx, { x: tip.x + dir.x * 16, y: tip.y + dir.y * 16 }, { x: tip.x + dir.x * 8, y: tip.y + dir.y * 8 }, tip, O.pal); }
      else { const d = { x: Math.cos(p.a), y: Math.sin(p.a) }; O.drawWeapon(ctx, { x: p.x - d.x * 8, y: p.y - d.y * 8 }, { x: p.x + d.x, y: p.y + d.y }, { x: p.x + d.x * 9, y: p.y + d.y * 9 }, O.pal); }
    } else if (p.kind === 'sword') {
      const d = { x: c, y: s }, wh = { x: p.x - d.x * 6, y: p.y - d.y * 6 };
      const WG = WEAPONS[p.owner.weapon]; p.owner.drawWeapon(ctx, wh, { x: wh.x + d.x * WG.mid, y: wh.y + d.y * WG.mid }, { x: wh.x + d.x * (WG.curve ? WG.mid + WG.tip * 0.95 : WG.tip), y: wh.y + d.y * (WG.curve ? WG.mid + WG.tip * 0.95 : WG.tip) }, p.owner.pal);
    } else if (p.kind === 'shield') {
      const sf = { x: s, y: -c }, su = { x: c, y: s }, scut = p.owner.shieldType === 'scutum';
      const ty = p.type || p.owner.baseShield; p.owner.drawShield(ctx, { x: p.x, y: p.y }, sf, su, p.owner.pal, ty, ...SHIELD_SIZE[ty]);
    }
  }
}
function dropGear(F) {
  const J = F.joints();
  if (!F.noWeapon && F.weapon !== 'fist' && F.weaponHand !== 'none') { F.noWeapon = true; props.push({ kind: 'sword', owner: F, x: J.wh.x, y: J.wh.y, vx: -F.face * rnd(0.6, 1.6), vy: -rnd(1.5, 3), a: rnd(0, 6), va: rnd(-0.3, 0.3), floor: GROUND + rnd(2, 8), face: F.face }); }
  if (!F.noShield && F.shieldType !== 'none' && !F.lost.s) { F.noShield = true; props.push({ kind: 'shield', owner: F, x: J.sha.x, y: J.sha.y, vx: -F.face * rnd(0.3, 1.2), vy: -rnd(1, 2), a: 0.2, va: rnd(-0.15, 0.15), floor: GROUND + rnd(-2, 4), face: F.face }); }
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
  // dövüşte kafası uçan rakip: gövde dizüstü çöker, kazanan selam verir
  headless: { name: 'KAFA UÇTU!', dist: 30, steps: [
    [0, 'salute', 0.12], [20, null, 0, (w, l) => { l.finPose = FP.kneel; l.finK = 0.12; fountain(l, 'neck', w.face * 0.2, -1, 120, 3); SFX.crowdBig(); }],
    [70, null, 0, (w, l) => { l.fallDir = 1; l.set('dead'); l.dead = true; SFX.thud(); }], [110, 'salute', 0.1]] },
  // KAFA KESME: yatay savuruş, kafa uçar, boyundan kan fışkırır
  behead: { name: 'BAŞ KESME!', dist: 34, steps: [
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
  impale: { name: 'SAPLAMA!', dist: 24, steps: [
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
  cleave: { name: 'MİĞFER YARILDI!', dist: 27, steps: [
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
// ============================================================
//  Bölüme özel infazlar
// ============================================================
const KN = [-12, -96, 88, 2];   // diz çökük bacaklar
const PK = (lean, su, sf, wu, wf, sw, hy = 0) => P(lean, su, sf, wu, wf, sw, KN[0], KN[1], KN[2], KN[3], hy);
Object.assign(FP, {
  kneelGrip: PK(14, 100, 70, 10, 5, 20), stagK: PK(-24, 30, 10, 20, 5, 20),
  iugW: P(6, 40, 70, 160, 176, 2, -22, -8, 24, 8, 1), iugA: P(30, 30, 60, 80, 30, 0, -26, -10, 28, 10, 3), iugPull: P(-8, 40, 70, 150, 170, 176, -22, -8, 24, 8, 1),
  smashW: P(-8, 170, 186, 20, 40, 60, -24, -10, 26, 10, 1), smashA: P(34, 70, 30, 20, 30, 60, -44, -20, 44, 16, 6),
  throwW: P(-18, 60, 90, 170, 200, 232, -32, -12, 30, 10, 2), throwA: P(30, 40, 70, 75, 60, 60, -46, -20, 46, 16, 4),
  grab: P(20, 95, 100, 95, 100, 120, -30, -12, 30, 10, 3), drag: P(-14, 100, 120, 70, 90, 120, -30, -10, 30, 10, 2), kick: P(-14, 60, 90, 30, 60, 120, -14, -6, 96, 92, 4),
  dragged: PK(-30, 150, 170, 20, 10, 20), flail: P(-10, 165, 195, 150, 185, 120, -20, -6, 22, 6, 0), flail2: P(14, 120, 150, 175, 205, 80, -26, -6, 18, 10, 2),
  seiza: PK(4, 30, 80, 30, 80, 0), sepDraw: PK(6, 62, 108, 62, 108, -80), sepRaise: PK(-8, 112, 150, 112, 150, -60), sepPlunge: PK(18, 40, 96, 40, 96, -96), sepCut: PK(26, 22, 70, 22, 70, -112), sepSlump: PK(50, 10, 20, 10, 20, -100),
  kaiW: P(-6, 0, 0, 176, 186, 200, -24, -10, 24, 8, 2),
  mordW: P(-14, 60, 90, 168, 192, 18, -30, -12, 30, 10, 3), mordA: P(32, 50, 80, 75, 60, 230, -46, -20, 46, 16, 5),
  miseW: PK(40, 40, 60, 150, 176, 0), miseA: PK(50, 40, 60, 70, 20, 0),
});
const headHit = (l, w, big) => { const J = l.joints(); bloodSpray(J.head.x, J.head.y, -w.face * 0.3, -1, true); if (big) fountain(l, 'head', -w.face * 0.2, -1, 90, 2.4); return J; };
Object.assign(FINISHERS, {
  // IUGULATIO: gladyatör geleneği — diz çöken rakip kazananın bacağını tutar, kılıç köprücük kemiğinden aşağı iner
  iugulatio: { name: 'IUGULATIO!', dist: 16, steps: [
    [0, 'iugW', 0.12, (w, l) => { l.finPose = FP.kneelGrip; l.finK = 0.1; }],
    [44, 'iugA', 0.85, (w, l) => {
      const J = l.joints(); slashMark(J.neck.x, J.neck.y - 3, 0.05, 1, true); bloodSpray(J.neck.x, J.neck.y, w.face * 0.2, -1, true);
      emitters.push({ owner: l, joint: 'neck', dx: -w.face * 0.15, dy: -1, t: 0, max: 130, rate: 3, spd: 3.8, spread: 0.15, pulse: true });
      game.slow(0.25, 60); game.feedback(1, msF(150), 0, [w]); game.flash = 0.45; game.zoomPunch = 0.25; w.swordBlood = 5;
      fxWorld.spawn(FX.critHit, { x: J.neck.x, y: GROUND, height: GROUND - J.neck.y, palette: PAL.blood, angle: -1.57, seed: 31 });
      SFX.play('g_stab', { vol: 1 }); SFX.flesh(true); SFX.ko(); SFX.crowdBig(); l.finPose = FP.stagK; l.finK = 0.3;
    }],
    [104, 'iugPull', 0.22, (w) => { const J = w.joints(); bloodSpray(J.tip.x, J.tip.y, 0, -1, false); SFX.play('cut', { vol: 0.8, rate: 1.2 }); }],
    [116, null, 0, (w, l) => { l.fallDir = 1; l.set('dead'); l.dead = true; }], [170, 'salute', 0.1]
  ], need: w => !w.noWeapon },
  // KALKAN KENARI: scutum havaya kalkar ve kenarıyla enseye iner
  shieldsmash: { name: 'KALKAN KENARI!', dist: 17, steps: [
    [0, 'smashW', 0.12], [38, 'smashA', 0.85, (w, l) => {
      const J = headHit(l, w, true); l.helmetless = true;
      props.push({ kind: 'helmet', owner: l, x: J.head.x, y: J.head.y - 4, vx: w.face * rnd(1.5, 2.5), vy: -rnd(2.5, 3.5), a: 0, va: w.face * 0.3, floor: GROUND - 2, face: l.face });
      SFX.play('g_skull', { vol: 1 }); SFX.play('g_slam', { vol: 0.8 }); SFX.ko(); SFX.crowdBig(); game.slow(0.25, 60); game.feedback(1, msF(160), w.face, [w]); game.flash = 0.55; game.zoomPunch = 0.3;
      fxWorld.spawn(FX.critHit, { x: J.head.x, y: GROUND, height: GROUND - J.head.y, palette: PAL.blood, angle: 1.3, seed: 12 });
      l.fallDir = 1; l.set('dead'); l.dead = true; l.rotV = 0.012;
    }], [120, 'salute', 0.1]
  ], need: w => w.shieldType !== 'none' && !w.noShield },
  // BALTA FIRLATMA: kazanan geri çekilir, baltayı döndürerek fırlatır, kafaya saplanır
  axethrow: { name: 'BALTA DARBESİ!', dist: 66, steps: [
    [0, 'throwW', 0.14], [36, 'throwA', 0.8, (w, l) => {
      const J = w.joints(); w.noWeapon = true;
      props.push({ kind: 'axeproj', owner: w, target: l, x: J.wh.x, y: J.wh.y - 6, vx: w.face * 6.5, vy: -0.9, a: 0, va: w.face * 0.55, floor: GROUND + 4, face: w.face, fly: true });
      SFX.play('g_axespin', { vol: 0.9 }); SFX.play('g_throw', { vol: 0.8 });
    }], [150, 'salute', 0.1]
  ], need: w => w.weapon === 'axe' && !w.noWeapon },
  // ŞENLİK ATEŞİ: kazanan rakibi saçından sürükler ve tekmeyle ateşe atar
  bonfire: { name: 'ATEŞE ATILDI!', dist: 12, steps: [
    [0, 'grab', 0.2], [24, 'drag', 0.15, (w, l, fn) => {
      const fires = game.hazards.filter(h => h.type === 'fire' && !h.temp); const fire = fires.sort((a, b) => Math.abs(a.x - l.x) - Math.abs(b.x - l.x))[0];
      fn.fire = fire; const side = Math.sign(fire.x - l.x) || 1; fn.side = side;
      w.noFace = true; w.face = -side; l.face = side * -1; l.finPose = FP.dragged; l.finK = 0.2; fn.drag = true;
      w.walkTo = () => fire.x - side * 50;
    }],
    [30, 'kick', 0.5, (w, l, fn) => { fn.drag = false; w.walkTo = null; w.face = fn.side; l.vx = fn.side * 6; fn.kicked = true; SFX.play('g_slam', { vol: 0.9 }); game.feedback(0.6, msF(80), fn.side, [w]); }, (w, l, fn) => Math.abs(w.x - (fn.fire.x - fn.side * 50)) < 3],
    [60, 'salute', 0.08, null, (w, l, fn) => fn.lit],
    [210, null, 0, (w, l) => { l.fallDir = pick([-1, 1]); l.set('dead'); l.dead = true; }], [250, 'salute', 0.1]
  ], need: () => game.hazards.some(h => h.type === 'fire' && !h.temp) },
  // SEPPUKU: yenilen samuray kendi karnını yarar, kazanan kaishakunin olarak başını alır
  seppuku: { name: 'SEPPUKU', dist: 30, steps: [
    [0, 'kaiW', 0.08, (w, l) => { l.finPose = FP.seiza; l.finK = 0.1; l.weapon = 'tanto'; l.noWeapon = false; l.shieldType = 'none'; if (l.lost.w) l.weaponHand = 's'; else l.weaponHand = 'w'; SFX.music(false); }],
    [40, null, 0, (w, l) => { l.finPose = FP.sepDraw; l.finK = 0.1; SFX.play('draw', { vol: 0.7, rate: 1.3 }); }],
    [84, null, 0, (w, l) => { l.finPose = FP.sepRaise; l.finK = 0.08; }],
    [126, null, 0, (w, l) => {
      l.finPose = FP.sepPlunge; l.finK = 0.6; const J = l.joints(), b = { x: J.hip.x + J.fw.x * 4 + J.u.x * 4, y: J.hip.y + J.fw.y * 4 + J.u.y * 4 };
      slashMark(b.x, b.y, 0, 1, false); bloodSpray(b.x, b.y, l.face, 0.2, false); SFX.play('g_stab', { vol: 1 }); game.feedback(0.6, msF(90), 0, [l]); game.flash = 0.25;
      emitters.push({ owner: l, joint: 'hip', dx: l.face, dy: -0.2, t: 0, max: 160, rate: 2, spd: 1.6, spread: 0.3, pulse: true }); SFX.play('crowdCheer', { vol: 0.35, rate: 0.7 });
    }],
    [166, null, 0, (w, l) => { l.finPose = FP.sepCut; l.finK = 0.04; const J = l.joints(); slashMark(J.hip.x, J.hip.y - 4, l.face, 0, true); SFX.play('g_dismember', { vol: 0.7, rate: 0.8 }); }],
    [214, null, 0, (w, l) => { l.finPose = FP.sepSlump; l.finK = 0.06; }],
    [236, 'behA', 0.75, (w, l) => FINISHERS.behead.steps[1][3](w, l)], [246, 'behF', 0.3],
    [300, null, 0, (w, l) => { l.fallDir = 1; l.set('dead'); l.dead = true; }], [340, 'salute', 0.1]
  ], need: () => true },
  // MORDHAU: kılıç bıçağından tutulur, çapraz siperle miğfer iki kez ezilir
  mordhau: { name: 'MORDHAU!', dist: 20, steps: [
    [0, 'mordW', 0.12], [36, 'mordA', 0.85, (w, l) => { l.dent = 2; headHit(l, w, false); SFX.play('g_dent', { vol: 1 }); game.feedback(0.8, msF(100), w.face, [w, l]); game.flash = 0.3; l.finPose = FP.stagK; l.finK = 0.3; }],
    [72, 'mordW', 0.15, (w, l) => { l.finPose = FP.kneel; l.finK = 0.1; }],
    [104, 'mordA', 0.9, (w, l) => { l.dent = 4; headHit(l, w, true); SFX.play('g_skull', { vol: 1 }); SFX.ko(); SFX.crowdBig(); game.slow(0.25, 60); game.feedback(1, msF(160), w.face, [w]); game.flash = 0.55; game.zoomPunch = 0.3; l.fallDir = pick([-1, 1]); l.set('dead'); l.dead = true; }],
    [170, 'salute', 0.1]
  ], need: w => !w.noWeapon },
  // MISERICORDE: rakip yere serilir, şövalye üstüne çöker, hançeri vizör yarığından saplar
  misericorde: { name: 'MISERICORDE', dist: 18, steps: [
    [0, 'bash', 0.5], [8, 'bash', 0.5, (w, l) => { game.feedback(0.7, msF(90), w.face, [w, l]); SFX.clang(true); l.fallDir = -1; l.set('dead'); l.dead = true; l.vx = w.face * 2.5; }],
    [60, 'idle', 0.2, (w, l) => { w.walkTo = () => l.joints().head.x - w.face * 11; }],
    [100, 'miseW', 0.15, (w) => { w.walkTo = null; w.prevWeapon = w.weapon; w.weapon = 'dagger'; SFX.play('draw', { vol: 0.8, rate: 1.4 }); }],
    [134, 'miseA', 0.85, (w, l) => { const J = headHit(l, w, true); SFX.play('g_stab', { vol: 1 }); SFX.play('g_dent', { vol: 0.6, rate: 1.4 }); SFX.ko(); SFX.crowdBig(); game.slow(0.25, 50); game.feedback(1, msF(140), 0, [w]); game.flash = 0.4; game.zoomPunch = 0.25; w.swordBlood = 5; fxWorld.spawn(FX.critHit, { x: J.head.x, y: GROUND, height: 6, palette: PAL.blood, angle: -1.57, seed: 41 }); }],
    [160, 'miseW', 0.2], [176, 'miseA', 0.9, (w, l) => { headHit(l, w, false); SFX.play('g_stab', { vol: 0.8, rate: 1.1 }); }],
    [230, 'salute', 0.1, (w) => { w.weapon = w.prevWeapon || w.weapon; }]
  ], need: w => !w.noWeapon },
});
FINISHERS.behead.need = FINISHERS.impale.need = FINISHERS.cleave.need = FINISHERS.iai.need = w => !w.noWeapon;
FINISHERS.pin.need = w => !w.noWeapon;

function startFinisher(winner, loser) {
  if (winner.weaponHand === 'none') { winner.weaponHand = 's'; winner.noWeapon = false; }
  const ok = LV.def.fin.filter(k => FINISHERS[k] && (!FINISHERS[k].need || FINISHERS[k].need(winner, loser)));
  const type = loser.headless ? 'headless' : game.forceFin && ok.includes(game.forceFin) ? game.forceFin : (ok.length ? pick(ok) : 'behead'), F = FINISHERS[type];
  game.fin = { type, F, w: winner, l: loser, t: 0, step: 0, phase: 'kneel' };
  game.state = 'finish'; game.timer = 0; game.excite = 1;
  loser.set('fin'); loser.finPose = FP.kneel; loser.finK = 0.1; loser.vx = winner.face * 1.5; loser.burn = 0; loser.bleed = 0;
  winner.set('fin'); winner.finPose = winner.moves.idle; winner.finK = 0.2;
  dropGear(loser);
  SFX.crowdBig(); SFX.music(false);
  setTimeout(() => SFX.play('crowdCheer', { vol: 0.8, rate: 0.85 }), 900);
}
function updateFinisher() {
  const fn = game.fin, w = fn.w, l = fn.l, F = fn.F;
  fn.t++;
  if (fn.phase === 'kneel') {
    if (fn.t === 60) { l.finPose = FP.kneelUp; l.finK = 0.06; }
    const tx = l.x - w.face * F.dist;
    if (fn.t > 50) {
      const d = tx - w.x;
      if (Math.abs(d) > 1) { w.x += Math.sign(d) * Math.min(Math.abs(d), 1.1); w.walkAmp = Math.min(1, w.walkAmp + 0.2); w.walkPh += 0.2 * Math.sign(d) * w.face; }
      else if (fn.t > 110) { fn.phase = 'exec'; fn.t = 0; l.finPose = FP.kneel; l.finK = 0.15; }
    }
    return;
  }
  if (fn.phase === 'exec') {
    // "hold" adımı: koşul sağlanana kadar zaman çizelgesi bekler
    const cur = F.steps[fn.step];
    if (cur && cur[4] && fn.t >= cur[0] && !cur[4](w, l, fn)) fn.t = cur[0];
    while (fn.step < F.steps.length && fn.t >= F.steps[fn.step][0]) {
      const [, pose, k, ev, hold] = F.steps[fn.step];
      if (hold && !hold(w, l, fn)) break;
      if (pose) { w.finPose = pose === 'idle' ? w.moves.idle : FP[pose]; w.finK = k; if (w.state !== 'fin') w.set('fin'); }
      if (ev) ev(w, l, fn);
      fn.step++;
    }
    if (game.dash) { const D = game.dash; D.t++; const k = Math.min(1, D.t / 6); game.ghosts.push({ x: w.x, life: 22 }); w.x = D.from + (D.to - D.from) * (1 - (1 - k) ** 3); if (k >= 1) game.dash = null; }
    if (w.walkTo) { const tx = w.walkTo(), d = tx - w.x; if (Math.abs(d) > 1) { w.x += Math.sign(d) * (fn.drag ? 1.4 : 0.8); w.walkAmp = 1; w.walkPh += 0.2 * Math.sign(d) * w.face; } }
    if (fn.drag) { l.x = w.x - w.face * 12; if (game.tick % 6 === 0) dust(l.x, 2); if (game.tick % 20 === 0) stamp(l.x + rnd(-3, 3), GROUND + 2, pick(BLOODC), 3); }
    if (fn.type === 'bonfire' && fn.kicked && !fn.lit && Math.abs(l.x - fn.fire.x) < 16) {
      fn.lit = true; l.vx = 0; l.burn = 9999; l.finPose = FP.flail; l.finK = 0.3; fn.flailT = 0;
      SFX.play('g_burn', { vol: 1 }); SFX.play('fire', { vol: 0.6 }); SFX.crowdBig(); game.feedback(0.9, msF(120), 0, [w]); game.flash = 0.5; game.zoomPunch = 0.2;
      for (let i = 0; i < 40; i++) parts.push({ t: 's', x: l.x, y: GROUND - 10, px: l.x, py: GROUND - 10, vx: rnd(-3, 3), vy: -rnd(1, 4), c: pick(['#ffd34d', '#ff9a2e', '#ff5a1a']), life: R(rnd(20, 40)) });
    }
    if (fn.lit && !l.dead) { l.char = Math.min(1, l.char + 0.006); if (++fn.flailT % 14 === 0) { l.finPose = l.finPose === FP.flail ? FP.flail2 : FP.flail; l.x += rnd(-3, 3); } }
    if (fn.step >= F.steps.length && fn.t > F.steps[F.steps.length - 1][0] + 30 && fn.phase !== 'done') { fn.phase = 'done'; fn.t = 0; popup(LV.def.finNames[fn.type] || F.name, (w.x + l.x) / 2, GROUND - 78, '#ff5a3c'); }
    return;
  }
  if (fn.phase === 'done' && fn.t === 60) { petals(game.cam, 90); SFX.crowdBig(); }
  if (fn.phase === 'done' && fn.t > 170) {
    game.wins[w === player ? 0 : 1]++; if (game.mode === 'road') finishRoad(w === player); if (game.mode === 'career') finishCareer(w === player); game.state = 'end'; game.timer = 0; game.wave = 1; SFX.gong();
    if (w !== player) SFX.boo();
    l.burn = 0;
  }
}

// ============================================================
//  Savaş alanı etkileşimi: devrilen mangallar, kırılan fenerler, şenlik ateşleri, buz, duvara çarpma, yıldırım
// ============================================================
function setupHazards() {
  for (const hz of game.hazards || []) { if (hz.fx) hz.fx.stop(); if (hz.spill) hz.spill.stop(); }
  game.hazards = (LV.def.hazards || []).map(h => ({ ...h, up: true }));
  for (const hz of game.hazards) {
    if (hz.type === 'brazier') hz.fx = fxWorld.spawn(FX.brazier, { x: hz.x, y: GROUND + 4, seed: hz.x, light: 1 });
    if (hz.type === 'lantern') hz.fx = fxWorld.spawn(FX.candle, { x: hz.x, y: GROUND - 18, seed: hz.x, light: 1 });
    if (hz.type === 'fire') hz.fx = fxWorld.spawn(FX.campfire, { x: hz.x, y: GROUND + 6, seed: hz.x, light: 1.1 });
  }
}
function hazardBreak(hz, F, dir) {
  hz.up = false;
  if (hz.fx) { hz.fx.stop(); hz.fx = null; }
  if (hz.type === 'brazier') {
    // mangal devrilir: korlar kuma saçılır ve bir süre yanar
    hz.dir = dir; const sx = hz.x + dir * 22;
    hz.spill = fxWorld.spawn(FX.campfire, { x: sx, y: GROUND + 6, seed: 9, light: 0.9 });
    game.hazards.push({ type: 'fire', x: sx, w: 18, t: 720, fx: hz.spill, temp: true });
    for (let i = 0; i < 30; i++) parts.push({ t: 's', x: hz.x, y: GROUND - 24, px: hz.x, py: GROUND - 24, vx: dir * rnd(0.5, 3.5), vy: -rnd(0.5, 3), c: pick(['#ffd34d', '#ff9a2e', '#ff5a1a']), life: R(rnd(20, 40)) });
    SFX.play('clash', { vol: 0.9, rate: 0.6 }); SFX.play('g_burn', { vol: 0.8 }); F.ignite();
    popup('MANGAL DEVRİLDİ!', hz.x, GROUND - 70, '#ff9a2e');
  } else if (hz.type === 'lantern') {
    // taş fener paramparça olur
    for (let i = 0; i < 14; i++) props.push({ kind: 'stone', x: hz.x + rnd(-5, 5), y: GROUND - rnd(6, 34), vx: dir * rnd(0.4, 2.6), vy: -rnd(1, 3.5), a: rnd(0, 6), va: rnd(-0.3, 0.3), floor: GROUND + rnd(-2, 8), size: R(rnd(2, 5)), c: pick(['#5a5862', '#6a6872', '#4a4852', '#7a7882']) });
    dust(hz.x, 20); SFX.play('g_stone', { vol: 1 });
    F.hp = Math.max(0, F.hp - 8); F.set('stagger'); F.t = 12; popup('FENER KIRILDI!', hz.x, GROUND - 70, '#d8d0c0');
  }
  game.feedback(0.75, msF(90), dir, [F]); game.excite = Math.min(1, game.excite + 0.4); SFX.crowd(0.7);
  if (F.hp <= 0) game.ko(F === player ? enemy : player, F, { x: F.x, y: GROUND - 30 });
}
function wallSplat(F, side, opp) {
  F.hp = Math.max(0, F.hp - 5); F.set('hit'); F.stun = 28; F.hitPose = POSES.hitHigh; F.vx = -side * 1.4;
  game.feedback(0.75, msF(90), side, [F]); SFX.play('g_slam', { vol: 1 }); SFX.play('fall', { vol: 0.7, rate: 0.8 });
  const wx = side < 0 ? R(rnd(4, 12)) : R(WW - rnd(4, 12)), wy = R(GROUND - rnd(22, 40));
  for (let i = 0; i < 26; i++) { dcx.fillStyle = pick(BLOODC); const a = rnd(0, 6.28), r = rnd(0, 6); dcx.fillRect(R(wx + Math.cos(a) * r * 0.5), R(wy + Math.sin(a) * r), 1, 1); }
  for (let i = 0; i < 4; i++) { const x = wx + R(rnd(-3, 3)); for (let y = wy; y < wy + rnd(6, 16); y++) { dcx.fillStyle = '#7a0f0f'; dcx.fillRect(x, y, 1, 1); } }
  bloodSpray(side < 0 ? 16 : WW - 16, wy, -side, -0.3, false); dust(F.x, 10);
  popup('DUVARA!', F.x, GROUND - 74, '#ffd34d'); game.excite = Math.min(1, game.excite + 0.3);
  if (F.hp <= 0) game.ko(opp, F, { x: F.x, y: wy });
}
function updateHazards() {
  for (let i = game.hazards.length - 1; i >= 0; i--) { const hz = game.hazards[i]; if (hz.temp && --hz.t <= 0) { if (hz.fx) hz.fx.stop(); game.hazards.splice(i, 1); } }
  // kuşlar gökyüzünü geçer (pixelfx critters/bird)
  if (LV.def.birds && game.state !== 'select' && --game.birdT <= 0) {
    game.birdT = R(rnd(500, 1300)); const dir = Math.random() < 0.5 ? 1 : -1, n = R(rnd(1, 4));
    for (let i = 0; i < n; i++) { const fx = fxWeather.spawn(FX.bird, { x: dir > 0 ? -40 - i * 26 : W + 40 + i * 26, y: rnd(24, 80) + i * 6, palette: LV.def.birds, flip: dir < 0, seed: R(rnd(1, 99)) }); game.birds.push({ fx, vx: dir * rnd(1.1, 1.6) }); }
    if (LV.def.birdCall) SFX.play(LV.def.birdCall, { vol: 0.35 });
  }
  for (let i = game.birds.length - 1; i >= 0; i--) { const b = game.birds[i]; b.fx.options.x += b.vx; if (b.fx.options.x < -80 || b.fx.options.x > W + 80) { b.fx.stop(); game.birds.splice(i, 1); } }
  if (game.warning && --game.warning.t <= 0) { groundStrike(game.warning.x); game.warning = null; }
  if (game.bolt && --game.bolt.t <= 0) game.bolt = null;
}
function drawHazards() {
  if (game.warning) {
    ctx.fillStyle=game.tick%10<5?'#bcddfb77':'#fce8aa44';ctx.fillRect(game.warning.x-18,GROUND-4,36,7);
    text('!',game.warning.x,GROUND-75,3,'#c0e5ff');
  }
  for (const hz of game.hazards) {
    if (hz.type === 'brazier' && !hz.up) { // devrik mangal
      const d = hz.dir || 1, x = hz.x, y = GROUND + 2;
      seg(ctx, { x: x - d * 8, y }, { x: x + d * 6, y: y - 3 }, 2, '#2a2420'); seg(ctx, { x: x - d * 4, y: y + 2 }, { x: x + d * 8, y: y - 6 }, 2, '#2a2420');
      poly(ctx, [{ x: x + d * 8, y: y - 10 }, { x: x + d * 16, y: y - 2 }, { x: x + d * 12, y: y + 2 }, { x: x + d * 4, y: y - 6 }], '#3a3430');
    }
    if (hz.type === 'lantern') {
      const x = hz.x, b = GROUND + 4;
      if (hz.up) {
        ctx.fillStyle = '#4a4852'; ctx.fillRect(x - 8, b - 4, 16, 4); ctx.fillStyle = '#5a5862'; ctx.fillRect(x - 3, b - 20, 6, 16); ctx.fillRect(x - 7, b - 24, 14, 4);
        ctx.fillStyle = '#6a6872'; ctx.fillRect(x - 6, b - 36, 12, 12); ctx.fillStyle = '#2a1a14'; ctx.fillRect(x - 4, b - 33, 8, 7); ctx.fillStyle = '#8a8890'; ctx.fillRect(x - 6, b - 36, 2, 12);
        poly(ctx, [{ x: x - 11, y: b - 36 }, { x: x + 11, y: b - 36 }, { x: x + 4, y: b - 44 }, { x: x - 4, y: b - 44 }], '#4a4852'); dot(ctx, x, b - 45, 4, '#4a4852');
      } else { for (const [a, s] of [[-6, 6], [3, 5], [8, 4], [-2, 4]]) dot(ctx, x + a, b - 2, s, '#5a5862'); }
    }
  }
  if (game.bolt) { // yıldırım: zikzak kanal, mavi parıltı, beyaz çekirdek
    const B = game.bolt, k = B.t / 10;
    ctx.globalAlpha = k; for (let i = 1; i < B.pts.length; i++) seg(ctx, B.pts[i - 1], B.pts[i], 4, '#6a8aff'); for (let i = 1; i < B.pts.length; i++) seg(ctx, B.pts[i - 1], B.pts[i], 2, '#ffffff'); ctx.globalAlpha = 1;
  }
}
function groundStrike(x) {
  if (game.state !== 'fight') return;
  const pts = [];
  let px = x + rnd(-40, 40); for (let y = 0; y <= GROUND; y += 12) { pts.push({ x: px, y }); px += rnd(-9, 9) + (x - px) * 0.25; } pts.push({ x, y: GROUND });
  game.bolt = { x, t: 10, pts }; game.flash = 0.7; game.lightning = 1; game.feedback(0.9, 0, 0);
  SFX.play('thunder', { vol: 1, jitter: 0 }); sparks(x, GROUND - 2, 30, 0);
  fxWorld.spawn(FX.groundSlam, { x, y: GROUND + 2, seed: 4, palette: ['#04081a', '#0c1a4a', '#1e3a8a', '#4a7ad8', '#9ac4ff', '#e0f0ff', '#ffffff'] });
  for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), r = rnd(0, 12); dcx.fillStyle = pick(['#1a1a1e', '#2a2a30', '#121216']); dcx.fillRect(R(x + Math.cos(a) * r), R(GROUND + 2 + Math.sin(a) * r * 0.3), 1, 1); }
  for (const F of [player, enemy]) if (!F.dead && Math.abs(F.x - x) < 18) { F.hp = Math.max(0, F.hp - 12); F.ignite(); F.burn = 90; F.set('stagger'); F.t = 0; popup('YILDIRIM!', F.x, GROUND - 80, '#9fc4ff'); if (F.hp <= 0) game.ko(F === player ? enemy : player, F, { x: F.x, y: GROUND - 30 }); }
}

// ============================================================
//  Mekan detayı: arka planı zenginleştiren pişmiş (baked) pixel art katmanları
// ============================================================
function lightPool(g, x, y, rx, ry, col, k = 0.5) {
  for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) { const d = (xx * xx) / (rx * rx) + (yy * yy) / (ry * ry); if (d > 1) continue; if (bay(R(x + xx), R(y + yy)) < (1 - d) * k) { g.fillStyle = col; g.fillRect(R(x + xx), R(y + yy), 1, 1); } }
}
function endPillars(g, style) {
  for (const x0 of [0, WW - 16]) {
    if (style === 'marble') { g.fillStyle = '#d8ccb4'; g.fillRect(x0 + 2, 150, 12, 120); for (let x = x0 + 3; x < x0 + 14; x += 3) { g.fillStyle = '#b8ab92'; g.fillRect(x, 154, 1, 116); } g.fillStyle = '#efe6d2'; g.fillRect(x0, 146, 16, 6); g.fillRect(x0, 264, 16, 6); g.fillStyle = '#9a8e78'; g.fillRect(x0 + 2, 152, 12, 1); }
    if (style === 'palisade') for (let x = x0; x < x0 + 16; x += 4) { g.fillStyle = '#3a2a1e'; g.fillRect(x, 170, 4, 100); g.fillStyle = '#5a4430'; g.fillRect(x, 170, 1, 100); poly(g, [{ x, y: 170 }, { x: x + 4, y: 170 }, { x: x + 2, y: 162 }], '#3a2a1e'); g.fillStyle = '#e8f0fa'; g.fillRect(x, 168, 4, 2); }
    if (style === 'bamboo') for (let x = x0; x < x0 + 16; x += 4) { g.fillStyle = '#6a8a3a'; g.fillRect(x, 150, 3, 120); g.fillStyle = '#8aaa52'; g.fillRect(x, 150, 1, 120); for (let y = 160; y < 270; y += 18) { g.fillStyle = '#4a6a2a'; g.fillRect(x, y, 3, 1); } }
    if (style === 'stone') { g.fillStyle = '#4a4a52'; g.fillRect(x0, 140, 16, 130); for (let y = 140; y < 270; y += 8) { g.fillStyle = '#3a3a42'; g.fillRect(x0, y, 16, 1); g.fillRect(x0 + ((y / 8) % 2 ? 8 : 0), y, 1, 8); } g.fillStyle = '#6a6a74'; g.fillRect(x0, 140, 2, 130); for (let y = 160; y < 230; y += 3) { g.fillStyle = '#2a2a2e'; g.fillRect(x0 + 8, y, 1, 2); } }
  }
}
function romeDetail() {
  const g = LARENA.g;
  // silah rafları, amforalar, heykeller, aslan kafesi
  for (const rx of [96, 520]) { g.fillStyle = '#5a3a22'; g.fillRect(rx, 196, 30, 2); g.fillRect(rx, 210, 30, 2); g.fillRect(rx, 194, 2, 22); g.fillRect(rx + 28, 194, 2, 22); for (let i = 0; i < 4; i++) { const x = rx + 5 + i * 6; seg(g, { x, y: 214 }, { x, y: 180 }, 1, '#6a4a2a'); poly(g, [{ x: x - 1, y: 180 }, { x: x + 1, y: 180 }, { x, y: 175 }], '#b8c0c8'); } dot(g, rx + 15, 204, 9, '#7a2a22'); dot(g, rx + 15, 204, 3, '#c9a04a'); }
  for (const [ax, n] of [[250, 3], [470, 2]]) for (let i = 0; i < n; i++) { const x = ax + i * 9, y = 212; poly(g, [{ x: x - 3, y: y - 14 }, { x: x + 3, y: y - 14 }, { x: x + 4, y: y - 7 }, { x: x + 1, y }, { x: x - 1, y }, { x: x - 4, y: y - 7 }], '#a0522d'); g.fillStyle = '#c87040'; g.fillRect(x - 3, y - 12, 1, 5); g.fillStyle = '#7a3a1e'; g.fillRect(x - 2, y - 16, 4, 2); }
  for (const sx of [196, 524]) { g.fillStyle = '#e8dcc4'; g.fillRect(sx - 7, 176, 14, 12); g.fillStyle = '#c8bca4'; g.fillRect(sx - 7, 186, 14, 2); const C = '#f0e6d2', D = '#c4b8a0';
    dot(g, sx, 150, 6, C); seg(g, { x: sx, y: 153 }, { x: sx, y: 166 }, 5, C); seg(g, { x: sx - 1, y: 166 }, { x: sx - 3, y: 176 }, 2, C); seg(g, { x: sx + 1, y: 166 }, { x: sx + 3, y: 176 }, 2, D); seg(g, { x: sx + 2, y: 155 }, { x: sx + 7, y: 146 }, 2, C); seg(g, { x: sx + 7, y: 140 }, { x: sx + 7, y: 176 }, 1, D); dot(g, sx - 4, 160, 6, D); }
  { const cx = 640; g.fillStyle = '#1a1210'; g.fillRect(cx, 192, 34, 20); for (let x = cx; x <= cx + 34; x += 4) { g.fillStyle = '#4a3a2a'; g.fillRect(x, 190, 2, 22); } g.fillStyle = '#4a3a2a'; g.fillRect(cx, 190, 36, 2); g.fillStyle = '#e8b040'; g.fillRect(cx + 14, 200, 1, 1); g.fillRect(cx + 18, 200, 1, 1); }
  // eski kan lekeleri, kemikler, tekerlek izleri
  for (let i = 0; i < 8; i++) { const x = rnd(40, WW - 40), y = rnd(222, 266); for (let k = 0; k < 40; k++) { g.fillStyle = pick(['#7a4a34', '#8a5238', '#6a3e2c']); g.fillRect(R(x + rnd(-12, 12)), R(y + rnd(-2, 2)), 1, 1); } }
  for (const [x, y] of [[180, 252], [560, 236], [410, 266]]) { dot(g, x, y, 5, '#e8dcc4'); g.fillStyle = '#3a2a20'; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); seg(g, { x: x + 4, y: y + 1 }, { x: x + 12, y: y - 1 }, 1, '#e0d4bc'); }
  for (let x = 0; x < WW; x++) { const y = R(230 + Math.sin(x / 90) * 8); g.fillStyle = '#b8935c'; g.fillRect(x, y, 1, 1); g.fillRect(x, y + 6, 1, 1); }
  lightPool(g, 44, GROUND + 2, 40, 9, '#f0c070', 0.45); lightPool(g, 676, GROUND + 2, 40, 9, '#f0c070', 0.45);
  endPillars(g, 'marble');
}
function northDetail() {
  const g = LARENA.g;
  // kazıklar ve kafatasları, kurutma rafı, fıçılar, ölü ağaç
  for (const x of [92, 612]) { seg(g, { x, y: 206 }, { x, y: 170 }, 2, '#3a2a1e'); dot(g, x, 168, 6, '#e8e0d0'); g.fillStyle = '#1a1210'; g.fillRect(x - 2, 168, 1, 2); g.fillRect(x + 1, 168, 1, 2); g.fillRect(x - 1, 171, 3, 1); }
  { const x = 300; g.fillStyle = '#3a2a1e'; g.fillRect(x, 182, 2, 24); g.fillRect(x + 40, 182, 2, 24); g.fillRect(x, 182, 42, 2); for (let i = 0; i < 8; i++) { const fx = x + 4 + i * 5; g.fillStyle = '#8a9aa8'; g.fillRect(fx, 185, 2, 8); g.fillStyle = '#5a6a78'; g.fillRect(fx, 192, 2, 2); } }
  for (const [x, y] of [[420, 200], [432, 200], [426, 190]]) { g.fillStyle = '#4a3220'; g.fillRect(x - 5, y - 10, 10, 12); g.fillStyle = '#2a1c12'; g.fillRect(x - 5, y - 8, 10, 1); g.fillRect(x - 5, y - 2, 10, 1); g.fillStyle = '#e8f0fa'; g.fillRect(x - 5, y - 11, 10, 1); }
  seg(g, { x: 520, y: 206 }, { x: 524, y: 160 }, 3, '#1a1410'); seg(g, { x: 523, y: 176 }, { x: 538, y: 162 }, 2, '#1a1410'); seg(g, { x: 522, y: 184 }, { x: 508, y: 170 }, 1, '#1a1410'); g.fillStyle = '#e8f0fa'; g.fillRect(524, 159, 2, 1); g.fillRect(536, 161, 3, 1);
  // ayak izi yolları, donmuş otlar
  for (let i = 0; i < 60; i++) { const x = (i * 37) % WW, y = 222 + (i * 13) % 44; g.fillStyle = '#9fb0d0'; g.fillRect(x, y, 2, 1); g.fillRect(x + 4, y + 2, 2, 1); }
  for (let i = 0; i < 30; i++) { const x = rnd(20, WW - 20), y = rnd(214, 268); for (let k = 0; k < 4; k++) seg(g, { x, y }, { x: x + rnd(-3, 3), y: y - rnd(3, 6) }, 1, '#6a6a50'); }
  lightPool(g, 50, GROUND + 4, 46, 10, '#ffb060', 0.5); lightPool(g, 670, GROUND + 4, 46, 10, '#ffb060', 0.5);
  lightPool(g, 150, 210, 40, 8, '#ffb060', 0.4); lightPool(g, 570, 210, 40, 8, '#ffb060', 0.4);
  endPillars(g, 'palisade');
}
function japanDetail() {
  const g = LARENA.g;
  // taiko davulu, kılıç standı, bambu çit, bonsai
  { const x = 270, y = 212; g.fillStyle = '#3a2016'; g.fillRect(x - 12, y - 4, 2, 4); g.fillRect(x + 10, y - 4, 2, 4); dot(g, x, y - 14, 22, '#6a2a1a'); dot(g, x, y - 14, 18, '#8a3a22'); g.fillStyle = '#e8dcc0'; g.fillRect(x - 2, y - 24, 4, 20); for (let k = -8; k <= 8; k += 4) { g.fillStyle = '#c8a040'; g.fillRect(x + k, y - 24, 1, 1); g.fillRect(x + k, y - 4, 1, 1); } }
  { const x = 470, y = 212; g.fillStyle = '#2a1a14'; g.fillRect(x - 10, y - 4, 20, 4); g.fillRect(x - 8, y - 22, 2, 18); g.fillRect(x + 6, y - 22, 2, 18); for (let i = 0; i < 2; i++) { seg(g, { x: x - 12, y: y - 18 + i * 6 }, { x: x + 14, y: y - 20 + i * 6 }, 1, '#141014'); g.fillStyle = '#c8a040'; g.fillRect(x - 4, y - 19 + i * 6, 1, 1); } }
  for (let x = 340; x < 420; x += 3) { g.fillStyle = '#7a9a4a'; g.fillRect(x, 196, 2, 16); g.fillStyle = '#5a7a3a'; g.fillRect(x, 202, 2, 1); } seg(g, { x: 338, y: 200 }, { x: 420, y: 200 }, 1, '#3a2a1a');
  { const x = 600, y = 212; g.fillStyle = '#5a3a2a'; g.fillRect(x - 6, y - 5, 12, 5); seg(g, { x, y: y - 5 }, { x: x - 3, y: y - 14 }, 2, '#3a2a1e'); seg(g, { x: x - 3, y: y - 14 }, { x: x + 5, y: y - 20 }, 1, '#3a2a1e'); for (const [a, b] of [[-6, -15], [2, -21], [6, -18]]) dot(g, x + a, y + b, 6, '#3a5a2a'); }
  // düşmüş yapraklar, çakılda tırmık halkaları
  for (let i = 0; i < 260; i++) { g.fillStyle = pick(['#f4a6c0', '#e87ea0', '#ffc8dc']); g.fillRect(R(rnd(0, WW)), R(rnd(214, 268)), 2, 1); }
  for (const [x, y] of [[90, 250], [600, 236], [360, 264]]) for (let r = 16; r < 30; r += 4) for (let a = 0; a < 6.28; a += 0.08) { g.fillStyle = '#e8e2d6'; g.fillRect(R(x + Math.cos(a) * r), R(y + Math.sin(a) * r * 0.3), 1, 1); }
  lightPool(g, 40, GROUND + 4, 30, 7, '#ffd890', 0.45); lightPool(g, 680, GROUND + 4, 30, 7, '#ffd890', 0.45);
  endPillars(g, 'bamboo');
}
function teutonDetail() {
  const g = LARENA.g;
  // saman arabası, fıçılar, zırh askısı, kuyu
  { const x = 90, y = 212; g.fillStyle = '#4a3220'; g.fillRect(x - 20, y - 14, 40, 6); dot(g, x - 12, y - 4, 10, '#2a1c12'); dot(g, x - 12, y - 4, 6, '#4a3220'); dot(g, x + 12, y - 4, 10, '#2a1c12'); dot(g, x + 12, y - 4, 6, '#4a3220'); for (let i = 0; i < 60; i++) { g.fillStyle = pick(['#c8a858', '#a88a40', '#e0c070']); g.fillRect(R(x + rnd(-18, 18)), R(y - 16 - rnd(0, 12) * (1 - Math.abs(rnd(-1, 1)) * 0.3)), 2, 1); } seg(g, { x: x + 20, y: y - 10 }, { x: x + 34, y: y - 2 }, 1, '#4a3220'); }
  for (const [x, y] of [[250, 212], [262, 212], [256, 200]]) { g.fillStyle = '#4a3220'; g.fillRect(x - 5, y - 11, 10, 12); g.fillStyle = '#2a1c12'; g.fillRect(x - 5, y - 8, 10, 1); g.fillRect(x - 5, y - 3, 10, 1); g.fillStyle = '#6a5a4a'; g.fillRect(x - 5, y - 11, 10, 1); }
  { const x = 470, y = 212; seg(g, { x, y }, { x, y: y - 26 }, 1, '#3a2a1e'); seg(g, { x: x - 6, y: y - 20 }, { x: x + 6, y: y - 20 }, 1, '#3a2a1e'); g.fillStyle = '#8a909c'; g.fillRect(x - 4, y - 18, 8, 12); for (let i = 0; i < 6; i++) g.fillRect(x - 4 + (i % 2) * 4, y - 18 + i * 2, 1, 1); g.fillStyle = '#e8e4dc'; g.fillRect(x - 3, y - 17, 6, 9); g.fillStyle = '#141014'; g.fillRect(x - 1, y - 16, 2, 7); g.fillRect(x - 3, y - 13, 6, 2); g.fillStyle = '#b8c0cc'; g.fillRect(x - 4, y - 30, 8, 9); g.fillStyle = '#141014'; g.fillRect(x - 1, y - 27, 4, 1); }
  { const x = 610, y = 212; g.fillStyle = '#5a5a64'; g.fillRect(x - 12, y - 12, 24, 12); for (let i = 0; i < 6; i++) { g.fillStyle = '#4a4a52'; g.fillRect(x - 12 + i * 4, y - 12, 1, 12); } g.fillStyle = '#1a1a20'; g.fillRect(x - 10, y - 13, 20, 2); seg(g, { x: x - 11, y: y - 12 }, { x: x - 11, y: y - 32 }, 2, '#3a2a1e'); seg(g, { x: x + 11, y: y - 12 }, { x: x + 11, y: y - 32 }, 2, '#3a2a1e'); seg(g, { x: x - 13, y: y - 32 }, { x: x + 13, y: y - 32 }, 2, '#3a2a1e'); seg(g, { x, y: y - 32 }, { x, y: y - 20 }, 1, '#6a6a6a'); }
  // tekerlek izleri, kırık oklar, at nalı çamuru
  for (let x = 0; x < WW; x++) { for (const b of [228, 236]) { const y = R(b + Math.sin(x / 70) * 3); g.fillStyle = '#2a2420'; g.fillRect(x, y, 1, 1); } }
  for (let i = 0; i < 14; i++) { const x = rnd(30, WW - 30), y = rnd(216, 268), a = rnd(-0.4, 0.4); seg(g, { x, y }, { x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 2 }, 1, '#5a4636'); g.fillStyle = '#8a909c'; g.fillRect(R(x), R(y), 1, 1); }
  for (const x of [120, 360, 600]) lightPool(g, x, 214, 34, 10, '#ff9a40', 0.4);
  endPillars(g, 'stone');
}

const FIGHTERS_INIT = { murmillo: { name: 'MURMILLO', kind: 'murmillo', helm: 'murmillo', body: 'bare', legs: 'greave', manica: true, weapon: 'gladius', shield: 'scutum' }, thraex: { name: 'THRAEX', kind: 'thraex', helm: 'thraex', body: 'bare', legs: 'greave', manica: true, weapon: 'sica', shield: 'parma' } };
const keys = {}, pressed = {};
addEventListener('keydown', e => {
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (!keys[e.code]) pressed[e.code] = true; keys[e.code] = true; SFX.init();
});
addEventListener('keyup', e => { keys[e.code] = false; });
// menü girdisi: ok tuşları / WASD gezinti, Enter-Space seçim, Esc geri; fare ui.js içinde
const uiIn = { enter: false, nav: null, back: false };
const NAVK = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => {
  if (game.cr?.typing) return;
  if (e.repeat && !NAVK[e.code]) return;
  if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') uiIn.enter = true;
  else if (e.code === 'Escape' || e.code === 'Backspace') uiIn.back = true;
  else if (NAVK[e.code]) uiIn.nav = NAVK[e.code];
});
const ui = makeUI({ canvas: cv, W, H });
// tıklama, Enter ile ilerleyen ekranlarda Enter sayılır
const CLICK_ENTER = ['story', 'complete', 'class', 'intro'];
for (const ev of ['pointerdown', 'touchstart', 'click']) addEventListener(ev, () => SFX.init(), { passive: true });
cv.addEventListener('mousedown', () => { if (!game.paused && (CLICK_ENTER.includes(game.state) || (game.state === 'end' && game.mode !== 'career'))) pressed.Enter = true; });
const inp = makeInput({ keys, pressed }), trig = makeTriggers();
const padOf = F => F === player ? 0 : (game.mode === 'versus' ? 1 : 0);
function rumble(F, s, w, ms) { if (!inp.rumbleOn) return; if (F === enemy && game.mode !== 'versus') { s *= .45; w *= .45; } const i = padOf(F); if (i === 0 && trig.dev && trig.rumble(s, w, ms)) return; inp.rumble(i, s, w, ms); }
trig.auto();
const isDS = () => inp.pads.some(g => /dualsense|054c|wireless controller/i.test(g.id));
const any = (...c) => c.some(k => keys[k]);
const tap = (...c) => c.some(k => pressed[k]);

const player = new Fighter('MURMILLO', 'murmillo', 'gladius', 'scutum');
const enemy = new Fighter('THRAEX', 'thraex', 'sica', 'parma');

const ai = new AI();

const game = {
  difficulty: savedDifficulty(),
  selectDifficulty() {
    const delta = Number(tap('ArrowRight','KeyD')) - Number(tap('ArrowLeft','KeyA'));
    if (!delta) return;
    const n = difficulties.length;
    this.difficulty = difficulties[(difficulties.indexOf(this.difficulty)+delta+n)%n];
    try { localStorage.setItem(difficultyKey,this.difficulty.id); } catch {}
    SFX.blip();
  },
  deeds: { severs: 0, heads: 0, shields: 0 }, menus: {},
  mode: 'quick', paused: false, list: false, unlocked: [], classIndex: 0,
  state: 'title', tick: 0, timer: 0, round: 1, wins: [0, 0], hitstop: 0, shake: 0, timeScale: 1, excite: 0, pools: [], winner: null,
  hazards: [], birds: [], birdT: 300, bolt: null,
  cam: 0, camT: 0, lb: 22, music: false, sel: 0, events: [], lightning: 0, dash: null, ghosts: [],
  strike() { strikeLightning(); }, slowT: 0, zoom: 1, zoomPunch: 0, fin: null,
  slow(s, n) { this.timeScale = s; this.slowT = n; }, trauma: 0, kick: 0, flash: 0, frozen: 0, frozenWho: [], wave: 0,
  // opengame game-feel: tek feedback(tier) noktası — kamera travması (sarsıntı = travma²), yönlü tepme, aktöre özel donma
  feedback(trauma, stopFrames = 0, dir = 0, who = null) {
    this.trauma = Math.min(1, this.trauma + trauma * TUNE.shakeScale * 0.8);
    this.kick += dir * TUNE.kick * trauma;
    if (stopFrames > 0) { this.frozen = Math.max(this.frozen, stopFrames); this.frozenWho = who || [player, enemy]; }
  },
  newMatch() { this.deeds = { severs: 0, heads: 0, shields: 0 }; this.paused = this.list = false; this.frozen = 0; setupHazards(); this.dash = null; this.ghosts = []; this.round = 1; this.wins = [0, 0]; dcx.clearRect(0, 0, WW, H); props.length = 0; this.pools = []; player.swordBlood = enemy.swordBlood = 0; this.newRound(); },
  newRound() {
    this.lock = null;
    if (this.mode === 'quick' || this.mode === 'versus') rollQuick();
    this.ready = false;
    player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); ai.reset(this.round); parts.length = 0; popups.length = 0; emitters.length = 0; slashes.length = 0; for (let i = props.length - 1; i >= 0; i--) if (!(props[i].rest && (props[i].kind === 'arm' || props[i].kind === 'leg' || props[i].kind === 'stone' || props[i].kind === 'head'))) props.splice(i, 1); for (const p of props) p.weapon = false; this.fin = null; this.warning = this.bolt = null; SFX.music(true);
    LV.def.reset?.();
    rollWeather(this.round === 1);
    if (this.mode === 'practice') { player.x = WEAPONS[player.weapon].shaft ? 315 : WEAPONS[player.weapon].free ? 337 : 330; enemy.x = 361; }
    this.favor = this.boost = 0;
    if (this.match) {
      const m = this.match;
      enemy.stats = {...enemy.moves.stats, speed:enemy.moves.stats.speed * [.76,.9,1,1.08][m.rank],
        dmg:enemy.moves.stats.dmg * (m.final ? 1.32 : [.7,.85,1,1.1][m.rank])};
    }
    this.state = 'intro'; this.timer = 0; this.timeScale = 1; this.wave = 0; SFX.horn(); fxWorld.list = fxWorld.list.filter(fx => fx.meta.loop);
    this.cam = this.round % 2 ? 0 : WW - W; // kamera arenayı tarayarak gelir
    if (!this.music) { this.music = true; SFX.music(true); }
  },
  ko(winner, loser, pt) {
    if (loser.lastBreath && !loser.dead) { loser.lastBreath = false; loser.hp = 1; loser.set('stagger'); loser.t = 0; popup('SON NEFES!', loser.x, GROUND - 84, '#ffd34d'); this.flash = .3; SFX.play('perfect'); return; }
    if (this.mode === 'practice') { loser.reset(loser === enemy ? 361 : 330, loser === enemy ? -1 : 1); return; }
    const final = this.mode === 'road' || this.wins[winner === player ? 0 : 1] + 1 >= 2;
    bloodSpray(pt.x, pt.y, winner.face, -0.3, true); bloodSpray(pt.x, pt.y, winner.face, 0.4, true);
    if (final) {
      // maçı bitiren darbe: diz çöktür ve infaz
      this.feedback(1, msF(TUNE.hitstopKoMs), winner.face, [winner, loser]); this.flash = 0.5; this.excite = 1; this.slow(0.35, 50);
      fxWorld.spawn(FX.critHit, { x: pt.x, y: GROUND, height: GROUND - pt.y, palette: PAL.blood, flip: winner.face < 0, seed: 7 });
      SFX.ko(); rumble(loser, 1, 1, 700); rumble(winner, .6, .6, 400);
      this.state = 'killcam'; this.kc = { w: winner, l: loser, t: 0, pt }; this.timeScale = 0.2; this.slowT = 80; loser.set('hit'); loser.stun = 999; return;
    }
    loser.dead = true; loser.set('dying'); loser.fallDir = pick([-1, 1]); loser.vx = winner.face * 2.4;
    this.state = 'ko'; this.timer = 0; this.timeScale = 0.35; this.winner = winner; this.excite = 1; this.wave = 1;
    this.feedback(1, msF(TUNE.hitstopKoMs), winner.face, [winner, loser]); this.flash = 0.5;
    fxWorld.spawn(FX.critHit, { x: pt.x, y: GROUND, height: GROUND - pt.y, palette: PAL.blood, flip: winner.face < 0, seed: 7 });
    SFX.ko(); SFX.crowd(1); if (winner !== player) setTimeout(() => SFX.boo(), 900);
  },
  step() {
    inp.versus = this.mode === 'versus'; inp.poll();
    { const M = inp.menu, fighting = ['fight', 'tilt'].includes(this.state) && !this.paused;
      if (M.pause) pressed.Escape = true;
      if ((M.enter || M.pause || M.nav || M.back) && !SFX.ready()) SFX.init();
      if (!fighting) { if (M.enter) { uiIn.enter = true; pressed.Enter = true; } if (M.back) uiIn.back = true;
        if (M.nav) { uiIn.nav = M.nav; pressed[M.nav[1] < 0 ? 'ArrowUp' : M.nav[1] > 0 ? 'ArrowDown' : M.nav[0] < 0 ? 'ArrowLeft' : 'ArrowRight'] = true; } } }
    if (this.paused) {
      if (tap('KeyH')) this.list = !this.list;
      if (tap('Escape','KeyP')) { if (this.list) this.list = false; else this.paused = false; }
      if (tap('KeyQ')) goHome();
      return;
    }
    if (tap('Escape','KeyP')) {
      if (['fight','intro','tilt'].includes(this.state)) this.paused = true;
      else if (!['ko','finish'].includes(this.state) && !MENU_STATES.includes(this.state) && !(this.state === 'end' && this.mode === 'career')) { if (this.mode === 'career' && game.career) enterCamp(); else goHome(); }
      return;
    }
    this.tick++;
    this.updateCam();
    if (this.state === 'class') {
      const pool = Object.keys(FIGHTERS);
      this.classIndex = (this.classIndex + (+tap('KeyD','ArrowRight')) - (+tap('KeyA','ArrowLeft')) + pool.length) % pool.length;
      player.configure(FIGHTERS[pool[this.classIndex]]);
      if (tap('Enter')) {
        if (this.mode === 'road') { road.last = player.kind; beginRoad(); }
        else this.newMatch();
      }
      this.idleAnim(); return;
    }
    if (this.state === 'complete') { if (tap('Enter')) goHome(); return; }
    if (this.state === 'story') { stepStory(); this.idleAnim(); this.tickEvents(); return; }
    if (MENU_STATES.includes(this.state)) { this.idleAnim(); this.tickEvents(); return; }
    if (this.state === 'end' && this.mode === 'career') { if (this.timer % 40 === 0) petals(this.cam, 8); this.timer++; updateParts(); updateGore(); return; }
    if (this.state === 'select') {
      if (this.selGuard > 0) { this.selGuard--; for (const k of ['Enter', 'Space', 'KeyJ']) delete pressed[k]; }
      let s = this.sel, n=LEVEL_ORDER.length;
      if (tap('KeyA','ArrowLeft')) s=(s+n-1)%n;
      if (tap('KeyD','ArrowRight')) s=(s+1)%n;
      if (tap('ArrowUp','KeyW') && s-6>=0) s-=6;
      if (tap('ArrowDown','KeyS') && s+6<n) s+=6;
      LEVEL_ORDER.forEach((id,i)=>{if(tap('Digit'+((i+1)%10))) s=i;});
      if (this.pendingSel != null) { s = this.pendingSel; this.pendingSel = null; }
      if (s !== this.sel) { this.sel = s; useLevel(LEVEL_ORDER[s]); dcx.clearRect(0, 0, WW, H); player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); SFX.blip(); }
      if (tap('Enter', 'KeyJ', 'Space')) { SFX.start();
        if (this.mode === 'practice') { this.state = 'class'; this.classIndex = Object.keys(FIGHTERS).indexOf(LV.def.p); }
        else this.newMatch(); }
      this.idleAnim(); this.tickEvents(); return;
    }
    if (this.state === 'end' && this.mode === 'road') {
      if (tap('Enter')) afterRoad();
      return;
    }
    if (tap('KeyR')) { this.newMatch(); return; }
    this.timer++;
    if (this.slowT > 0) this.slowT--; else if (this.state !== 'ko' && this.timeScale < 1) this.timeScale = Math.min(1, this.timeScale + 0.03);
    if (this.state === 'killcam') { const K = this.kc; K.t++; K.w.update({}, K.l); K.l.update({}, K.w); updateParts(); updateGore(); this.tickEvents(); if (K.t > 46) { this.timeScale = 0.6; startFinisher(K.w, K.l); } return; }
    if (this.state === 'finish') { updateFinisher(); player.update({}, enemy); enemy.update({}, player); updateParts(); updateGore(); this.tickEvents(); this.excite = Math.max(0.6, this.excite - 0.002); return; }
    if (this.state === 'intro' && (this.mode === 'road' || (this.mode === 'career' && this.round === 1)) && !this.ready) { if (tap('Enter', 'KeyJ', 'Space')) { this.ready = true; this.timer = 196; } else if (this.timer > 150) this.timer = 150; }
    if (this.state === 'intro' && this.timer > (this.mode === 'road' || this.mode === 'career' ? 235 : 200)) {
      if (LV.def.ride && this.mode !== 'practice') {this.state='tilt';this.timer=1;}
      else this.state='fight';
      SFX.fight(); SFX.crowd(.25);
    }
    if (this.state === 'tilt') { LV.def.ride(this.timer,tap);updateParts();this.tickEvents();return; }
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
    if (this.state === 'end') { if (tap('Enter')) { this.fin=null; this.state = 'select'; props.length = 0; emitters.length = 0; player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); SFX.music(false); return; } if (this.timer % 40 === 0) petals(this.cam, 8); }
    const pin = inp.fighter(0);
    // aktöre özel donma: sadece çarpışan dövüşçüler durur, parçacıklar/kalabalık/efektler akmaya devam eder
    if (!this.frozen && this.state === 'fight') { LV.def.update?.(pin); if (this.state !== 'fight') return; }
    const ein = this.frozen || this.mode === 'practice' ? {} : this.mode === 'versus' ? inp.fighter(1) : aiExtras(ai.input(enemy, player), enemy, player);
    if (this.lock && this.state === 'fight') { updateLock(pin, ein); player.update({}, enemy); enemy.update({}, player); updateParts(); updateGore(); this.tickEvents(); return; }
    if (this.state === 'fight') { updateTriggers(); playerExtras(player, pin, enemy); playerExtras(enemy, ein, player); }
    if (this.frozen > 0) {
      this.frozen--;
      player.queue(pin); if (this.mode === 'versus') enemy.queue(ein);
    } else { player.update(pin, enemy); enemy.update(ein, player); }
    if (this.boost > 0) this.boost--;
    if (this.mode === 'practice') {
      enemy.x = 361; enemy.vx = 0; enemy.hp = 100; enemy.bleed = enemy.burn = 0;
    }
    if (!player.dead && !enemy.dead) {
      const d = enemy.x - player.x, min = 19;
      if (Math.abs(d) < min) { const push = (min - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); player.x -= push; enemy.x += push;
        const shift = Math.max(0,16-Math.min(player.x,enemy.x)) - Math.max(0,Math.max(player.x,enemy.x)-(WW-16));
        player.x += shift; enemy.x += shift; }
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
    if (CAMP_STATES.includes(this.state)) target = clamp(player.x - (this.state === 'create' ? 110 : 150), 0, WW - W);
    const k = this.state === 'intro' && this.timer < 110 ? 0.025 : (this.state === 'title' || this.state === 'select') ? 1 : 0.08;
    this.cam += (target - this.cam) * k;
    const zT = this.state === 'finish' ? 1.7 + this.zoomPunch : this.state === 'killcam' ? 2.1 : 1; this.zoom += (zT - this.zoom) * (this.state === 'finish' ? 0.05 : this.state === 'killcam' ? 0.18 : 0.1); this.zoomPunch *= 0.9;
    const lbT = this.state === 'killcam' ? 34 : this.state === 'fight' || this.state === 'tilt' || this.state === 'title' || this.state === 'select' || CAMP_STATES.includes(this.state) ? 0 : 22;
    this.lb += (lbT - this.lb) * 0.08;
  },
  tickEvents() { tickWeather(); tickLife(); updateHazards(); this.lightning *= 0.86; for (const e of this.events) if (--e.t <= 0) { e.fn(); e.t = R(rnd(e.every[0], e.every[1])); } },
  idleAnim() { player.update({}, enemy); enemy.update({}, player); updateParts(); updateGore(); }
};

// ============================================================
//  Çizim
// ============================================================
const [sil, sg] = mkCanvas(W, H);
function updateHelp() {
  const h = document.getElementById('help'); if (!h) return;
  h.innerHTML = lang() === 'en'
    ? '<b>A / D</b> move &nbsp; <b>W / S</b> jump / crouch &nbsp; <b>J</b> light &nbsp; <b>K</b> heavy &nbsp; <b>I</b> special &nbsp; <b>L</b> (hold) block &nbsp; <b>Space</b> evade &nbsp; <b>U</b> realm action &nbsp; <b>Esc</b> pause &middot; <b>H</b> move list &nbsp; <b>M</b> sound &nbsp; <b>G</b> language<br>Menus work with the arrow keys or the mouse. After a hit, press J on green to chain. Press too early and the chain breaks. Vary your strikes: repeating the same move weakens it.<br><span style="opacity:.6">Effects: pixelfx &middot; Sounds: earshot + sfxwright &middot; Game feel: opengame</span>'
    : '<b>A / D</b> hareket &nbsp; <b>W / S</b> zıpla / eğil &nbsp; <b>J</b> hafif &nbsp; <b>K</b> ağır &nbsp; <b>I</b> özel &nbsp; <b>L</b> (basılı) kalkan &nbsp; <b>Space</b> kaçış &nbsp; <b>U</b> diyar tekniği &nbsp; <b>Esc</b> duraklat &middot; <b>H</b> hamle listesi &nbsp; <b>M</b> ses &nbsp; <b>G</b> dil<br>Menüler yön tuşları ya da fareyle kullanılır. İsabetten sonra yeşilde J ile zincir kur. Erken basarsan zincir kopar. Vuruşlarını çeşitlendir: aynı hamleyi tekrarlamak onu zayıflatır.<br><span style="opacity:.6">Efektler: pixelfx &middot; Sesler: earshot + sfxwright &middot; Oyun hissi: opengame</span>';
  document.title = lang() === 'en' ? 'LAST GRAIN: Until the Last Grain Falls' : 'LAST GRAIN: Son Tane Düşene Kadar';
  document.documentElement.lang = lang();
}
updateHelp();
function goHome() {
  game.match = null; game.paused = game.list = false; game.state = 'title'; game.mode = 'quick'; game.timeScale = 1;
  game.fin = null; game.zoom = 1; props.length = emitters.length = 0;
  useLevel(LEVEL_ORDER[game.sel]); player.reset(300,1); enemy.reset(420,-1); SFX.music(false);
}
function panel(x,y,w,h) {
  ctx.fillStyle = '#07050af2'; ctx.fillRect(x,y,w,h);
  const g = ctx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'rgba(60,10,10,.22)'); g.addColorStop(.5,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(40,6,6,.3)'); ctx.fillStyle = g; ctx.fillRect(x,y,w,h);
  ctx.fillStyle = '#3a2a24'; ctx.fillRect(x,y,w,1); ctx.fillRect(x,y+h-1,w,1); ctx.fillRect(x,y,1,h); ctx.fillRect(x+w-1,y,1,h);
  ctx.fillStyle = '#6a1a14'; ctx.fillRect(x+2,y+2,w-4,1); ctx.fillRect(x+2,y+h-3,w-4,1);
  if (w > 40 && h > 16) for (const [rx,ry] of [[x+3,y+3],[x+w-5,y+3],[x+3,y+h-5],[x+w-5,y+h-5]]) { ctx.fillStyle = '#1a1214'; ctx.fillRect(rx,ry,2,2); ctx.fillStyle = '#8a7060'; ctx.fillRect(rx,ry,1,1); }
}
function center(s,y,sc=1,color='#f4e4c4') { text(s,W/2,y,sc,color,OUT,'c'); }
function drawDifficulty(y) {
  const d=game.difficulty;
  center('A / D     ZORLUK     < '+LT(d.name)+' >',y,2,d.color);
  center('Rakip hasarı %'+Math.round(d.damage*100)+'     Kombo '+TUNE.linkStartMs+' - '+linkEnd(player)+' ms',y+19);
}
function drawPause() {
  panel(26,12,428,246);
  center(game.list ? 'HAMLE LİSTESİ' : 'DURAKLATILDI',25,2,'#d8ccb4');
  if (!game.list) {
    center(player.name,52,2);
    menu('pause', [
      { label: 'DEVAM ET', act: () => { game.paused = false; } },
      { label: 'HAMLE LİSTESİ', act: () => { game.list = true; } },
      { label: 'ZORLUK', value: () => LT(game.difficulty.name), color: game.difficulty.color, change: d => stepDifficulty(d) },
      ...(game.mode === 'career' && game.career ? [{ label: 'KAMPA DÖN', act: () => { game.paused = false; enterCamp(); } }] : []),
      { label: 'ANA MENÜ', act: () => goHome() },
    ], 140, 78, 200, 20);
    return;
  }
  center(player.name+'   /   L BLOK   SON ANDA L SAVMA   BOŞLUK KAÇIŞ   W ZIPLA   S EĞİL',45);
  const all = player.moves.combos;
  all.forEach((c,i) => {
    const x=32+Math.floor(i/14)*142,y=58+(i%14)*11, col=available(c,player)?'#ffe4ab':'#827b7b';
    const command = {'B-J':'BLOK J','P-K':'SAVMA K','D-K':'KAÇIŞ K','Y-J':'YERDE J'}[c.input] || c.input.replace('^','W+').replace('v','S+').replace(/^y/,'DİP ');
    text(command,x,y,1,col); text(c.name,x+34,y,1,col);
    text(String(c.move.dmg),x+136,y,1,col,OUT,'r');
  });
  center('SAĞDAKİ SAYI HASAR    -    GRİ HAMLELER KİLİTLİ    -    O FIRLAT   T MEYDAN OKU',220);
  if (ui.enter || ui.mouse.click) { game.list = false; ui.enter = ui.mouse.click = false; }
  center('ESC   GERİ',243,1,'#ffcc6c');
}
function drawPractice() {
  panel(78,51,324,59);
  const age = player.contact == null ? -1 : game.tick - player.contact;
  const end = msF(linkEnd(player));
  const scale = 180 / Math.max(20,end+3);
  const label = age >= 0 && age < end+16 && !player.broken ? timing(age,[TUNE.linkStartMs,linkEnd(player)]) : player.verdict;
  center(player.history.join('  ') || 'J İLE BAŞLA',60);
  center(label || 'İSABETTEN SONRA TEKRAR BAS',76,2,label === 'KUSURSUZ'?'#7cf1bf':'#ffc784');
  ctx.fillStyle='#734733';ctx.fillRect(150,95,180,4);
  ctx.fillStyle='#62c598';ctx.fillRect(150+R(msF(TUNE.linkStartMs)*scale),95,R((end-msF(TUNE.linkStartMs)+1)*scale),4);
  ctx.fillStyle='#fff';ctx.fillRect(150+R(clamp(age*scale,0,180)),92,2,10);
}
function drawHUD() {
  LV.def.hud?.(center);
  if (game.mode === 'practice') drawPractice();
  else if (game.state === 'fight' && player.contact != null && !player.broken &&
      ['active','recover'].includes(player.state) && ['light','heavy','special'].some(k=>nextCombo(player,k))) {
    const age=game.tick-player.contact;
    if (age<=msF(linkEnd(player))) {
      const x=R(player.x-game.cam);
      ctx.fillStyle=OUT;ctx.fillRect(x-16,GROUND+8,32,5);
      ctx.fillStyle=age>=msF(TUNE.linkStartMs)?'#86f0c5':'#e2a959';
      ctx.fillRect(x-15,GROUND+9,R(30*(age+1)/(msF(linkEnd(player))+1)),3);
    }
  }
  if (LV.def.aiProfile.style === 'tempo' || game.match?.rank>=2 && LV.def.aiProfile.mix==='tempo') {
    center(game.boost ? 'HASAR +%18' : 'COŞKU',24,1,'#ffd579');
    ctx.fillStyle=OUT; ctx.fillRect(196,32,88,5);
    ctx.fillStyle='#ffc362'; ctx.fillRect(197,33,R(86*(game.boost ? game.boost/210 : game.favor/100)),3);
  }
  if (game.match?.boss) text('FAZ '+ai.phase,W-126,26,1,'#ffc256');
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
  text(player.name, 12, 25, 1, '#f3e2b0'); text(enemy.name + (game.mode === 'versus' ? '  P2' : ' - AI'), W - 12, 25, 1, '#f3e2b0', OUT, 'r'); if (game.mode === 'versus') text('P1', 12 + textW(LT(player.name), 1) + 6, 25, 1, '#97dfd1');
  // özel hareket ve durumlar
  for (const [F, x, al] of [[player, 12, 'l'], [enemy, W - 12, 'r']]) {
    const sp = F.moves.special, ready = F.cool <= 0;
    text((al === 'l' ? 'I  ' : '') + sp.name + (ready ? '' : '  ' + Math.ceil(F.cool / 60) + 'S'), x, 33, 1, ready ? '#ffd34d' : '#8a7a68', OUT, al);
    const tags = [F.disarmed && ['SİLAHSIZ','#ffe4ad'], F.tired && ['YORGUN', '#ff9050'], F.rage > 0 && ['ÖFKE', '#ff4a3a'], F.burn > 0 && ['YANIYOR', '#ff9a2e'], F.bleed > 0 && ['KANIYOR', '#d22a24'], F.slow > 0 && ['SAKAT', '#c8a070'], (F.lost.w || F.lost.s) && ['TEK KOL', '#ff7a6a'], F.guardBroken > 0 && ['KALKAN ACIK', '#ffd34d']].filter(Boolean);
    tags.forEach(([t, c], i) => text(t, al === 'l' ? x + i * 44 : x - i * 44, 41, 1, c, OUT, al));
  }
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = OUT; ctx.fillRect(W / 2 - 22 + i * 6, 10, 5, 5); ctx.fillRect(W / 2 + 11 + i * 6, 10, 5, 5);
    ctx.fillStyle = game.wins[0] > i ? '#ffd34d' : '#4a3a2c'; ctx.fillRect(W / 2 - 21 + i * 6, 11, 3, 3);
    ctx.fillStyle = game.wins[1] > i ? '#ffd34d' : '#4a3a2c'; ctx.fillRect(W / 2 + 12 + i * 6, 11, 3, 3);
  }
  text('VS', W / 2, 10, 1, '#c9b48d', OUT, 'c');
}
let uiState = '';
function render() { const sk = game.state + game.paused + game.list; if (sk !== uiState) { uiState = sk; uiIn.enter = uiIn.back = false; uiIn.nav = null; ui.mouse.click = false; } ui.begin(uiIn); uiIn.enter = false; uiIn.nav = null; uiIn.back = false; const before = game.state; renderScene(); drawWipe(); ui.end(); if (game.state !== before) { if (!['fight', 'tilt', 'ko', 'killcam', 'finish', 'lock'].includes(game.state)) wipe.t = 0; for (const k of ['Enter', 'NumpadEnter', 'Space', 'KeyJ']) delete pressed[k]; game.selGuard = 12; } }
function renderScene() {
  // travma tabanlı sarsıntı (Squirrel Eiserloh / opengame): genlik = travma², artı vuruş yönüne tepme
  const tr = game.trauma * game.trauma, sm = TUNE.shakeMax;
  const ox = R(rnd(-1, 1) * sm * tr + game.kick), oy = R(rnd(-1, 1) * sm * 0.7 * tr);
  game.trauma = Math.max(0, game.trauma - TUNE.traumaDecay / 60); game.kick *= 0.72;
  const cam = game.cam;
  ctx.save(); ctx.translate(ox, oy);
  if (LV.def.rock) { const a = LV.def.rock(); ctx.translate(W / 2, GROUND); ctx.rotate(a); ctx.scale(1.04, 1.04); ctx.translate(-W / 2, -GROUND); }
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
  drawHazards();
  LV.def.draw?.();
  drawLife();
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
  for (const F of [player, enemy]) if (F.ghost > 0) { ctx.globalAlpha = F.ghost / 20; const x0 = F.x; for (let i = 1; i <= 3; i++) { F.x = x0 - F.vx * i * 2.2; F.draw(); } F.x = x0; ctx.globalAlpha = 1; }
  for (let i = game.ghosts.length - 1; i >= 0; i--) { const gh = game.ghosts[i], w = game.fin && game.fin.w; if (--gh.life <= 0 || !w) { game.ghosts.splice(i, 1); continue; } const x0 = w.x; w.x = gh.x; ctx.globalAlpha = gh.life / 22 * 0.45; w.draw(); ctx.globalAlpha = 1; w.x = x0; }
  const fo = game.fin && game.fin.type === 'impale' ? [game.fin.l, game.fin.w] : order;
  for (const f of fo) f.draw();
  player.drawTrail(); enemy.drawTrail(); drawSlashes(); bladeFx(player); bladeFx(enemy);
  drawParts(false);
  LV.def.drawFront?.();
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
  if (game.wxDef?.tint) { const [tc, ta] = game.wxDef.tint; ctx.fillStyle = tc; ctx.globalAlpha = ta * (0.85 + Math.sin(game.tick * .02) * .15); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (game.wxDef?.dark) { ctx.fillStyle = '#0a0c18'; ctx.globalAlpha = game.wxDef.dark; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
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

  if (game.paused) { drawPause(); return; }
  if (CAREER_DRAW[game.state]) { CAREER_DRAW[game.state](); return; }
  if (game.state === 'end' && game.mode === 'career') { drawCareerResult(); return; }
  if (game.mode === 'career' && game.round === 1 && game.state === 'intro' && game.timer < 195) { drawCareerIntro(); return; }
  if (game.state === 'story') { drawStory(); return; }
  if (game.state === 'complete') {
    panel(38,66,404,116); center('KUM SAATİ KIRILDI',88,3,'#ffce64');
    center((road.heroes[road.last]?.medals.filter(m=>m==='Altın').length || 0)+' ALTIN MADALYA',123,2);
    center('ENTER   ANA MENÜ',154); return;
  }
  if (game.mode === 'road' && (game.state === 'end' || (game.state === 'intro' && game.timer < 195))) {
    drawRoad(game.state === 'end'); return;
  }
  if (game.state === 'class') {
    panel(60,46,360,116); center('SINIF SEÇ',60,2,'#ffcc6c'); center('<  '+player.name+'  >',88,3);
    const home = Object.values(LEVELS).find(d=>[d.p,d.e].includes(player.kind));
    center(home.name+'   /   '+(Object.keys(FIGHTERS).indexOf(player.kind)+1)+' - '+Object.keys(FIGHTERS).length,78,1,'#b4dccc');
    center(player.moves.special.name + (game.mode === 'road' ? '    /    '+(road.heroes[player.kind]?.step || 0)+' ZAFER' : ''),119); center('A / D   DEĞİŞTİR      ENTER   BAŞLA',139); return;
  }
  if (game.state === 'title') { drawTitle(); return; }
  if (game.state === 'select') { drawSelect(); return; }
  if (game.state === 'finish') { const fn = game.fin; if (fn.phase === 'kneel' && fn.t > 20 && fn.t < 120) { text(LV.def.chant[0], W / 2, 60, 5, '#e23a2a', '#2a0808', 'c'); text(LV.def.chant[1], W / 2, 98, 1, '#f3e2b0', OUT, 'c'); } return; }
  if (game.state !== 'intro' || game.timer > 110) drawHUD();
  drawLock();
  if (game.state === 'killcam') { text('SON DARBE', W / 2, 44, 3, '#ffd34d', OUT, 'c'); }
  drawWeatherNote();
  if (game.state === 'intro') {
    if (LV.def.ride && game.mode !== 'practice' && game.timer < 110) { panel(70,79,340,70);center('MIZRAK GEÇİŞİ',94,2);center('1 KALKAN    2 GÖĞÜS    3 KASK',118);center('AÇIK HEDEFİ SEÇ    YEŞİLDE J',133); }
    else if (game.timer < 110) { text('TUR ' + game.round, W / 2, 96, 4, '#f3e2b0', '#4a1a12', 'c'); text(LV.def.rounds[game.round - 1] || '', W / 2, 126, 1, '#e0b04e', OUT, 'c'); }
    if ((game.mode === 'quick' || game.mode === 'versus') && game.timer < 190 && player.bio) { drawBio(player, 8, 150, game.mode === 'versus' ? 'OYUNCU 1' : 'SEN'); drawBio(enemy, 252, 150, game.mode === 'versus' ? 'OYUNCU 2' : 'RAKİP'); }
    else text('DÖVÜŞ!', W / 2, 100, 5, '#ffd34d', '#7a1a12', 'c');
  }
  if (game.state === 'ko' && game.timer < 160) {
    const sc = game.timer < 6 ? 9 - game.timer / 2 : 6;
    text('K.O.', W / 2, 90, R(sc), '#e23a2a', '#2a0808', 'c');
  }
  if (game.state === 'end') {
    const won = game.wins[0] > game.wins[1];
    text(won ? 'ZAFER!' : 'YENİLDİN', W / 2, 90, 5, won ? '#ffd34d' : '#e23a2a', OUT, 'c');
    text(won ? LV.def.winMsg : LV.def.loseMsg, W / 2, 128, 1, '#f3e2b0', OUT, 'c');
    if ((game.tick >> 5) % 2) text('ENTER - BÖLÜM SEÇ', W / 2, 142, 1, '#ffffff', OUT, 'c');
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
  tanto: { mid: 3, tip: 8, curve: 0, reach: 20 }, dagger: { mid: 3, tip: 9, curve: 0, reach: 20 },
};
const LEG = legendKit({ dot, seg, limb, poly, polyOut }), LOOKS = LEG.LOOKS;
Object.assign(LEG.POOLS, LEGENDS2.POOLS); Object.assign(STORY.chapters, LEGENDS2.CHAPTERS); Object.assign(WHY, LEGENDS2.WHY); for (const [k, e] of Object.entries(LEGENDS2.ERAS)) addEra(k, e);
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
Object.assign(WEAPONS, LEG.WEAPONS);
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
    teaches:'Tempo ve dayanıklılık', intro:'Tribünleri kazanmak için vuruşlarını çeşitlendir.',
    aiProfile:{power:2, style:'tempo', pattern:['light','heavy','special'], mix:'guard'},
    unlock:['JI','Arena hamlesi','pierce',15],
    name: 'KOLEZYUM', sub: 'ROMA - GUN BATIMI', p: 'murmillo', e: 'thraex',
    build: [romeSky, romeFar, romeStands, romeArena, romeDetail, romeAwning, romeFore],
    hazards: [{ type: 'brazier', x: 44 }, { type: 'brazier', x: 676 }], birds: PAL.pigeon, birdCall: 'g_wings',
    fires: () => braziers.map(b => ({ mod: FX.brazier, x: b.x, y: b.y, o: { light: 0.8 } })),
    rays: { palette: PAL.sunset, flip: false, alpha: 1 }, weather: null, sky: null,
    grade: GRADE('#ffe6d6', '#fffaf2', '#f6e2d2'), shadow: { k: 0.9, s: 0.16, a: 0.45, c: '#2a1430' },
    audio: { loops: { crowd: 0.5, wind: 0.1, fire: 0.08 }, step: 'step', swing: 'swing', clash: 'clash', crowdRate: 1, music: 'rome' },
    chant: ['IUGULA!', 'IMPARATOR BASPARMAGINI ASAGI INDIRDI'], rounds: ['ILK KAN', 'IKINCI TUR', 'SON TUR'], loseMsg: 'THRAEX ARENAYI SELAMLIYOR', winMsg: 'KALABALIK ADINI HAYKIRIYOR',
    fin: ['behead', 'impale', 'iugulatio', 'shieldsmash'], finNames: { behead: 'BAŞ KESME!', impale: 'SAPLAMA!', iugulatio: 'IUGULATIO!', shieldsmash: 'KALKAN KENARI!' },
  },
  north: {
    teaches:'Kalkan kırma ve buz', intro:'Geçit nöbetçisini geri it. İleri K ile kalkanı yor.',
    aiProfile:{power:5, style:'guard', pattern:['heavy','special','heavy'], mix:'tempo'},
    unlock:['KI','Buz baltası','hook',16],
    name: 'KUZEY', sub: 'FIYORT - KUZEY ISIKLARI', p: 'viking', e: 'berserker',
    build: [northSky, northFar, northStand, northArena, northDetail, northAwn, northFore],
    hazards: [{type:'brazier',x:192},{type:'brazier',x:528},{ type: 'fire', x: 50, w: 15 }, { type: 'fire', x: 670, w: 15 }], ice: [[110, 18], [470, 26], [640, 14]], birds: ['#050408', '#0c0a10', '#16121c', '#221c2a', '#302838', '#403648', '#5a4c60'], birdCall: 'crow',
    fires: () => [{ mod: FX.campfire, x: 150, y: 207, o: { light: 1 } }, { mod: FX.campfire, x: 570, y: 207, o: { light: 1 } }],
    rays: { palette: ['#02040c', '#06102a', '#102a54', '#2a5a96', '#6a9ad0', '#c4e0fa', '#ffffff'], flip: true, alpha: 0.55 },
    weather: { mod: FX.snow, palette: null }, sky: { mod: FX.aurora }, footprints: '#9aaccc', breath: true,
    grade: GRADE('#b8c6f0', '#e2e8fa', '#c6d0ea'), shadow: { k: -0.7, s: 0.14, a: 0.4, c: '#060c22' },
    audio: { loops: { crowd: 0.22, mountain: 0.45, bigfire: 0.14 }, step: 'snowstep', swing: 'whoosh', clash: 'axewood', crowdRate: 0.78, music: 'north' },
    events: [{ every: [900, 1600], fn: () => SFX.play('wolf', { vol: 0.5, jitter: 0.1 }) }, { every: [1200, 2400], fn: () => SFX.play('icecrack', { vol: 0.35 }) }],
    chant: ['VALHALLA!', 'ODIN IZLIYOR - KANINI SUNA DOK'], rounds: ['ILK KAN', 'BUZ VE DEMIR', 'RAGNAROK'], loseMsg: 'BJORN BALTASINI KALDIRIYOR', winMsg: 'SKALDLAR ADINI SOYLEYECEK',
    fin: ['behead', 'axethrow', 'bonfire', 'cleave'], finNames: { behead: 'BAŞ KESME!', axethrow: 'BALTA DARBESİ!', bonfire: 'ATEŞE ATILDI!', cleave: 'MİĞFER YARILDI!' },
  },
  japan: {
    teaches:'Savma ve karşı vuruş', intro:'Avlu ustasına kendini kanıtla. Son anda L ardından K.',
    aiProfile:{power:6, style:'counter', pattern:['special','light','heavy'], mix:'guard'},
    unlock:['KJI','Ay kesişi','dash',17],
    name: 'SAMURAY', sub: 'KYOTO - SAKURA ALACAKARANLIGI', p: 'samurai', e: 'ronin',
    build: [japanSky, japanFar, japanStand, japanArena, japanDetail, japanAwn, japanFore],
    hazards: [{ type: 'lantern', x: 40 }, { type: 'lantern', x: 680 }], weather2: { mod: FX.fireflies },
    fires: () => [{ mod: FX.candle, x: 150, y: 192, o: { light: 0.9 } }, { mod: FX.candle, x: 570, y: 192, o: { light: 0.9 } }],
    rays: { palette: ['#1a0610', '#4a1430', '#8a2a50', '#d8607a', '#f8a8a0', '#fff0d8', '#ffffff'], flip: false, alpha: 0.9 },
    weather: { mod: FX.blossoms }, sky: null,
    grade: GRADE('#ffd8e8', '#fff4f2', '#f0dae2'), shadow: { k: 1.1, s: 0.16, a: 0.42, c: '#3a1840' },
    audio: { loops: { crowd: 0.12, trees: 0.35, crickets: 0.14 }, step: 'gravel', swing: 'blade', clash: 'clash', crowdRate: 1.05, music: 'japan' },
    events: [{ every: [1500, 2600], fn: () => SFX.play('gongswell', { vol: 0.25 }) }],
    chant: ['KAISHAKU', 'SEREFLI BIR SON'], rounds: ['ICHI', 'NI', 'SAN'], loseMsg: 'RONIN KILICINI KINIYOR', winMsg: 'KLAN SEREFINI KORUDU',
    fin: ['seppuku', 'iai', 'behead', 'cleave'], finNames: { seppuku: 'SEPPUKU', behead: 'KAISHAKU!', cleave: 'KABUTO-WARI!', iai: 'IAI-GIRI!' },
  },
  teuton: {
    teaches:'Zırh ve açıklık', intro:'Kaleye girmek için zırhı aş. Geri K veya K J kullan.',
    aiProfile:{power:9, style:'armor', pattern:['heavy','heavy','special'], mix:'counter'},
    unlock:['JJI','Demir yumruk','mordhau',20],
    name: 'TOTON', sub: 'MARIENBURG - FIRTINA', p: 'teuton', e: 'polish',
    build: [teutonSky, teutonFar, teutonStand, teutonArena, teutonDetail, teutonAwn, teutonFore],
    hazards: [], birds: ['#050408', '#0c0a10', '#16121c', '#221c2a', '#302838', '#403648', '#5a4c60'], birdCall: 'crow',
    fires: () => [120, 360, 600].map(x => ({ mod: FX.torch, x, y: 178, o: { light: 1 } })),
    rays: null, weather: { mod: FX.rain }, sky: null, lightning: true,
    grade: GRADE('#c2c8d8', '#e4e8f0', '#ccd2de'), shadow: null,
    audio: { loops: { crowd: 0.25, rain: 0.5, wind: 0.12 }, step: 'puddle', swing: 'whoosh', clash: 'metalhit', crowdRate: 0.88, music: 'teuton' },
    events: [{ every: [500, 1100], fn: () => game.strike() }, { every: [700, 1500], fn: () => SFX.play('crow', { vol: 0.4 }) }, { every: [1800, 3000], fn: () => SFX.play('neigh', { vol: 0.3 }) }],
    chant: ['DEUS VULT!', 'MERHAMET YOK'], rounds: ['ILK KAN', 'CELIK VE INANC', 'SON HACLI'], loseMsg: 'JAN KILICINI GOGE KALDIRIYOR', winMsg: 'TARIKAT ZAFERINI ILAN EDIYOR',
    fin: ['mordhau', 'misericorde', 'behead', 'impale'], finNames: { mordhau: 'MORDHAU!', misericorde: 'MISERICORDE', behead: 'BAŞ KESME!', impale: 'DEUS VULT!' },
  },
};
const LEVEL_ORDER = ['rome', 'north', 'japan', 'teuton'];
function spectators(scene) {
  const people=[];
  for(let i=0;i<scene.rows;i++) for(let x=1;x<LSTAND.w;x+=6) {
    if (scene.gap?.(x)) continue;
    people.push({x,y:190-i*10+R(rnd(-2,2)),ph:rnd(0,6),sp:rnd(.05,.15),
      c:pick(scene.crowd),skin:pick(['#d2976d','#a16b51','#edb87d'])});
  }
  makeAtlas(people,7,14,(p,f,px)=>{
    for(let y=-5;y<1;y++) for(let x=0;x<5;x++) px(x,y,x===4?'#352433':p.c);
    for(let y=-9;y<-5;y++) for(let x=1;x<4;x++) px(x,y,y===-9?'#32202a':p.skin);
    if(f) for(let a=0;a<5;a++) px(f===1?0:5,-5-a,p.skin);
  });
}
function registerRealm(d) {
  const {id,scene,roster,gear,finishers,beat,ambient}=d;
  Object.assign(WEAPONS,gear);
  for (const r of roster) {
    const {kind,weapon,shield='none',color,metal,base}=r;
    const M=MOVES[base], skin=r.skin || '#c5895f';
    FIGHTERS[kind]={name:r.name,kind,weapon,shield,helm:id,body:r.body || 'tunic',legs:r.legs || 'trousers',cape:!!r.cape};
    PALS[kind]=ramp({...PALS.viking,cloth:color,shield:color,crest:color,cape:color,skin,metal,mail:metal,
      hair:'#261a1d',rim:metal,trim:'#f1c26e',gold:'#f6c961',blade:r.blade || '#e4edf0',belt:'#aa6838',hilt:'#4a2717'});
    MOVES[kind]={
      stats:{...M.stats,...r.stats},idle:r.idle || M.idle,block:r.block || M.block,
      light:M.light.map((a,j)=>({...a,name:r.attacks[j],...r.light?.[j]})),
      heavy:{...M.heavy,name:r.attacks[3],...r.heavy},special:{...M.special,...r.special}
    };
    MOVES[kind] = FS.flavor(MOVES[kind], id, r.light ? null : FS.styleFor(weapon, shield));
  }
  const fin=[], finNames={};
  for(const [i,[name,poses,action,need]] of finishers.entries()) {
    const key=id+i;fin.push(key);finNames[key]=name;
    FINISHERS[key]={name,dist:i===0?16:24,need:(w,l)=>LV.id===id && (!need || need(w,l)),
      steps:[[0,poses[0],.23,(w,l,fn)=>action(0,w,l,fn)],
        [26,poses[1],.62,(w,l,fn)=>{action(1,w,l,fn);game.feedback(.46,5,w.face);}],
        [49,poses[2],.3],[71,poses[3],.8,(w,l,fn)=>{
          action(2,w,l,fn);game.feedback(.92,8,w.face);SFX.ko();game.zoomPunch=.16;
          const J=l.joints();fxWorld.spawn(FX.critHit,{x:J.head.x,y:GROUND,height:GROUND-J.head.y,seed:41});
          l.dead=true;l.set('dead');l.fallDir=-1;
        }],[118,'salute',.14]]};
  }
  LEVELS[id]={...d,p:roster[0].kind,e:roster[1].kind,fin,finNames,
    build:landscape(scene,()=>[LSKY,LFAR,LSTAND,LARENA,LAWN,LFORE],{dot,seg,poly,mix,rnd,spectators}),
    grade:GRADE(...scene.grade),shadow:{k:.75,s:.15,a:.44,c:'#271a2a'},
    fires:()=>scene.lights.map(([mod,x,y])=>({mod:FX[mod],x,y,o:{light:.8}})),
    audio:{loops:scene.loops,step:d.step||'foot',swing:d.swing||'blade',clash:d.clash||'clash',flesh:d.flesh,crowdRate:.96,music:id},
    events:[{every:[420,850],fn:()=>SFX.play(ambient,{vol:.32})}],
    chant:[d.name,'SON DARBE'],rounds:[d.teaches,'İKİNCİ TUR','SON TUR'],winMsg:'MEYDAN SENİN',loseMsg:'YENİDEN DENE'};
  SFX.style(id,beat);
  LEVEL_ORDER.push(id);
}
const realmKit={Q,MA,MH,MS,FX,PAL,SFX,dust,sparks,popup,game,ctx,dot,seg,limb,poly,polyOut,GROUND,WW,player,enemy,fxWorld};
setRealms2Kit({ limb, seg, dot, poly });
for(const realm of [alley,hellas,egypt,steppe,ottoman,tilt,boxing,olympus,pirate,ninja,cyber,plasma]) registerRealm(realm(realmKit));
LEVELS.olympus.events.push({every:[520,1000],fn:()=>game.strike()});
LEVELS.boxing.events.push({every:[90,240],fn:()=>{ if (game.state==='fight'||game.state==='intro') { game.flash=Math.max(game.flash,.14); SFX.play('flashbulb',{vol:.45}); } }});
game.fists = MOVES.brawler;
const ROAD_ORDER = [...LEVEL_ORDER].sort((a,b)=>LEVELS[a].aiProfile.power-LEVELS[b].aiProfile.power);
const road = readRoad();
function beginRoad() {
  const hero = road.heroes[road.last] ||= {step:0,medals:[]};
  if (hero.step > ROAD_ORDER.length*4) { game.state = 'complete'; return; }
  const match = game.match = encounter(hero.step,ROAD_ORDER,LEVELS);
  game.sel = LEVEL_ORDER.indexOf(match.id); useLevel(match.id);
  const P = POOLS[match.id], rv = rivalFor(match.id, P.list, match.rank, match.final);
  const seed = rng(hero.step * 7919 + 101), body = bodyFor(P.list, rv);
  match.rival = rv.vid;
  player.configure(incarnate(match.id, body)); enemy.configure(incarnate(match.id, rv, seed));
  game.saved = writeRoad(road); game.newMatch();
  const ch = STORY.chapters[match.id], pages = [];
  if (!road.prologue) { pages.push(...STORY.prologue); road.prologue = true; game.saved = writeRoad(road); }
  if (match.final) pages.push(...STORY.final);
  else if (match.rank === 0 && ch) pages.push(...ch.text.map(t => ({ title: LEVELS[match.id].name, sub: ch.era, text: t })));
  const era = ch ? ch.era : LEVELS[match.id].sub;
  if (player.why) pages.push({ title: player.name + '  -  ' + player.title, sub: 'RUHUNUN GİRDİĞİ BEDEN  /  ' + era, text: player.why });
  if (enemy.why) pages.push({ title: enemy.name + '  -  ' + enemy.title, sub: (match.final ? 'SON RAKİP' : match.boss ? 'DİYAR EFENDİSİ' : 'RAKİBİN HİKAYESİ') + '  /  ' + era, text: enemy.why });
  if (pages.length) startStory(pages, () => { game.state = 'intro'; game.timer = 0; });
}
function afterRoad() {
  const m = game.match, r = game.result;
  if (r?.won && m.final) startStory(STORY.epilogue, () => { game.state = 'complete'; });
  else if (r?.won && m.boss && STORY.chapters[m.id]) startStory([{ title: LEVELS[m.id].name, sub: 'DİYAR TAMAMLANDI', text: STORY.chapters[m.id].outro }], beginRoad);
  else beginRoad();
}
function finishRoad(won) {
  game.result = {...score(player),won};
  if (won) record(road,road.heroes[road.last],game.match,game.result.grade);
  game.saved = writeRoad(road);
}
function drawRoad(end) {
  const m=game.match, d=LV.def, total=ROAD_ORDER.length*4+1, ch=STORY.chapters[m.id];
  if (end) {
    panel(31,52,418,128);
    center((m.step+1)+' / '+total+'     '+d.name+'    -    '+m.name,64,2,'#ffd477');
    const r=game.result;
    center((r.won?'Zafer':'Yenilgi')+'   /   '+r.grade,87,2);
    center('Zamanlama %'+r.timing+'     Çeşitlilik '+r.styles+'     Alınan hasar '+r.damage,110);
    if (!r.won) center(STORY.lose,124,1,'#ff9a7a');
    if (m.boss && r.won && !m.final) center('Teknik açıldı   '+d.unlock[1]+'   '+d.unlock[0],130,2,'#89ebbf');
    center('ENTER   '+(r.won?'Devam':'Tekrar dene')+'     ESC   Ana menü',153);
  } else {
    panel(6,30,468,168);
    center((m.step+1)+' / '+total+'     '+d.name+'    -    '+(m.final?'SON DÜELLO':m.name),38,2,'#ffd477');
    drawBio(player, 14, 58, 'BU DÜELLODA RUHUN BU BEDENDE');
    drawBio(enemy, 246, 58, m.final ? 'SON RAKİP' : m.boss ? 'DİYAR EFENDİSİ' : 'RAKİP');
    wrap(LT(m.final ? STORY.final[0].text : ch?.rivals[m.rank] || d.intro), 104).forEach((l,i)=>center(l,142+i*10));
    center(d.teaches+'   /   '+d.intro,166,1,'#97dfd1');
    if (game.timer >= 150 && (game.tick >> 5) & 1) center('ENTER   DÖVÜŞ',182,2,'#ffffff');
  }
  if (!game.saved) center('Tarayıcı kaydı kapalı. İlerleme bu sekmede kalır.',203,1,'#ff9766');
}
const BUILT = {};
let LV = null;
const fxSky = new FxLayer(W, 190), fxWeather = new FxLayer(W, H), fxRays = new FxLayer(W, H);
let raysFx = null, raysReady = false, skyReady = false;

function buildLevel(id) {
  const def = LEVELS[id];
  LSKY = layer(0.08); LFAR = layer(0.3); LSTAND = layer(0.6); LARENA = layer(1); LAWN = layer(0.85); LFORE = layer(1.3);
  crowd = []; braziers = []; banners = [];
  for (const f of def.build) f();
  reviveCrowd(id);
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
  game.birds = []; game.birdT = 300; LV = L; setWeather('default'); lifeSetup();
  setupHazards();
  for (const [F, k] of [[player, d.p], [enemy, d.e]]) F.configure(FIGHTERS[k]);
  game.events = (d.events || []).map(e => ({ ...e, t: R(rnd(e.every[0], e.every[1])) }));
  SFX.setLevel(d.audio);
}
function strikeLightning() { if (game.state === 'fight' && Math.random() < 0.3) { game.warning = {x:pick([player,enemy]).x,t:48}; return; } game.lightning = 1; game.flash = Math.max(game.flash, 0.35); setTimeout(() => SFX.play(Math.random() < 0.5 ? 'thunder' : 'thunderroll', { vol: 0.9 }), R(rnd(200, 1100))); }

// bölüm seçim ekranı: arkada seçili bölüm canlı oynar
function drawSelect() {
  const d=LV.def;
  panel(8,5,464,96);
  center(game.mode==='practice'?'ANTRENMAN':game.mode==='versus'?'İKİ KİŞİLİK':'HIZLI MAÇ',11,2,'#ffcf6d');
  LEVEL_ORDER.forEach((id,i)=>{
    const x=13+i%6*76,y=29+Math.floor(i/6)*23,on=i===game.sel, m=ui.mouse;
    if (m.click && m.x>=x && m.x<x+73 && m.y>=y && m.y<y+20) { m.click=false; if (on) pressed.Enter = true; else game.pendingSel = i; }
    ctx.fillStyle=on?'#e8b65a':i>=12?'#2a3440':'#302635';ctx.fillRect(x,y,73,20);
    text((i<10?((i+1)%10)+'  ':'')+LEVELS[id].name,x+37,y+7,1,on?'#221321':i>=12?'#a8e0f0':'#d7c9b4',null,'c');
  });
  panel(23,106,434,36); center(d.sub,113,2); center(d.teaches+'    /    '+(POOLS[LV.id]?.list.length || 2)+' FARKLI SAVAŞÇI, HER EL YENİ BEDEN',130);
  if (game.mode==='versus') { inp.versus = true; panel(23,146,434,34); center('OYUNCU 1: '+inp.who(0)+(inp.who(0)==='KLAVYE'?'   WASD  J K L I  SPACE  O FIRLAT':''),152,1,'#97dfd1'); center('OYUNCU 2: '+inp.who(1)+(inp.who(1)==='KLAVYE'?'   OKLAR  NUM 1 2 3 4 0  (M , . N /)':''),166,1,'#ffb48a'); }
  panel(0,251,W,19);center('YÖN TUŞLARI VEYA FARE   DİYAR     ENTER / TIKLA   SEÇ     ESC   GERİ',258);
}

game.unlocked = road.unlocks;
for (const [kind,realm] of [['murmillo','rome'],['thraex','rome'],['viking','north'],['berserker','north'],['samurai','japan'],['ronin','japan'],['teuton','teuton'],['polish','teuton']]) MOVES[kind] = FS.flavor(MOVES[kind], realm, null);
for (const [kind,M] of Object.entries(MOVES)) M.combos = makeCombos(kind,M);
// ---------- Ares'in Kum Saati: kültüre özgü savaşçı havuzları ----------
const POOLS = {};
for (const [realm, P] of Object.entries(LEG.POOLS)) {
  POOLS[realm] = { names: P.names, list: P.list.map((v, i) => {
    const B = FIGHTERS[v.base], M = MOVES[v.base], vid = realm + ':' + i;
    let pal = v.base;
    if (v.pal) { const o = { ...PALS[v.base] }; for (const k in v.pal) { delete o[k + 'L']; delete o[k + 'D']; delete o[k + 'DD']; } Object.assign(o, v.pal); PALS[vid] = ramp(o); pal = vid; }
    const pick2 = (k) => v[k] ?? B[k];
    const spec = { ...B, kind: v.base, weapon: v.weapon, shield: v.shield ?? B.shield ?? 'none', helm: pick2('helm'), body: pick2('body'), legs: pick2('legs'),
      cape: pick2('cape'), fur: pick2('fur'), capeCross: pick2('capeCross'), emblem: pick2('emblem'), manica: pick2('manica'), tattoo: pick2('tattoo'),
      look: v.look || null, pal, moves: null, title: v.title, vid };
    const styled = FS.flavor({ ...M, stats: { ...M.stats, ...(v.stats || {}) } }, realm, FS.styleFor(v.weapon, spec.shield));
    styled.combos = makeCombos(v.base, styled, v.weapon); spec.moves = styled;
    return Object.assign(v, { vid, spec });
  }) };
}
function incarnate(realm, v, rand = Math.random) {
  const P = POOLS[realm];
  return { ...v.spec, name: nameFor(P, v, rand), bio: bioFor(realm, v, rand), why: WHY[realm]?.[v.title] || '' };
}
// hızlı maçta her el yeni iki savaşçı
function rollQuick() {
  const P = POOLS[LV.id]; if (!P) return;
  const [a, b] = pairFor(P.list, game.lastPair || []);
  game.lastPair = [a, b];
  player.configure(incarnate(LV.id, a)); enemy.configure(incarnate(LV.id, b));
}
// ---------- hikâye ekranı ----------
function wrap(s, n) {
  const out = []; let line = '';
  for (const w of s.split(' ')) { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; }
  if (line.trim()) out.push(line.trim()); return out;
}
function startStory(pages, done) { game.story = { pages, i: 0, t: 0, done }; game.state = 'story'; SFX.play('gongswell', { vol: .35 }); }
function stepStory() {
  const S = game.story, page = S.pages[S.i]; S.t++;
  if (tap('Enter', 'KeyJ', 'Space')) {
    if (S.t < LT(page.text).length * 1.2) S.t = 9999;
    else if (++S.i >= S.pages.length) { game.story = null; S.done(); }
    else { S.t = 0; SFX.blip(); }
  }
}
function drawStory() {
  const S = game.story, page = S.pages[S.i];
  ctx.fillStyle = '#07050ad8'; ctx.fillRect(0, 0, W, H);
  // kum saati
  const hx = W / 2, hy = 62, fall = (game.tick % 90) / 90;
  ctx.fillStyle = '#8a6a3a'; ctx.fillRect(hx - 13, hy - 24, 27, 3); ctx.fillRect(hx - 13, hy + 22, 27, 3);
  for (let i = 0; i < 20; i++) { const w = Math.abs(10 - i) + 1; ctx.fillStyle = '#c8b89833'; ctx.fillRect(hx - w, hy - 20 + i * 2, w * 2 + 1, 2); }
  ctx.fillStyle = '#b02a22'; for (let i = 0; i < 6; i++) { const w = 6 - i; ctx.fillRect(hx - w, hy + 18 - i * 2, w * 2 + 1, 2); }
  ctx.fillRect(hx, hy - 2 + R(fall * 18), 1, 2);
  text(page.title, W / 2, 102, textW(LT(page.title), 3) > 460 ? 2 : 3, '#ffd477', '#3a1a0a', 'c');
  text(page.sub, W / 2, 128, 1, '#c8a878', OUT, 'c');
  const shown = LT(page.text).slice(0, Math.floor(S.t / 1.2));
  wrap(shown, 92).forEach((l, i) => text(l, W / 2, 150 + i * 12, 1, '#f4e4c4', OUT, 'c'));
  if ((game.tick >> 5) & 1) text('ENTER', W / 2, 238, 1, '#ffffff', OUT, 'c');
  text((S.i + 1) + ' / ' + S.pages.length, W - 10, 256, 1, '#8a7a68', OUT, 'r');
}
// bedenin hayat kartı
function drawBio(F, x, y, label, w = 220) {
  ctx.fillStyle = '#140f18e6'; ctx.fillRect(x, y, w, 76); ctx.fillStyle = '#d5a454'; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + 75, w, 1);
  text(label, x + 5, y + 5, 1, '#97dfd1');
  text(F.name, x + 5, y + 14, 2, '#ffffff');
  text(F.title || '', x + w - 5, y + 18, 1, '#ffd477', OUT, 'r');
  const b = F.bio; if (!b) return;
  text('DOĞUM  ' + b.born, x + 5, y + 32, 1, '#f4e4c4');
  text('ÖLÜM   ' + b.died, x + 5, y + 42, 1, '#f4e4c4');
  wrap(LT(b.cause), Math.floor((w - 10) / 4)).slice(0, 2).forEach((l, i) => text(l, x + 5, y + 54 + i * 10, 1, '#ff9a7a'));
}

// ============================================================
//  Düello mekanikleri: kılıç kilitlenmesi, silah fırlatma/kapma, meydan okuma, tetik ve titreşim
// ============================================================
function startLock(a, b) {
  game.lock = { a, b, t: 0, p: 0, aiT: 0 };
  for (const F of [a, b]) { F.set('lock'); F.buffer = null; F.vx = 0; }
  const mid = (a.x + b.x) / 2; a.x = mid - a.face * 15; b.x = mid - b.face * 15;
  SFX.play('blade', { vol: 1, rate: .6 }); SFX.clang(true); game.feedback(.6, 6, 0, [a, b]); game.flash = .25;
  popup('KILITLENME!', mid, GROUND - 92, '#ffd34d');
}
function updateLock(pin, ein) {
  const K = game.lock, { a, b } = K; K.t++;
  const pa = a === player ? pin : ein, pb = b === player ? pin : ein;
  const push = (F, i) => { if (F === enemy && game.mode !== 'versus') { K.aiT--; if (K.aiT <= 0) { K.aiT = Math.max(4, 11 - game.difficulty.damage * 6 + rnd(-2, 3)); return 1; } return 0; } return (i.light || i.heavy || i.special) ? 1 : 0; };
  const st = F => .045 + F.st / 100 * .035 + (F.stats.dmg - 1) * .03;
  K.p += push(a, pa) * st(a) - push(b, pb) * st(b);
  if (K.t % 5 === 0) { const J = a.joints(); sparks(J.tip.x + a.face * 2, J.tip.y, 5, a.face); SFX.play('metalhit', { vol: .35, rate: rnd(.7, .9) }); rumble(a, .35, .5, 90); rumble(b, .35, .5, 90); }
  if (K.t % 2 === 0) { a.x += a.face * K.p * .5; b.x += a.face * K.p * .5; }
  trig.set('r', [0x06, 30, 200, 2]);
  if (Math.abs(K.p) >= 1 || K.t > 200) {
    const w = K.p >= 0 ? a : b, l = w === a ? b : a;
    game.lock = null; w.set('idle'); l.set('stagger'); l.t = 0; l.vx = w.face * 4.5; spend(l, 30); w.st = Math.min(100, w.st + 15);
    l.hp = Math.max(0.5, l.hp - (game.bushido ? 999 : 7 * w.stats.dmg * w.damageScale)); l.flash = 3;
    const J = l.joints(); bloodSpray(J.neck.x, J.neck.y, w.face, -.3, true); SFX.flesh(true); SFX.crack(); game.feedback(.8, 8, w.face, [w, l]); game.flash = .3;
    popup(w === player ? 'KİLİDİ KIRDIN!' : 'KİLİT KIRILDI', w.x, GROUND - 92, '#ffd34d'); game.excite = 1; SFX.crowd(1);
    rumble(l, 1, .8, 300); rumble(w, .4, .6, 200);
    if (l.hp <= 0.5 && game.bushido) game.ko(w, l, J.neck);
  }
}
function drawLock() {
  const K = game.lock; if (!K) return;
  const x = W / 2 - 60, y = 62; ctx.fillStyle = '#140e18e0'; ctx.fillRect(x - 2, y - 12, 124, 22);
  ctx.fillStyle = '#3a2e36'; ctx.fillRect(x, y, 120, 5);
  const m = x + 60 + clamp(K.p, -1, 1) * 58 * (K.a === player ? 1 : -1); ctx.fillStyle = '#62c598'; ctx.fillRect(x + 60, y, R(m - x - 60), 5); ctx.fillStyle = '#fff'; ctx.fillRect(R(m) - 1, y - 2, 2, 9);
  center(game.mode === 'versus' ? 'KİLİTLENME  -  SALDIRI TUŞUNA HIZLI BAS' : 'KİLİTLENME  -  J TUŞUNA HIZLI BAS', y - 9, 1, (game.tick >> 3) & 1 ? '#ffd34d' : '#fff2c8');
}
function throwWeapon(F) {
  if (F.noWeapon || F.weaponHand === 'none' || F.weapon === 'fist' || WEAPONS[F.weapon].free) return;
  const J = F.joints(); F.noWeapon = true; F.pickupT = 0;
  props.push({ kind: 'sword', owner: F, fly: true, x: F.x + F.face * 8, y: J.neck.y + 8, vx: F.face * 6.2, vy: -0.5, a: 0, va: F.face * .55, floor: GROUND + rnd(2, 8), face: F.face, life: 0 });
  SFX.play('g_throw', { vol: .9 }); SFX.swish(true); rumble(F, .2, .5, 120);
}
function updateThrown(p) {
  p.x += p.vx; p.y += p.vy; p.vy += .07; p.a += p.va; p.life++;
  const T = p.owner === player ? enemy : player;
  if (!T.dead && T.state !== 'dodge' && Math.abs(p.x - T.x) < 9 && p.y > GROUND - 62 && p.y < GROUND - 4) {
    const J = T.joints();
    if (T.state === 'block' && T.face === -p.face) { p.vx *= -.25; p.vy = -2; p.fly = false; sparks(p.x, p.y, 16, -p.face); SFX.clang(true); popup('SEKTİ', T.x, GROUND - 80, '#a9ebff'); rumble(T, .3, .6, 120); return; }
    const dmg = game.bushido ? 999 : 16 * p.owner.stats.dmg * p.owner.damageScale;
    T.hp = Math.max(0, T.hp - dmg); T.set('hit'); T.stun = 26; T.vx += p.face * 3; T.flash = 3; T.bleed += 120;
    bloodSpray(p.x, p.y, p.face, -.2, true); slashMark(p.x, p.y, p.face, .3, true); SFX.flesh(true); SFX.play('g_stab', { vol: 1 });
    game.feedback(.8, 7, p.face, [T]); popup('FIRLATMA!', T.x, GROUND - 84, '#ffd34d'); game.excite = Math.min(1, game.excite + .4);
    rumble(T, 1, .8, 260); rumble(p.owner, .2, .5, 140);
    p.vx = -p.face * .6; p.vy = -1.5; p.fly = false;
    if (T.hp <= 0) game.ko(p.owner, T, { x: p.x, y: p.y });
    else if (Math.random() < .12 * TUNE.gore && LV.id !== 'alley') T.severArm(Math.random() < .5 ? 'w' : 's', p.face, p.owner);
    return;
  }
  if (p.x < 4 || p.x > WW - 4) { p.vx *= -.3; p.fly = false; SFX.play('clash', { vol: .6 }); }
  if (p.y >= p.floor) { p.fly = false; p.vy = 0; }
}
// her dövüşçü için kare başına: kapma, fırlatma, meydan okuma
function playerExtras(F, i, opp) {
  if (!i || F.dead) return;
  if (F.noWeapon && F.weaponHand !== 'none' && !F.disarmed) {
    const sw = props.find(p => p.kind === 'sword' && p.owner === F && !p.fly && Math.abs(p.x - F.x) < 12 && p.y > GROUND - 20);
    if (sw && F.canAct()) { props.splice(props.indexOf(sw), 1); F.noWeapon = false; F.set('pickup'); F.t = 16; SFX.play('draw', { vol: .8 }); popup('SİLAHINI KAPTI', F.x, GROUND - 80, '#ffe4ad'); }
  }
  if (i.throw && F.canAct() && !F.noWeapon) F.set('throw');
  if (i.taunt && F.canAct()) { F.set('taunt'); F.tauntPose = Math.random() < .5 ? 1 : 0; popup(pick(['GEL!', 'HADİ!', 'BU MU?', 'KORKTUN MU?']), F.x, GROUND - 82, '#ffcf73'); SFX.crowd(.7); game.excite = Math.min(1, game.excite + .25); if (F === player) game.favor = Math.min(100, (game.favor || 0) + 20); F.st = Math.min(100, F.st + 12); }
}
// AI: silahını fırlattıysa geri gider, bazen fırlatır, bazen meydan okur
function aiExtras(inp, me, pl) {
  if (!inp) return inp;
  if (me.noWeapon && me.weaponHand !== 'none') { const sw = props.find(p => p.kind === 'sword' && p.owner === me && !p.fly); if (sw) { const d = sw.x - me.x; inp.left = d < -3; inp.right = d > 3; inp.light = inp.heavy = false; } }
  else if (me.canAct() && Math.abs(me.x - pl.x) > 110 && Math.random() < .004 && !WEAPONS[me.weapon].free && me.weapon !== 'fist') inp.throw = true;
  else if (me.canAct() && Math.abs(me.x - pl.x) > 140 && pl.state === 'down' && Math.random() < .02) inp.taunt = true;
  return inp;
}
// DualSense tetikleri: L2 kalkan direnci (nefes azaldıkça sertleşir, kalkan kırılınca boşalır), R2 ağır vuruş tık hissi
function updateTriggers() {
  if (!trig.dev) return;
  const F = player;
  if (game.lock) { trig.set('l', [0x06, 40, 220, 1]); trig.flush(); return; }
  if (F.guardBroken > 0 || F.tired) trig.set('l', [0]);
  else trig.set('l', [0x01, 0x28, R(80 + (1 - F.st / 100) * 170)]);
  if (F.tired || F.cool > 0 && F.state === 'windup') trig.set('r', [0x01, 0x10, 0xff]);
  else if (F.state === 'hit' || F.state === 'stagger') trig.set('r', [0x06, 25, 160, 1]);
  else trig.set('r', [0x02, 0x50, 0xa0, 0xe0]);
  trig.flush();
}
// ============================================================
//  Menüler: yön tuşları + fare (ui.js), satır tabanlı
// ============================================================
const MENU_STATES = ['title', 'create', 'camp', 'skills', 'shop', 'record'];
const CAMP_STATES = ['create', 'camp', 'skills', 'shop', 'record'];
function stepDifficulty(d) {
  const n = difficulties.length;
  game.difficulty = difficulties[(difficulties.indexOf(game.difficulty) + d + n) % n];
  try { localStorage.setItem(difficultyKey, game.difficulty.id); } catch {}
  SFX.blip();
}
// rows: {label, value?, change?(d), act?(), color?, dim?, hint?}; opts: {back, max, small}
const menuSparks = [];
// ekran geçişi: kılıç çizgisi çapraz geçer, arkasında karanlık açılır
const wipe = { t: 99 };
function drawWipe() {
  if (wipe.t > 16) return; const k = wipe.t / 16; wipe.t++;
  ctx.fillStyle = '#05040a'; ctx.globalAlpha = (1 - k) * .85; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  const x = -80 + k * (W + 160);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k * .6;
  ctx.fillStyle = '#ffe8b0'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 6, 0); ctx.lineTo(x - 54, H); ctx.lineTo(x - 60, H); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(R(x - 30), 0, 1, 0); ctx.beginPath(); ctx.moveTo(x + 2, 0); ctx.lineTo(x + 4, 0); ctx.lineTo(x - 56, H); ctx.lineTo(x - 58, H); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
}
function menu(id, rows, x, y, w, rh = 16, opts = {}) {
  const x0menu = x;
  const st = game.menus[id] ||= { sel: 0, top: 0 };
  const n = rows.length; if (!n) return st;
  if (st.seen !== game.state + game.paused) { st.seen = game.state + game.paused; st.open = game.tick; st.hy = null; }
  const prevSel = st.sel;
  st.sel = clamp(st.sel, 0, n - 1);
  const max = opts.max || n;
  if (ui.nav) {
    const [dx, dy] = ui.nav;
    if (dy) { st.sel = (st.sel + dy + n) % n; SFX.blip(); }
    else if (dx && rows[st.sel].change) { rows[st.sel].change(dx); st.kick = game.tick; }
    ui.nav = null;
  }
  if (st.sel < st.top) st.top = st.sel; if (st.sel >= st.top + max) st.top = st.sel - max + 1;
  st.top = clamp(st.top, 0, Math.max(0, n - max));
  if (ui.wheel && n > max) { st.top = clamp(st.top + ui.wheel, 0, n - max); st.sel = clamp(st.sel, st.top, st.top + max - 1); }
  ui.wheel = 0;
  const m = ui.mouse;
  for (let k = 0; k < Math.min(max, n); k++) {
    const i = st.top + k, r = rows[i], ry = y + k * rh;
    const hit = m.x >= x && m.x < x + w && m.y >= ry && m.y < ry + rh - 2;
    if (hit && m.moved) { if (st.sel !== i) st.sel = i; m.moved = false; }
    if (hit && m.click) {
      m.click = false; st.sel = i; st.kick = game.tick;
      if (r.change && m.x < x + 22) r.change(-1);
      else if (r.change && m.x > x + w - 22) r.change(1);
      else if (r.act) { SFX.ok(); r.act(); } else if (r.change) r.change(1);
    }
  }
  if (ui.enter) { ui.enter = false; const r = rows[st.sel]; st.kick = game.tick; if (r.act) { SFX.ok(); r.act(); } else if (r.change) r.change(1); }
  if (ui.back && opts.back) { ui.back = false; SFX.back(); opts.back(); }
  if (st.sel !== prevSel) { st.flash = game.tick; for (let k = 0; k < 6; k++) menuSparks.push({ x: x + 4, y: y + (st.sel - st.top) * rh + rh / 2 - 1, vx: rnd(-1.6, -.2), vy: rnd(-1.2, 1.2), life: R(rnd(8, 16)) }); }
  const ty0 = y + (st.sel - st.top) * rh; st.hy = st.hy == null ? ty0 : st.hy + (ty0 - st.hy) * .35;
  const age = game.tick - (st.open || 0);
  // kayan altın vurgu, nabız gibi parlama, kılıç imleci
  { const hy = R(st.hy), pulse = .5 + Math.sin(game.tick * .12) * .5, kick = Math.max(0, 1 - (game.tick - (st.kick || -99)) / 10);
    for (let k = 0; k < Math.min(max, n); k++) { const off = Math.max(0, 40 - (age - k * 3) * 6); ctx.fillStyle = '#0d090cdd'; ctx.fillRect(x + off, y + k * rh, w, rh - 2); ctx.fillStyle = '#1e1416'; ctx.fillRect(x + off, y + k * rh + rh - 3, w, 1); }
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#2a0606'); g.addColorStop(.25, '#8a1810'); g.addColorStop(.75, '#6a120c'); g.addColorStop(1, '#1a0404');
    ctx.fillStyle = g; ctx.fillRect(x - kick * 3, hy, w + kick * 6, rh - 2);
    const sx = x + ((game.tick * 3) % (w + 60)) - 30; ctx.save(); ctx.beginPath(); ctx.rect(x, hy, w, rh - 2); ctx.clip(); ctx.globalAlpha = .16; ctx.fillStyle = '#ffd8b0'; ctx.beginPath(); ctx.moveTo(sx, hy); ctx.lineTo(sx + 10, hy); ctx.lineTo(sx + 4, hy + rh); ctx.lineTo(sx - 6, hy + rh); ctx.fill(); ctx.restore();
    ctx.globalAlpha = .3 + pulse * .4; ctx.strokeStyle = '#e8502a'; ctx.strokeRect(x - .5 - kick * 3, hy - .5, w + 1 + kick * 6, rh - 1); ctx.globalAlpha = 1;
    // kılıç imleci
    const cx = x - 16 + Math.sin(game.tick * .15) * 1.5, cy = hy + (rh - 2) / 2;
    ctx.fillStyle = '#3a2418'; ctx.fillRect(R(cx), R(cy) - 1, 4, 3); ctx.fillStyle = '#d8a040'; ctx.fillRect(R(cx) + 4, R(cy) - 3, 2, 7);
    ctx.fillStyle = '#e8eef4'; ctx.fillRect(R(cx) + 6, R(cy) - 1, 8, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(R(cx) + 6, R(cy) - 1, 8, 1); ctx.fillRect(R(cx) + 14, R(cy), 1, 1);
    for (let k = menuSparks.length - 1; k >= 0; k--) { const q = menuSparks[k]; q.x += q.vx; q.y += q.vy; q.vy += .08; if (--q.life <= 0) { menuSparks.splice(k, 1); continue; } ctx.fillStyle = q.life > 8 ? '#ffb070' : '#a81a10'; ctx.fillRect(R(q.x), R(q.y), 1, 1); }
  }
  for (let k = 0; k < Math.min(max, n); k++) {
    const i = st.top + k, r = rows[i], on = i === st.sel, off = on ? 0 : Math.max(0, 40 - (age - k * 3) * 6), ry = y + k * rh, xo = x0menu;
    x = xo + off;
    const tc = on ? '#fff0d8' : r.dim ? '#5a4e4a' : (r.color || '#a89c8c'), ty = ry + (rh - 2) / 2 - 3;
    const v = r.value ? r.value() : null;
    if (v != null) {
      text(r.label, x + 6, ty, 1, tc, OUT);
      if (r.change) { text('<', x + w - 112, ty, 1, tc, OUT); text('>', x + w - 8, ty, 1, tc, OUT); }
      text(v, x + w - (r.change ? 60 : 6), ty, 1, on ? '#ffd8a0' : (r.vcolor || '#c89a5a'), OUT, r.change ? 'c' : 'r');
    } else { const big = opts.big && rh >= 20 && textW(LT(r.label), 2) < w - 8; text(r.label, x + w / 2, big ? ty - 2 : ty, big ? 2 : 1, tc, OUT, 'c'); }
  }
  x = x0menu;
  if (n > max) { ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x + w + 2, y, 2, max * rh); ctx.fillStyle = '#e8b65a'; ctx.fillRect(x + w + 2, y + R(st.top / n * max * rh), 2, R(max / n * max * rh)); }
  return st;
}
const embers = [], drips = [];
const MOTTOS = ['SON TANE DÜŞENE KADAR', 'KUM AKAR, KILIÇ KALIR', 'HER TANE BİR CAN', 'KALABALIK UNUTUR, KUM UNUTMAZ', 'AYAKTA KALAN KAZANIR'];
// kum saati: üst hazne boşalır, ince bir kum ipi akar, alt hazne dolar
function drawHourglass(cx, cy, hh, t) {
  const w = hh * .42, top = cy - hh / 2, bot = cy + hh / 2, neck = 1.5;
  const g = ctx; g.save();
  g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(cx, cy, 2, cx, cy, hh * .8); gl.addColorStop(0, 'rgba(255,110,40,.18)'); gl.addColorStop(1, 'rgba(255,110,40,0)'); g.fillStyle = gl; g.fillRect(cx - hh, cy - hh, hh * 2, hh * 2); g.globalCompositeOperation = 'source-over';
  const glass = (y0, y1, wide) => { g.beginPath(); g.moveTo(cx - (wide === 'top' ? w : neck), y0); g.lineTo(cx + (wide === 'top' ? w : neck), y0); g.lineTo(cx + (wide === 'top' ? neck : w), y1); g.lineTo(cx - (wide === 'top' ? neck : w), y1); g.closePath(); };
  g.fillStyle = 'rgba(120,140,160,.10)'; glass(top + 3, cy, 'top'); g.fill(); glass(cy, bot - 3, 'bot'); g.fill();
  // kum
  const k = t % 1, ht = (cy - top - 4) * (1 - k), hb = (bot - cy - 4) * k;
  g.fillStyle = '#c8783a';
  if (ht > 1) { const y0 = cy - ht, ww = w * (ht / (cy - top)); g.beginPath(); g.moveTo(cx - ww + 1, y0); g.lineTo(cx + ww - 1, y0); g.lineTo(cx + 1, cy - 1); g.lineTo(cx - 1, cy - 1); g.fill(); g.fillStyle = '#e8a050'; g.fillRect(R(cx - ww + 2), R(y0), R(ww * 2 - 4), 1); g.fillStyle = '#c8783a'; }
  if (hb > 1) { const y1 = bot - 4; g.beginPath(); g.moveTo(cx - w + 2, y1); g.lineTo(cx + w - 2, y1); g.lineTo(cx + 2, y1 - hb); g.lineTo(cx - 2, y1 - hb); g.fill(); }
  if (k < .985) { g.fillStyle = '#ffb060'; for (let y = cy; y < bot - 4 - hb; y += 2) if (((y + game.tick) >> 1) % 3) g.fillRect(R(cx), R(y), 1, 1); }
  // çerçeve
  g.strokeStyle = '#a8b4c0'; g.globalAlpha = .55; g.lineWidth = 1; glass(top + 3, cy, 'top'); g.stroke(); glass(cy, bot - 3, 'bot'); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = '#2a1a12'; g.fillRect(R(cx - w - 4), R(top), R(w * 2 + 8), 4); g.fillRect(R(cx - w - 4), R(bot - 4), R(w * 2 + 8), 4);
  g.fillStyle = '#6a4a2a'; g.fillRect(R(cx - w - 4), R(top), R(w * 2 + 8), 1); g.fillRect(R(cx - w - 4), R(bot - 4), R(w * 2 + 8), 1);
  g.fillStyle = '#3a2418'; g.fillRect(R(cx - w - 3), R(top), 2, hh); g.fillRect(R(cx + w + 1), R(top), 2, hh);
  g.restore();
}
function drawTitle() {
  // sahne karanlığa gömülür: koyu örtü, aşağıdan kızıl sis, kenarlarda gölge
  ctx.fillStyle = '#050307'; ctx.globalAlpha = .74; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  { const g = ctx.createLinearGradient(0, 150, 0, H); g.addColorStop(0, 'rgba(90,8,8,0)'); g.addColorStop(1, 'rgba(90,8,8,.45)'); ctx.fillStyle = g; ctx.fillRect(0, 150, W, H - 150); }
  { const g = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 290); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (embers.length < 60 && Math.random() < .6) embers.push({ x: rnd(0, W), y: H + 4, vx: rnd(-.3, .3), vy: -rnd(.3, 1), life: R(rnd(120, 260)), ph: rnd(0, 6) });
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.ph += .05; e.x += e.vx + Math.sin(e.ph) * .3; e.y += e.vy; if (--e.life <= 0 || e.y < -4) { embers.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, e.life / 60) * .8; ctx.fillStyle = e.life > 140 ? '#ff8a3a' : '#a8200c'; ctx.fillRect(R(e.x), R(e.y), e.life % 50 < 25 ? 2 : 1, 1); }
  ctx.restore(); ctx.globalAlpha = 1;
  // logo: kemik rengi harfler, kızıl gölge, üstünden geçen soğuk ışık, harflerden süzülen kan
  { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W / 2, 48, 10, W / 2, 48, 190); g.addColorStop(0, 'rgba(160,20,10,.30)'); g.addColorStop(1, 'rgba(160,20,10,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 110); ctx.restore(); }
  text('LAST GRAIN', W / 2 + 2, 28, 8, '#1a0404', null, 'c');
  text('LAST GRAIN', W / 2, 26, 8, '#d8ccb4', '#3a0806', 'c');
  { const sx = ((game.tick * 2) % 1000) - 200; ctx.save(); ctx.beginPath(); ctx.moveTo(sx, 20); ctx.lineTo(sx + 14, 20); ctx.lineTo(sx - 6, 72); ctx.lineTo(sx - 20, 72); ctx.clip(); text('LAST GRAIN', W / 2, 26, 8, '#f4f0ff', null, 'c'); ctx.restore(); }
  if (drips.length < 6 && Math.random() < .02) drips.push({ x: R(W / 2 + rnd(-150, 150)), y: 64, len: 0, max: rnd(4, 12), fall: 0 });
  for (let i = drips.length - 1; i >= 0; i--) { const d = drips[i]; if (d.len < d.max) d.len += .06; else { d.fall += .25; d.y += d.fall; } ctx.fillStyle = '#8a0c0c'; ctx.fillRect(d.x, R(d.y), 1, R(d.len)); ctx.fillStyle = '#c81a14'; ctx.fillRect(d.x, R(d.y + d.len), 1, 1); if (d.y > H) drips.splice(i, 1); }
  const motto = MOTTOS[Math.floor(game.tick / 300) % MOTTOS.length], fade = Math.min(1, (game.tick % 300) / 30, (300 - game.tick % 300) / 30);
  ctx.globalAlpha = fade; text(motto, W / 2, 78, 1, '#b8483a', OUT, 'c'); ctx.globalAlpha = 1;
  // iki yanda kum saatleri
  drawHourglass(56, 168, 66, game.tick / 1800); drawHourglass(W - 56, 168, 66, game.tick / 1800 + .5);
  const c = game.career || CAR.loadCareer();
  panel(100, 90, 280, 166);
  menu('title', [
    c ? { label: 'KARİYER: ' + c.name + '  SV ' + c.level, color: '#d89a5a', act: () => { game.career = c; enterCamp(); } }
      : { label: 'KARİYER: KENDİ SAVAŞÇINI YARAT', color: '#d89a5a', act: () => startCreate() },
    { label: 'HIZLI MAÇ', act: () => { game.mode = 'quick'; game.state = 'select'; } },
    { label: 'İKİ KİŞİLİK', act: () => { game.mode = 'versus'; game.state = 'select'; } },
    { label: 'ANTRENMAN', act: () => { game.mode = 'practice'; game.state = 'select'; } },
    { label: 'BUSHIDO: TEK VURUŞ', value: () => game.bushido ? 'AÇIK' : 'KAPALI', vcolor: game.bushido ? '#ff7a6a' : '#8a7a68', change: () => { game.bushido = !game.bushido; SFX.blip(); } },
    { label: 'PS5 TİTREŞİM VE TETİK', value: () => ({ on: 'BAĞLI', idle: 'BAĞLA', nohid: 'TARAYICI DESTEKLEMİYOR', blocked: 'BU SAYFADA ENGELLİ', error: 'HATA' })[trig.status], vcolor: trig.dev ? '#89ebbf' : '#ffd477', act: () => { trig.connect().then(ok => { if (ok) { trig.rumble(1, 1, 400); } }); } },
    { label: 'TİTREŞİM', value: () => inp.rumbleOn ? 'AÇIK' : 'KAPALI', change: () => { inp.rumbleOn = !inp.rumbleOn; SFX.blip(); if (inp.rumbleOn) { if (!trig.rumble(.7, .7, 250)) inp.rumble(0, .7, .7, 250); } } },
    { label: 'ZORLUK', value: () => LT(game.difficulty.name), vcolor: game.difficulty.color, change: d => stepDifficulty(d) },
    { label: lang() === 'en' ? 'LANGUAGE' : 'DİL', value: () => lang() === 'en' ? 'ENGLISH' : 'TÜRKÇE', change: () => { setLang(lang() === 'en' ? 'tr' : 'en'); updateHelp(); SFX.blip(); } },
  ], 110, 96, 260, 16);
  center((inp.pads.length ? inp.pads.length + ' KOL BAĞLI   -   ' : '') + 'YÖN TUŞLARI, FARE VEYA KOL   -   ENTER SEÇ', 260, 1, '#6a5a52');
  if (!SFX.ready()) center('SES İÇİN EKRANA TIKLA YA DA BİR TUŞA BAS', 248, 1, (game.tick >> 4) & 1 ? '#ffd34d' : '#fff2c8');
  if (isDS() && !trig.dev) { const msg = trig.status === 'blocked' ? 'PS5 KOLU: BU SAYFA TETİKLERE İZİN VERMİYOR   -   OYUNU BASLAT.BAT İLE AÇ' : trig.status === 'nohid' ? 'PS5 KOLU: TETİK İÇİN CHROME VEYA EDGE GEREKİR' : 'PS5 KOLU ALGILANDI   -   TİTREŞİM VE TETİK İÇİN MENÜDEN BAĞLA'; ctx.fillStyle = '#140e18e0'; ctx.fillRect(0, 76, W, 13); center(msg, 79, 1, (game.tick >> 4) & 1 ? '#ffd34d' : '#fff2c8'); }
}

// ============================================================
//  Kariyer: karakter, kamp, dükkân, yetenekler
// ============================================================
const CW = id => WEAPONS[id] ? id : 'gladius';
function careerPal(id, base, o) {
  const src = { ...PALS[base] || PALS.murmillo };
  for (const k in o) { delete src[k + 'L']; delete src[k + 'D']; delete src[k + 'DD']; }
  PALS[id] = ramp({ ...src, ...o }); return id;
}
// kariyer karakterinden dövüşçü tanımı
function careerSpec(c, realm) {
  const style = CAR.FIGHT_STYLES.find(s => s.id === c.style) || CAR.FIGHT_STYLES[0];
  const it = c.inv.weapons[c.eq.weapon] || c.inv.weapons[0];
  let weapon = CW(it.w), tier = it.tier;
  const armor = CAR.ARMORS.find(a => a.id === c.eq.armor) || CAR.ARMORS[0];
  const helm = CAR.HELMS.find(a => a.id === c.eq.helm) || CAR.HELMS[0];
  const sh = CAR.SHIELDS.find(a => a.id === c.eq.shield) || CAR.SHIELDS[0];
  let base = CAR.WEAPON_BASE[weapon] || style.base; if (!MOVES[base] || !FIGHTERS[base]) base = style.base;
  let shield = CAR.twoHanded(weapon) || WEAPONS[weapon].shaft && sh.shield === 'scutum' ? (CAR.twoHanded(weapon) ? 'none' : sh.shield) : sh.shield;
  let helmT = helm.helm, body = armor.body, legs = armor.legs;
  // sokakta ve ringde silah yok: o diyarın silahıyla dövüşülür
  if (realm === 'alley' || realm === 'boxing') {
    const v = POOLS[realm].list.find(x => !x.boss) || POOLS[realm].list[0];
    base = v.spec.kind; weapon = v.spec.weapon; shield = 'none'; helmT = null; tier = 0; body = realm === 'boxing' ? 'bare' : 'tunic'; legs = v.spec.legs;
  }
  const M = MOVES[base], sk = c.skills;
  const stats = { ...M.stats,
    dmg: M.stats.dmg * (1 + sk.str * 0.05 + CAR.TIERS[tier].bonus),
    speed: M.stats.speed * (1 + sk.agi * 0.025 + armor.speed),
    regen: M.stats.regen * (1 + sk.end * 0.04),
    armor: Math.min(0.45, (realm === 'boxing' || realm === 'alley' ? 0 : armor.armor + helm.armor) + sk.end * 0.012) };
  const moves = FS.flavor({ ...M, stats }, c.origin, FS.styleFor(weapon, shield));
  moves.combos = makeCombos(base, moves, weapon);
  const L0 = c.look, perks = CAR.perksOf(c);
  const pal = careerPal('career', base, { skin: L0.skin, cloth: L0.cloth, cape: L0.cloth, hair: L0.hairColor, beard: L0.hairColor, crest: L0.cloth, shield: L0.cloth });
  return { ...FIGHTERS[base], kind: base, name: c.name, title: c.nickname, weapon, shield, helm: helmT || 'bare', look: helmT ? null : 'custom', body, legs,
    cape: armor.id === 'plate' || armor.id === 'mail', capeCross: false, emblem: null, tattoo: false, manica: armor.id !== 'rags', fur: false,
    pal, moves, app: { hair: L0.hair, beard: L0.beard, scars: c.scars }, perks, techMs: sk.tech * 15,
    persona: { lean: 2, guard: 0, sguard: 0, grip: 0, crouch: 0.5, stride: 1, bob: 1 } };
}
function refreshPlayer(realm = 'camp') { const c = game.career; if (c) player.configure(careerSpec(c, realm)); }
function campRealm() { const c = game.career; if (!c) return 'rome'; const path = CAR.careerPath(c.origin, ROAD_ORDER); return path[Math.min(c.chapter, path.length - 1)]; }
// kafa: saç, sakal, yara izleri (kask yoksa)
LOOKS.custom = (g, p, C, A, F) => {
  const a = F.app || {}, hair = C.hair || '#2a1a12', D = (x, y, d, c) => { const q = A(x, y); dot(g, q.x, q.y, d, c); };
  const P = (x, y, c) => { const q = A(x, y); g.fillStyle = c; g.fillRect(R(q.x), R(q.y), 1, 1); };
  if (a.hair === 'UZUN') { limb(g, A(-3, 2), A(-5, -6), 3, OUT); limb(g, A(-3, 2), A(-5, -6), 2, hair); }
  if (a.hair === 'ÖRGÜ') for (let i = 0; i < 5; i++) D(-4 - i * 0.4, -1 - i * 2, i % 2 ? 3 : 2, hair);
  dot(g, p.x, p.y, 11, OUT); dot(g, p.x, p.y, 9, C.skin);
  if (a.hair !== 'KEL' && a.hair !== 'İBİK') D(-1.5, 1.5, 7, hair);
  if (a.hair === 'KEL') P(-1, 3.5, C.skinL);
  if (a.hair === 'TOPUZ') { limb(g, A(-1, 4), A(0, 7), 3, OUT); limb(g, A(-1, 4), A(0, 7), 2, hair); }
  if (a.hair === 'İBİK') for (let i = 0; i < 6; i++) D(-4 + i * 1.4, 4 + Math.sin(i) * 0.6, 3, hair);
  if (a.beard === 'KISA') for (const [x, y, d] of [[2, -3, 3], [3, -4, 3], [2, -5, 2]]) D(x, y, d, C.beard || hair);
  if (a.beard === 'UZUN') for (const [x, y, d] of [[1, -3, 4], [3, -4, 4], [1, -5, 3], [3, -6, 3], [2, -7, 2]]) D(x, y, d, C.beard || hair);
  if (a.beard === 'BIYIK') seg(g, A(2, -2), A(4.5, -2.5), 1, C.beard || hair);
  P(2.5, 0.5, '#140c08');
  for (const sc of a.scars || []) {
    if (sc === 'GÖZ') { seg(g, A(-4, 2), A(4, 1), 1, '#140c08'); D(2.5, 0.5, 2, '#140c08'); }
    else { const [p0, p1] = { YANAK: [[1, -1], [3, -3]], KAŞ: [[1, 2.5], [3.5, 1]], BURUN: [[3.5, 0], [4.5, -1.5]], ÇENE: [[1, -4], [3, -4.5]] }[sc] || [[0, 0], [0, 0]]; seg(g, A(...p0), A(...p1), 1, '#c8584a'); }
  }
};
function varroSpec() {
  return { ...FIGHTERS.murmillo, name: CAR.MENTOR, title: 'ESKİ ŞAMPİYON', helm: 'bare', look: 'custom', body: 'tunic', legs: 'trousers', shield: 'none', weapon: 'gladius', manica: false,
    pal: careerPal('varro', 'murmillo', { skin: '#c08a62', cloth: '#5a4a3a', hair: '#e8e0d8', beard: '#e8e0d8' }), app: { hair: 'KEL', beard: 'UZUN', scars: ['GÖZ', 'YANAK'] },
    persona: { lean: 6, guard: 10, sguard: 0, grip: 0, crouch: 0, stride: .8, bob: .6 } };
}
function placeCamp(realm) {
  useLevel(realm); game.sel = LEVEL_ORDER.indexOf(realm);
  refreshPlayer(); enemy.configure(varroSpec());
  player.reset(WW / 2 - 40, 1); enemy.reset(WW / 2 + 40, -1); enemy.lost = { w: false, s: true }; enemy.noShield = true;
  props.length = 0; emitters.length = 0; SFX.music(false);
}
function startCreate() {
  const o = CAR.ORIGINS[0];
  game.cr = { origin: 0, style: 0, hair: 0, hairColor: 1, beard: 0, skin: 0, cloth: 0, motive: 0, name: o.names[0], typing: false, named: false };
  game.career = null; game.mode = 'career'; game.menus.create = { sel: 0, top: 0 };
  previewCreate(); game.state = 'create'; SFX.gate();
}
function crCareer() {
  const r = game.cr, o = CAR.ORIGINS[r.origin];
  return CAR.newCareer({ name: r.name.trim() || o.names[0], origin: o.id, style: CAR.FIGHT_STYLES[r.style].id, motive: CAR.MOTIVES[r.motive].id,
    look: { skin: o.skins[r.skin], hair: CAR.APPEAR.hair[r.hair], hairColor: CAR.APPEAR.hairColor[r.hairColor], beard: CAR.APPEAR.beard[r.beard], cloth: CAR.APPEAR.cloth[r.cloth] } });
}
function previewCreate() {
  const o = CAR.ORIGINS[game.cr.origin];
  if (LV.id !== o.id) { useLevel(o.id); enemy.reset(WW - 8, -1); }
  game.career = crCareer(); refreshPlayer(o.id); game.career = null;
  player.reset(WW / 2 - 60, 1); enemy.x = WW + 80; enemy.dead = true;
}
addEventListener('keydown', e => {
  const r = game.cr; if (!r?.typing || game.state !== 'create') return;
  e.preventDefault();
  if (e.code === 'Enter' || e.code === 'Escape' || e.code === 'NumpadEnter') { r.typing = false; SFX.blip(); return; }
  if (e.code === 'Backspace') { r.name = r.name.slice(0, -1); return; }
  if (e.key.length === 1 && /[\p{L} ]/u.test(e.key) && r.name.length < 12) { r.name = (r.name + e.key).toLocaleUpperCase('tr-TR'); r.named = true; }
});
const cyc = (k, n, d) => { game.cr[k] = (game.cr[k] + d + n) % n; SFX.blip(); previewCreate(); };
function drawCreate() {
  const r = game.cr, o = CAR.ORIGINS[r.origin], st = CAR.FIGHT_STYLES[r.style], mo = CAR.MOTIVES[r.motive];
  panel(0, 0, W, 20); center('KENDİ SAVAŞÇINI YARAT', 6, 2, '#ffcf6d');
  panel(236, 24, 240, 216);
  const sw = (list, i) => () => '■'.length && list[i];
  const rows = [
    { label: 'KÖKEN', value: () => o.name, change: d => { cyc('origin', CAR.ORIGINS.length, d); if (!game.cr.named) game.cr.name = CAR.ORIGINS[game.cr.origin].names[0]; game.cr.skin = 0; previewCreate(); }, info: o.blurb + '  ' + LT('Başlangıç bonusu') + ': ' + LT({ str: 'GÜÇ', agi: 'ÇEVİKLİK', end: 'DAYANIKLILIK', tech: 'TEKNİK' }[Object.keys(o.bonus)[0]]) + ' +1' },
    { label: 'DÖVÜŞ STİLİ', value: () => st.name, change: d => cyc('style', CAR.FIGHT_STYLES.length, d), info: st.desc },
    { label: 'İSİM', value: () => r.name + (r.typing && (game.tick >> 4) & 1 ? '_' : ''), act: () => { r.typing = !r.typing; if (r.typing && !r.named) r.name = ''; SFX.blip(); }, change: d => { if (d) { const ns = o.names; r.name = ns[(ns.indexOf(r.name) + d + ns.length) % ns.length] || ns[0]; r.named = false; SFX.blip(); } }, info: 'Enter ile yazmaya başla, klavyeyle ismini yaz. Ok tuşları hazır isimleri dener.' },
    { label: 'TEN', value: () => (r.skin + 1) + ' / ' + o.skins.length, change: d => cyc('skin', o.skins.length, d), swatch: o.skins[r.skin] },
    { label: 'SAÇ', value: () => CAR.APPEAR.hair[r.hair], change: d => cyc('hair', CAR.APPEAR.hair.length, d) },
    { label: 'SAÇ RENGİ', value: () => (r.hairColor + 1) + ' / ' + CAR.APPEAR.hairColor.length, change: d => cyc('hairColor', CAR.APPEAR.hairColor.length, d), swatch: CAR.APPEAR.hairColor[r.hairColor] },
    { label: 'SAKAL', value: () => CAR.APPEAR.beard[r.beard], change: d => cyc('beard', CAR.APPEAR.beard.length, d) },
    { label: 'RENK', value: () => (r.cloth + 1) + ' / ' + CAR.APPEAR.cloth.length, change: d => cyc('cloth', CAR.APPEAR.cloth.length, d), swatch: CAR.APPEAR.cloth[r.cloth] },
    { label: 'NEDEN DÖVÜŞÜYORSUN', value: () => mo.name, change: d => { game.cr.motive = (game.cr.motive + d + 4) % 4; SFX.blip(); }, info: mo.text },
    { label: 'KARİYERE BAŞLA', color: '#89ebbf', act: () => beginCareerNew(), info: 'Sokaklardan arenalara, oradan efsaneye. Usta Varro seni bekliyor.' },
    { label: 'GERİ', act: () => goHome() },
  ];
  const m = menu('create', rows, 242, 30, 228, 15, { back: () => { if (!r.typing) goHome(); } });
  rows.forEach((row, i) => { if (row.swatch) { const y = 30 + (i - m.top) * 15; ctx.fillStyle = OUT; ctx.fillRect(441, y + 3, 9, 7); ctx.fillStyle = row.swatch; ctx.fillRect(442, y + 4, 7, 5); } });
  const info = rows[m.sel].info || o.blurb;
  panel(4, 72, 228, 66);
  wrap(LT(info), 54).slice(0, 6).forEach((l, i) => text(l, 9, 78 + i * 10, 1, '#f4e4c4'));
  text(r.name, 118, 30, 3, '#ffffff', OUT, 'c'); text(o.name + '  -  ' + st.name, 118, 56, 1, '#ffd477', OUT, 'c');
}
function beginCareerNew() {
  const c = crCareer(); game.cr = null; game.career = c; CAR.saveCareer(c);
  const mo = CAR.CH_TEXT.motive[c.motive];
  placeCamp(campRealm());
  startStory([...CAR.CH_TEXT.prologue, { title: c.name, sub: CAR.MOTIVES.find(m => m.id === c.motive).name, text: LT(CAR.MOTIVES.find(m => m.id === c.motive).text) + ' ' + LT(mo.start) }], () => enterCamp());
}
function enterCamp() {
  const c = game.career; if (!c) return goHome();
  game.mode = 'career'; game.match = null; game.paused = game.list = false; game.fin = null; game.zoom = 1; game.timeScale = 1;
  placeCamp(campRealm()); game.state = 'camp'; game.camp = { confirm: false, tip: null };
}
const TIPS = [
  'Zincir kurmak için isabetten sonra yeşil anda tekrar bas. Erken basarsan vuruş sıraya girer, ama çok erken olursa zincir kopar.',
  'W ile zıpla, S ile eğil. Eğilirken J alçak kesik atar: kalkanın altından girer ve bacak koparabilir. Havada J ve K tepeden iner.',
  'Mızrakla düşman dibine girdiyse J sap darbesi, K dönen savuruş yapar. Saplamaya devam etme, uzaklaş.',
  'Aynı hamleyi tekrarlamak onu zayıflatır. Kalabalık çeşitliliği sever, çeşitlilik altını artırır.',
  'Kalkanı son anda kaldırırsan savarsın. Savmanın ardından K ile karşı saldırı ölümcüldür.',
  'Patronlar daha iyi silahlar düşürür. Demircide paran yetiyorsa silahını yükselt, ama yeni silah yeni bir dövüş tarzı demektir.',
  'Kaybedersen yara izi alabilirsin. Yaralar ün getirir, ama ünlü olmak dikkat çeker.',
];
function drawCareerBar(c) {
  panel(0, 0, W, 24);
  text(c.name, 6, 4, 2, '#ffffff'); text('"' + LT(c.nickname) + '"', 6 + textW(LT(c.name), 2) + 8, 9, 1, '#ffd477');
  text('SV ' + c.level, 236, 4, 1, '#97dfd1');
  const need = CAR.xpFor(c.level); ctx.fillStyle = '#3a2e36'; ctx.fillRect(236, 14, 80, 4); ctx.fillStyle = '#62c598'; ctx.fillRect(236, 14, R(80 * Math.min(1, c.xp / need)), 4);
  text(c.xp + ' / ' + need, 320, 13, 1, '#8a9a90');
  text(c.gold + ' ALTIN', W - 6, 4, 1, '#ffd34d', OUT, 'r'); text(c.fame + ' ÜN', W - 6, 14, 1, '#ff9a7a', OUT, 'r');
}
function nextFightInfo(c) {
  const path = CAR.careerPath(c.origin, ROAD_ORDER);
  if (c.done) return { done: true, path };
  const realm = path[c.chapter], boss = c.step === 2, sev = boss && (c.chapter === 3 || c.chapter === 7 || realm === 'olympus');
  return { realm, path, boss, sev, ch: CAR.CH_TEXT.chapters[realm] };
}
function drawCamp() {
  const c = game.career, nf = nextFightInfo(c), cp = game.camp;
  drawCareerBar(c);
  panel(300, 30, 176, 154);
  center; text('KAMP', 388, 36, 2, '#ffcf6d', OUT, 'c');
  const rows = [
    nf.done ? { label: 'EFSANE OLDUN', dim: true, act: () => {} } : { label: nf.sev ? 'DÖVÜŞ: SEVERUS!' : 'SIRADAKİ DÖVÜŞ', color: nf.sev ? '#ff7a6a' : '#89ebbf', act: () => beginCareerFight() },
    { label: 'YETENEKLER' + (c.sp ? '  (' + c.sp + ')' : ''), color: c.sp ? '#ffd477' : null, act: () => { game.state = 'skills'; SFX.blip(); } },
    { label: 'DEMİRCİ VE ZIRHÇI', act: () => { game.state = 'shop'; game.shopTab = game.shopTab || 0; SFX.blip(); } },
    { label: 'LAKAP', value: () => c.nickname, change: d => { const ns = CAR.earnedNicknames(c); c.nickname = ns[(ns.indexOf(c.nickname) + d + ns.length) % ns.length]; player.title = c.nickname; CAR.saveCareer(c); SFX.blip(); } },
    { label: 'KAYIT VE YARALAR', act: () => { game.state = 'record'; SFX.blip(); } },
    { label: 'VARRO İLE KONUŞ', act: () => { cp.tip = (cp.tip == null ? c.chapter : cp.tip + 1) % TIPS.length; enemy.set('win'); SFX.blip(); } },
    { label: cp.confirm ? 'EMİN MİSİN? TEKRAR BAS' : 'YENİ KARİYER', color: '#ff9a7a', act: () => { if (cp.confirm) { CAR.clearCareer(); startCreate(); } else cp.confirm = true; } },
    { label: 'ANA MENÜ', act: () => goHome() },
  ];
  menu('camp', rows, 306, 52, 164, 16, { back: () => goHome() });
  // sıradaki dövüş ve yol haritası
  panel(4, 30, 222, 62);
  if (nf.done) { text('OLİMPOS FETHEDİLDİ', 10, 36, 2, '#ffd477'); text(c.record.w + ' ZAFER  ' + c.record.l + ' YENİLGİ', 10, 58, 1, '#f4e4c4'); }
  else {
    text('BÖLÜM ' + (c.chapter + 1) + ' / ' + nf.path.length, 10, 35, 1, '#97dfd1');
    text(nf.ch?.era || LEVELS[nf.realm].name, 10, 45, 2, '#ffd477');
    text('DÖVÜŞ ' + (c.step + 1) + ' / 3' + (nf.boss ? '   -   ' + LT(nf.sev ? 'SEVERUS' : 'DİYAR EFENDİSİ') : ''), 10, 64, 1, nf.boss ? '#ff9a7a' : '#f4e4c4');
    nf.path.forEach((id, i) => { const x = 12 + i * 17, y = 80; ctx.fillStyle = i < c.chapter ? '#62c598' : i === c.chapter ? '#ffd34d' : '#3a2e36'; ctx.fillRect(x, y, 11, 5); if (i === c.chapter) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 4 + (c.step * 2), y + 1, 2, 3); } });
  }
  if (cp.tip != null) {
    panel(4, 96, 292, 66); text(CAR.MENTOR, 10, 101, 1, '#97dfd1');
    wrap(LT(TIPS[cp.tip]), 70).slice(0, 5).forEach((l, i) => text(l, 10, 112 + i * 10, 1, '#f4e4c4'));
  } else {
    panel(4, 96, 292, 52);
    const it = c.inv.weapons[c.eq.weapon];
    text(CAR.weaponName(it.w, it.tier), 10, 102, 1, '#ffd477');
    text(LT((CAR.ARMORS.find(a => a.id === c.eq.armor) || {}).name || '') + '  /  ' + LT((CAR.HELMS.find(a => a.id === c.eq.helm) || {}).name || ''), 10, 114, 1, '#f4e4c4');
    text(LT('ZIRH') + ' %' + R(player.stats.armor * 100) + '   ' + LT('HASAR') + ' x' + player.stats.dmg.toFixed(2) + '   ' + LT('HIZ') + ' x' + player.stats.speed.toFixed(2), 10, 126, 1, '#97dfd1');
    text([...player.perks].join('  ') || 'Henüz yetenek yok', 10, 137, 1, '#ffcf73');
  }
}
function drawSkills() {
  const c = game.career; drawCareerBar(c);
  panel(240, 30, 236, 120); text('YETENEKLER', 358, 36, 2, '#ffcf6d', OUT, 'c');
  text(c.sp + ' PUAN', 470, 38, 1, c.sp ? '#89ebbf' : '#8a7a68', OUT, 'r');
  const rows = CAR.SKILLS.map(sk => ({ label: sk.name, value: () => c.skills[sk.id] + ' / ' + CAR.MAX_SKILL, act: () => {
    if (c.sp > 0 && c.skills[sk.id] < CAR.MAX_SKILL) { c.sp--; c.skills[sk.id]++; CAR.saveCareer(c); refreshPlayer(); SFX.play('perfect'); enemy.set('win'); } else SFX.blip(); }, sk }));
  rows.push({ label: 'GERİ', act: () => { game.state = 'camp'; } });
  const m = menu('skills', rows, 246, 56, 224, 17, { back: () => { game.state = 'camp'; } });
  const sk = rows[m.sel].sk;
  panel(4, 30, 232, 120);
  if (sk) {
    text(sk.name, 10, 36, 2, '#ffd477'); text(sk.desc, 10, 54, 1, '#c8b8a0');
    sk.perks.forEach(([lv, name, d], i) => { const on = c.skills[sk.id] >= lv; text(lv + '  ' + LT(name), 10, 70 + i * 26, 1, on ? '#89ebbf' : '#9a8e8a'); wrap(LT(d), 54).slice(0, 2).forEach((l, j) => text(l, 18, 80 + i * 26 + j * 9, 1, on ? '#f4e4c4' : '#7a6e6a')); });
    text('ENTER  +1 PUAN', 470, 140, 1, '#97dfd1', OUT, 'r');
  } else text('Her seviyede 2 yetenek puanı kazanırsın.', 10, 40, 1, '#f4e4c4');
}
const SHOP_TABS = ['SİLAHLAR', 'ZIRH', 'MİĞFER', 'KALKAN'];
function shopRows(c) {
  const tab = game.shopTab, buy = (price, fn) => { if (c.gold < price) { SFX.blip(); popup('ALTIN YETMİYOR', player.x, GROUND - 80, '#ff7a6a'); return; } c.gold -= price; fn(); CAR.saveCareer(c); refreshPlayer(); SFX.play('coin'); enemy.set('win'); };
  const eq = (fn) => { fn(); CAR.saveCareer(c); refreshPlayer(); SFX.play('draw', { vol: .6 }); };
  if (tab === 0) {
    const rows = c.inv.weapons.map((it, i) => ({ label: CAR.weaponName(it.w, it.tier), value: () => i === c.eq.weapon ? 'KUŞANDIN' : 'KUŞAN', vcolor: i === c.eq.weapon ? '#89ebbf' : '#ffd477', act: () => eq(() => { c.eq.weapon = i; }) }));
    const tier = clamp(1 + Math.floor(c.chapter / 3), 1, 4);
    for (const w of CAR.SHOP_WEAPONS) {
      if (!WEAPONS[w] || c.inv.weapons.some(x => x.w === w && x.tier >= tier)) continue;
      const price = R(CAR.TIERS[tier].price * (CAR.twoHanded(w) ? 1.2 : 1));
      rows.push({ label: CAR.weaponName(w, tier), value: () => price + ' A', vcolor: c.gold >= price ? '#ffd34d' : '#a05a4a', act: () => buy(price, () => { c.inv.weapons.push({ w, tier }); c.eq.weapon = c.inv.weapons.length - 1; }) });
    }
    return rows;
  }
  const [list, key, inv] = [[CAR.ARMORS, 'armor', 'armors'], [CAR.HELMS, 'helm', 'helms'], [CAR.SHIELDS, 'shield', 'shields']][tab - 1];
  return list.map(a => { const own = c.inv[inv].includes(a.id), on = c.eq[key] === a.id;
    return { label: a.name, value: () => on ? 'KUŞANDIN' : own ? 'KUŞAN' : a.price + ' A', vcolor: on ? '#89ebbf' : own || c.gold >= a.price ? '#ffd34d' : '#a05a4a',
      act: () => own ? eq(() => { c.eq[key] = a.id; }) : buy(a.price, () => { c.inv[inv].push(a.id); c.eq[key] = a.id; }) }; });
}
function drawShop() {
  const c = game.career; drawCareerBar(c);
  panel(236, 28, 240, 238);
  const rows = [{ label: 'BÖLÜM', value: () => SHOP_TABS[game.shopTab], change: d => { game.shopTab = (game.shopTab + d + 4) % 4; game.menus.shop.sel = 0; game.menus.shop.top = 0; SFX.blip(); } }, ...shopRows(c), { label: 'GERİ', act: () => { game.state = 'camp'; } }];
  const m = menu('shop', rows, 242, 34, 224, 15, { max: 14, back: () => { game.state = 'camp'; } });
  panel(4, 30, 228, 56);
  text('ZIRH %' + R(player.stats.armor * 100) + '   HASAR x' + player.stats.dmg.toFixed(2), 10, 36, 1, '#97dfd1');
  text('HIZ x' + player.stats.speed.toFixed(2) + '   ' + player.moves.combos.length + ' KOMBO', 10, 48, 1, '#97dfd1');
  text(CAR.twoHanded(player.weapon) ? 'İki elli silah: kalkan taşınmaz.' : 'Yeni silah yeni bir dövüş tarzı getirir.', 10, 62, 1, '#ffcf73');
  if (m.sel === 0) text('SOL / SAĞ  BÖLÜM DEĞİŞTİR', 10, 74, 1, '#8a7a68');
}
function drawRecord() {
  const c = game.career; drawCareerBar(c);
  panel(240, 30, 236, 236);
  text('KAYIT', 358, 36, 2, '#ffcf6d', OUT, 'c');
  const lines = [['ZAFER', c.record.w], ['YENİLGİ', c.record.l], ['KOPAN UZUV', c.deeds.severs], ['UÇAN KAFA', c.deeds.heads], ['KIRILAN KALKAN', c.deeds.shields], ['KUSURSUZ VURUŞ', c.deeds.perfects], ['SERİ', c.deeds.streak]];
  lines.forEach(([k, v], i) => { text(k, 250, 58 + i * 13, 1, '#f4e4c4'); text(String(v), 466, 58 + i * 13, 1, '#ffd477', OUT, 'r'); });
  text('YARALAR', 250, 156, 1, '#ff9a7a'); text(c.scars.length ? c.scars.map(x => LT(x)).join('  ') : 'YOK', 250, 168, 1, '#f4e4c4');
  text('LAKAPLAR', 250, 186, 1, '#ffcf73'); wrap(CAR.earnedNicknames(c).map(x => LT(x)).join('  '), 54).forEach((l, i) => text(l, 250, 198 + i * 10, 1, '#f4e4c4'));
  menu('record', [{ label: 'GERİ', act: () => { game.state = 'camp'; } }], 250, 244, 216, 16, { back: () => { game.state = 'camp'; } });
}
const CAREER_DRAW = { create: drawCreate, camp: drawCamp, skills: drawSkills, shop: drawShop, record: drawRecord };

// ---------- kariyer dövüşü ----------
function beginCareerFight() {
  const c = game.career, nf = nextFightInfo(c); if (nf.done) return; SFX.start();
  const realm = nf.realm, P = POOLS[realm], rank = [0, 1, 3][c.step];
  game.mode = 'career'; game.match = null; game.sel = LEVEL_ORDER.indexOf(realm); useLevel(realm);
  let v = rivalFor(realm, P.list, rank, false);
  if (nf.sev && realm === 'olympus') v = P.list.find(x => /ARES/.test(x.title)) || P.list.find(x => x.boss) || v;
  const seed = rng(c.chapter * 977 + c.step * 131 + c.record.l * 7 + 3);
  refreshPlayer(realm);
  const spec = incarnate(realm, v, seed);
  if (nf.sev) Object.assign(spec, { name: CAR.RIVAL, title: 'KOPMAZ', bio: null, why: '', pal: careerPal('severus', spec.kind, { cloth: '#2a0c0e', metal: '#3a3440', crest: '#b01818', cape: '#1a0a0c', shield: '#2a0c0e', skin: '#d8a888' }) });
  enemy.configure(spec);
  const k = c.chapter, mul = (nf.boss ? 1.1 : 1) * (nf.sev ? 1.12 : 1);
  enemy.stats = { ...enemy.moves.stats, speed: enemy.moves.stats.speed * Math.min(1.08, 0.84 + k * 0.022) * (nf.sev ? 1.04 : 1), dmg: enemy.moves.stats.dmg * Math.min(1.25, 0.62 + k * 0.05) * mul };
  game.cfight = { realm, boss: nf.boss, sev: nf.sev, rival: enemy.name };
  game.newMatch();
  const pages = [];
  if (c.step === 0 && nf.ch) pages.push({ title: LEVELS[realm].name, sub: nf.ch.era, text: nf.ch.intro });
  if (nf.sev) pages.push({ title: CAR.RIVAL, sub: realm === 'olympus' ? 'SON DÜELLO' : 'EZELİ RAKİP', text: realm === 'olympus' ? nf.ch.intro : CAR.CH_TEXT.rivalLines[c.chapter === 3 ? 0 : 1] });
  if (pages.length) startStory(pages, () => { game.state = 'intro'; game.timer = 0; });
}
function finishCareer(won) {
  const c = game.career, f = game.cfight || {};
  const sc = score(player);
  const r = { ...sc, won, boss: f.boss, finished: !won, rivalWeapon: enemy.baseWeapon, severs: game.deeds.severs, heads: game.deeds.heads, shields: game.deeds.shields, perfects: player.precise, finisher: won };
  const out = CAR.settle(c, r);
  let chapterDone = false;
  if (won) { c.step++; if (c.step >= 3) { c.step = 0; c.chapter++; chapterDone = true; if (f.realm === 'olympus') c.done = true; } }
  CAR.saveCareer(c);
  game.cres = { r, out, chapterDone, realm: f.realm, sev: f.sev };
  game.menus.cres = { sel: 0, top: 0 };
}
function afterCareer() {
  const c = game.career, R0 = game.cres, pages = [];
  if (R0.chapterDone && CAR.CH_TEXT.chapters[R0.realm]) pages.push({ title: LEVELS[R0.realm].name, sub: 'BÖLÜM TAMAMLANDI', text: CAR.CH_TEXT.chapters[R0.realm].outro });
  if (R0.r.won && R0.sev && R0.realm !== 'olympus') pages.push({ title: CAR.RIVAL, sub: 'EZELİ RAKİP', text: CAR.CH_TEXT.rivalLines[2] });
  if (c.done && R0.chapterDone) pages.push({ title: 'EFSANE', sub: c.name + '  "' + LT(c.nickname) + '"', text: CAR.CH_TEXT.motive[c.motive].end });
  props.length = 0; emitters.length = 0;
  if (pages.length) { placeCamp(campRealm()); startStory(pages, () => enterCamp()); } else enterCamp();
}
function drawCareerResult() {
  const R0 = game.cres; if (!R0) return;
  const { r, out } = R0, c = game.career;
  panel(60, 34, 360, 200);
  text(r.won ? 'ZAFER!' : 'YENİLDİN', W / 2, 42, 4, r.won ? '#ffd34d' : '#e23a2a', OUT, 'c');
  center(r.grade + '   /   ' + LT('Zamanlama') + ' %' + r.timing + '   /   ' + LT('Çeşitlilik') + ' ' + r.styles, 76, 1, '#f4e4c4');
  const lines = [['DENEYİM', '+' + out.xp, '#62c598'], ['ALTIN', '+' + out.gold, '#ffd34d'], ['ÜN', '+' + out.fame, '#ff9a7a']];
  if (out.levels) lines.push(['SEVİYE ATLADIN', 'SV ' + c.level + '  +' + out.levels * 2 + ' PUAN', '#89ebbf']);
  if (out.loot) lines.push(['GANİMET', CAR.weaponName(out.loot.w, out.loot.tier), '#ffcf73']);
  if (out.scar) lines.push(['YARA İZİ', out.scar, '#ff7a6a']);
  for (const n of out.nick) lines.push(['YENİ LAKAP', n, '#ffcf73']);
  if (game.deeds.severs || game.deeds.heads) lines.push(['KOPARDIĞIN', game.deeds.severs + ' ' + LT('UZUV') + '  ' + game.deeds.heads + ' ' + LT('KAFA'), '#d22a24']);
  lines.slice(0, 8).forEach(([k, v, col], i) => { text(k, 80, 94 + i * 13, 1, '#c8b8a0'); text(v, 400, 94 + i * 13, 1, col, OUT, 'r'); });
  if (!r.won) center('Kampa dön, güçlen ve tekrar dene.', 200, 1, '#ff9a7a');
  menu('cres', [{ label: 'DEVAM', act: () => afterCareer() }], 180, 212, 120, 18);
}
function drawCareerIntro() {
  const c = game.career, f = game.cfight || {}, nf = nextFightInfo(c);
  panel(6, 30, 468, 168);
  center('BÖLÜM ' + (c.chapter + 1) + '   ' + LV.def.name + '   -   DÖVÜŞ ' + (c.step + 1) + ' / 3', 38, 2, '#ffd477');
  ctx.fillStyle = '#140f18e6'; ctx.fillRect(14, 58, 220, 76); ctx.fillStyle = '#d5a454'; ctx.fillRect(14, 58, 220, 1); ctx.fillRect(14, 133, 220, 1);
  text('SEN', 19, 63, 1, '#97dfd1'); text(c.name, 19, 72, 2, '#ffffff'); text('"' + LT(c.nickname) + '"', 229, 76, 1, '#ffd477', OUT, 'r');
  text('SV ' + c.level + '   ' + c.record.w + ' - ' + c.record.l, 19, 90, 1, '#f4e4c4');
  const it = c.inv.weapons[c.eq.weapon]; text(f.realm === 'alley' || f.realm === 'boxing' ? 'SİLAHSIZ' : CAR.weaponName(it.w, it.tier), 19, 100, 1, '#f4e4c4');
  text([...player.perks].slice(0, 3).join('  '), 19, 112, 1, '#ffcf73');
  drawBio(enemy, 246, 58, f.sev ? 'EZELİ RAKİP' : f.boss ? 'DİYAR EFENDİSİ' : 'RAKİP');
  const line = f.sev ? CAR.CH_TEXT.rivalLines[c.chapter === 3 ? 0 : 1] : enemy.why;
  wrap(LT(line || LV.def.intro), 104).slice(0, 2).forEach((l, i) => center(l, 142 + i * 10));
  center(LV.def.teaches + '   /   ' + LV.def.intro, 166, 1, '#97dfd1');
  if (game.timer >= 150 && (game.tick >> 5) & 1) center('ENTER   DÖVÜŞ', 182, 2, '#ffffff');
}

// ============================================================
//  Değişken hava ve canlı haritalar (pixelfx hava/canlı efektleri)
// ============================================================
const WX = {
  default: { name: null },
  clear: { name: 'HAVA AÇTI', clear: true },
  rain: { name: 'YAĞMUR BAŞLADI', fx: 'rain', loops: { rain: .55 }, slip: true, dark: .08, tip: 'Zemin kaygan' },
  storm: { name: 'FIRTINA KOPTU', fx: 'rain', loops: { rain: .75, wind: .35 }, slip: true, lightning: true, dark: .22, tip: 'Yıldırım düşebilir' },
  fog: { name: 'SİS ÇÖKTÜ', fx: 'fog', tint: ['#a8b0c0', .16] },
  snow: { name: 'KAR YAĞIYOR', fx: 'snow', loops: { wind: .2 }, cold: true, tip: 'Soğuk: nefes yavaş toparlanır' },
  blizzard: { name: 'TİPİ BAŞLADI', fx: 'blizzard', loops: { wind: .6 }, cold: true, dark: .14, tip: 'Soğuk: nefes yavaş toparlanır' },
  leaves: { name: 'RÜZGÂR ÇIKTI', fx: 'leaves', loops: { wind: .35 } },
  sand: { name: 'KUM FIRTINASI', fx: 'fog', palette: ['#2a1a10', '#4a301c', '#6e4a2c', '#94683e', '#b88a54', '#d4ac70', '#ead092', '#fff0c8'], loops: { wind: .6 }, tint: ['#d0904a', .26], tip: 'Görüş azaldı' },
};
const REALM_WX = {
  rome: ['default', 'default', 'rain', 'storm', 'fog'], alley: ['default', 'rain', 'fog', 'storm'], hellas: ['default', 'leaves', 'rain', 'storm'],
  egypt: ['default', 'default', 'sand', 'clear'], north: ['default', 'blizzard', 'fog', 'clear'], japan: ['default', 'rain', 'fog', 'leaves'],
  steppe: ['default', 'rain', 'storm', 'leaves', 'sand'], ottoman: ['default', 'rain', 'snow', 'leaves'], teuton: ['default', 'storm', 'fog', 'snow'],
  tilt: ['default', 'rain', 'fog', 'leaves'], olympus: ['default', 'storm', 'fog'], boxing: ['default'],
  plasma: ['default'], cyber: ['rain', 'rain', 'storm', 'fog'], ninja: ['default', 'fog', 'rain', 'leaves'], pirate: ['default', 'storm', 'rain', 'fog'],
};
const WXFX = { rain: FX.rain, fog: FX.fog, snow: FX.snow, blizzard: FX.blizzard, leaves: FX.leaves };
function setWeather(id, announce) {
  const d = LV.def, w = WX[id] || WX.default;
  game.wx = id; game.wxDef = w;
  fxWeather.clear();
  if (id === 'default' || (!w.fx && !w.clear)) { if (d.weather) for (const [x, s] of [[160, 11], [400, 23]]) fxWeather.spawn(d.weather.mod, { x, y: 262, seed: s, ...(d.weather.palette ? { palette: d.weather.palette } : {}) }); }
  else if (w.fx) for (const [x, s] of [[160, 11], [400, 23]]) fxWeather.spawn(WXFX[w.fx], { x, y: 262, seed: s, ...(w.palette ? { palette: w.palette } : {}) });
  if (d.weather2 && id !== 'blizzard' && id !== 'sand') for (const [x, s] of [[160, 5], [400, 9]]) fxWeather.spawn(d.weather2.mod, { x, y: 262, seed: s });
  for (const c of LIFE[LV.id]?.fx || []) for (const [x, s] of c.at) fxWeather.spawn(FX[c.mod], { x, y: c.y, seed: s });
  SFX.weather(w.loops || {});
  if (announce && w.name) { game.wxNote = { s: w.name, tip: w.tip || '', t: 150 }; if (w.lightning) game.strike(); }
}
function rollWeather(first) {
  if (game.mode === 'practice') return setWeather('default');
  const opts = REALM_WX[LV.id] || ['default'];
  if (first) return setWeather(Math.random() < 0.55 ? 'default' : pick(opts), true);
  if (Math.random() < 0.45) { const n = pick(opts.filter(o => o !== game.wx)); if (n) setWeather(n, true); }
}
function tickWeather() {
  const w = game.wxDef; if (!w) return;
  if (game.state === 'fight' && game.tick % 60 === 0 && Math.random() < 1 / 50) rollWeather(false);
  if (w.lightning && game.state === 'fight' && Math.random() < 1 / 420) game.strike();
  if (game.wxNote && --game.wxNote.t <= 0) game.wxNote = null;
}
function drawWeatherNote() {
  const n = game.wxNote; if (!n || game.state !== 'fight' && game.state !== 'intro') return;
  ctx.globalAlpha = Math.min(1, n.t / 30); text(n.s, W / 2, 62, 2, '#cfe4ff', OUT, 'c'); if (n.tip) text(n.tip, W / 2, 80, 1, '#9fb8d8', OUT, 'c'); ctx.globalAlpha = 1;
}
// ---- canlı haritalar: kafesli aslanlar, sokak köpeği, kurt ulumaları, yarasa ve kelebekler ----
const LIFE = {
  rome: { cages: [{ x: 640, kind: 'lion' }, { x: 86, kind: 'lion' }] },
  alley: { dog: true },
  north: { howl: true },
};
function lifeSetup() {
  const L = LIFE[LV.id] || {};
  game.life = { cages: (L.cages || []).map(c => ({ ...c, beasts: [0, 1].map(i => ({ x: rnd(-18, 18), v: pick([-1, 1]) * rnd(.15, .3), roar: 0, rest: R(rnd(0, 200)), ph: rnd(0, 6) })) })),
    dog: L.dog ? { x: -40, v: .55, bark: 0, wait: 300 } : null, howl: L.howl ? R(rnd(600, 1400)) : 0, mood: 0 };
}
function tickLife() {
  const G = game.life; if (!G) return;
  const hype = game.excite > .85 && game.state !== 'title';
  for (const c of G.cages) for (const b of c.beasts) {
    b.ph += .12;
    if (b.roar > 0) { b.roar--; continue; }
    if (b.rest > 0) { b.rest--; } else { b.x += b.v; if (Math.abs(b.x) > 20) { b.v *= -1; b.x = clamp(b.x, -20, 20); } if (Math.random() < .004) b.rest = R(rnd(60, 220)); }
    if ((hype && Math.random() < .006) || Math.random() < .0004) { b.roar = 70; b.rest = 30; if (Math.abs(game.cam + W / 2 - c.x) < 330) SFX.play('lionroar', { vol: .5, rate: rnd(.9, 1.08) }); }
  }
  const d = G.dog;
  if (d) {
    if (d.wait > 0) { d.wait--; if (d.wait === 0) { d.v = pick([-1, 1]) * rnd(.45, .7); d.x = d.v > 0 ? -30 : WW + 30; } }
    else { if (d.bark > 0) d.bark--; else d.x += d.v; if (Math.random() < .004 && d.bark <= 0) { d.bark = 40; SFX.play('dogbark', { vol: .4, rate: rnd(.9, 1.1) }); } if (d.x < -40 || d.x > WW + 40) d.wait = R(rnd(400, 1200)); }
  }
  if (G.howl && --G.howl <= 0) { G.howl = R(rnd(900, 2000)); SFX.play('wolfhowl', { vol: .32, rate: rnd(.92, 1.05) }); }
}
function drawLion(x, y, f, b) {
  const g = ctx, roar = b.roar > 0, walk = b.rest <= 0 && !roar, leg = walk ? Math.sin(b.ph * 2) * 1.5 : 0;
  const body = '#c8924a', dark = '#8a5a2a', mane = roar ? '#6a3416' : '#7a4218';
  g.fillStyle = '#140c0c'; g.fillRect(R(x - 10), R(y - 11), 20, 9);
  g.fillStyle = body; g.fillRect(R(x - 9), R(y - 10), 18, 7); g.fillStyle = '#e0b070'; g.fillRect(R(x - 8), R(y - 10), 16, 2);
  g.fillStyle = dark; g.fillRect(R(x - 8 + leg), R(y - 3), 3, 3); g.fillRect(R(x - 4 - leg), R(y - 3), 3, 3); g.fillRect(R(x + 3 + leg), R(y - 3), 3, 3); g.fillRect(R(x + 6 - leg), R(y - 3), 3, 3);
  seg(g, { x: x - 8 * f, y: y - 7 }, { x: x - 12 * f, y: y - 10 + Math.sin(b.ph) }, 1, dark); dot(g, x - 12 * f, y - 10 + Math.sin(b.ph), 2, '#3a1a0a');
  const hx = x + 9 * f, hy = y - 11 - (roar ? 2 : 0);
  dot(g, hx, hy, 12, '#140c0c'); dot(g, hx, hy, 11, mane); dot(g, hx + f * 2, hy + 0.5, 6, body);
  g.fillStyle = '#140c0c'; g.fillRect(R(hx + f * 2), R(hy - 1), 1, 1);
  if (roar) { g.fillStyle = '#5a0a0a'; g.fillRect(R(hx + f * 2 - (f < 0 ? 2 : 0)), R(hy + 1), 3, 2); g.fillStyle = '#fff'; g.fillRect(R(hx + f * 3), R(hy + 1), 1, 1); }
}
function drawLife() {
  const G = game.life; if (!G) return;
  for (const c of G.cages) {
    const x0 = c.x - 30, y0 = 186, y1 = 214;
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(x0, y0, 60, y1 - y0);
    ctx.fillStyle = '#4a3628'; ctx.fillRect(x0, y0 + 10, 60, y1 - y0 - 10);
    ctx.fillStyle = '#7a6040'; for (let i = 0; i < 14; i++) ctx.fillRect(x0 + ((i * 37) % 58), y1 - 3 + (i % 2), 2, 1);
    for (const b of c.beasts) drawLion(c.x + b.x, y1 - 1, b.v >= 0 ? 1 : -1, b);
    for (let i = 0; i <= 10; i++) { ctx.fillStyle = '#1a1416'; ctx.fillRect(x0 + i * 6, y0, 1, y1 - y0); ctx.fillStyle = '#7a7078'; ctx.fillRect(x0 + i * 6 + 1, y0, 1, y1 - y0); }
    ctx.fillStyle = '#6a6068'; ctx.fillRect(x0 - 1, y0 - 2, 62, 2); ctx.fillRect(x0 - 1, y1 - 1, 62, 2);
    ctx.fillStyle = '#8a7a60'; ctx.fillRect(x0 + 2, y0 - 2, 56, 1);
  }
  const d = G.dog;
  if (d && d.wait <= 0) {
    const f = d.v >= 0 ? 1 : -1, x = d.x, y = 216, leg = d.bark > 0 ? 0 : Math.sin(game.tick * .4) * 1.5, c = '#5a4232';
    ctx.fillStyle = '#140c0c'; ctx.fillRect(R(x - 6), R(y - 6), 12, 4); ctx.fillStyle = c; ctx.fillRect(R(x - 5), R(y - 5), 10, 3);
    ctx.fillRect(R(x - 4 + leg), R(y - 2), 1, 2); ctx.fillRect(R(x + 3 - leg), R(y - 2), 1, 2);
    dot(ctx, x + 6 * f, y - 6 - (d.bark > 0 ? 1 : 0), 4, c); ctx.fillRect(R(x + 7 * f), R(y - 5), 2 * f || 1, 1);
    seg(ctx, { x: x - 5 * f, y: y - 5 }, { x: x - 8 * f, y: y - 8 + Math.sin(game.tick * .5) }, 1, c);
  }
}

for (const id of LEVEL_ORDER) buildLevel(id);
useLevel('rome');
player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1);
addEventListener('keydown', e => { if (e.code === 'KeyM') SFX.toggle(); });
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(100, now - last) * game.timeScale; last = now;
  while (acc >= 1000 / 60) { game.step(); if (!game.paused) { fxWeather.update(1 / 60); fxWorld.update(1 / 60 * (game.state === 'ko' ? game.timeScale : 1)); } for (const k in pressed) delete pressed[k]; acc -= 1000 / 60; }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// ---------- opengame test sözleşmesi: window.__omGame (getState / runSelfTests / sendAction / tuning) ----------
const PHASE = { story: 'menu', title: 'menu', select: 'menu', class:'menu', complete:'over', tilt:'playing', finish: 'playing', intro: 'playing', fight: 'playing', ko: 'playing', end: 'over' };
const finite = o => Object.values(o).every(v => typeof v !== 'number' || Number.isFinite(v));
window.__omGame = {
  get phase() { return PHASE[game.state]; },
  getState() {
    const f = F => ({ kind:F.kind, tired:F.tired, combo:F.combo, timing:F.verdict, x: +F.x.toFixed(1), hp: +F.hp.toFixed(1), st: +F.st.toFixed(1), state: F.state, dead: F.dead });
    return { phase: PHASE[game.state], state: game.state, mode:game.mode, difficulty:game.difficulty.id, linkEndMs:linkEnd(player), paused:game.paused, level:LV.id, step:game.match?.step, round: game.round, wins: [...game.wins], player: f(player), enemy: f(enemy), fx: fxWorld.list.length, audioReady: SFX.ready };
  },
  sendAction(a) { if (a && a.key) { pressed[a.key] = true; keys[a.key] = !!a.hold; if (!a.hold) setTimeout(() => keys[a.key] = false, 80); } },
  tuning: { get: () => ({ ...TUNE }), set: (id, v) => { if (id in TUNE) TUNE[id] = v; } },
  runSelfTests() {
    const r = {};
    const test = { st: 10, penalty: 0, combo: 1, buffer: {} };
    spend(test, 12);
    r.exhaustion = { pass: test.st === 0 && test.tired, detail: 'Dayanıklılık tükendi' };
    breakChain(test, timing(0));
    r.early = { pass: test.broken && !test.combo && !test.buffer && test.penalty > 0, detail: test.verdict };
    r.difficulty = {pass:difficulties.includes(game.difficulty) && linkEnd(player)>=linkEnd(enemy),detail:game.difficulty.name};
    r.window = {pass:timing(msF(TUNE.linkStartMs))==='KUSURSUZ' && timing(msF(TUNE.linkEndMs)+1)==='GEÇ',
      detail:TUNE.linkStartMs+'–'+TUNE.linkEndMs+' ms'};
    const factors = ['J','J','J','K'].map(id => repeatFactor(test, id));
    r.repeat = { pass: factors.join() === [1,TUNE.repeat2,TUNE.repeat3,1].join(), detail: factors.join() };
    r.campaign = {pass:testRoad(ROAD_ORDER,LEVELS), detail:ROAD_ORDER.length*4+1+' düello ve kayıt döngüsü'};
    r.combos = { pass: Object.values(MOVES).every(m => m.combos.length >= 6 && m.combos.every(c => c.move.dmg && c.move.cost && c.window[1] > c.window[0])), detail: Object.keys(MOVES).length+' sınıf' };
    r.tilt = {pass:typeof LEVELS.tilt.ride==='function' && !!WEAPONS.arming && (game.state !== 'tilt' || [player,enemy].every(f=>Number.isFinite(f.mountY))),detail:'Atlı ve yaya evreleri'};
    r.rhythm = {pass:SFX.pulse()<=.301,detail:'100 BPM davul'};
    r.archery = {pass:LV.id!=='steppe' || [player,enemy].every(F=>F.ammo==null || (F.ammo>=0 && F.ammo<=6)),detail:'Ok sınırı'};
    r.egypt = {pass:MOVES.medjay.special.kind==='hook' && LEVELS.egypt.hazards[0].type==='sand',detail:'Hopeş ve kayan kum'};
    r.spear = {pass:WEAPONS.dory.reach > WEAPONS.xiphos.reach,detail:'Mızrak ve kısa kılıç'};
    r.alley = {pass:!!(WEAPONS.bottle && WEAPONS.club && MOVES.brawler.special.knock),detail:'Tutuş, silah ve aparkat'};
    r.realms = {pass: LEVEL_ORDER.every(id=>{
      const d=LEVELS[id];return d.build.length===7 && d.fin.length>=3 && d.fin.every(k=>FINISHERS[k]) && d.teaches && d.unlock && d.hazards && d.aiProfile && !!d.intro;
    }),detail:LEVEL_ORDER.join(', ')};
    r.legends = { pass: LEVEL_ORDER.every(id => POOLS[id] && POOLS[id].list.length >= 5 && POOLS[id].list.every(v => WEAPONS[v.spec.weapon] && PALS[v.spec.pal] && MOVES[v.spec.kind] && (!v.look || LOOKS[v.look])) && STORY.chapters[id]?.rivals.length === 4 && bioFor(id, POOLS[id].list[0])),
      detail: LEVEL_ORDER.map(id => id + ':' + (POOLS[id]?.list.length || 0)).join(' ') };
    r.story = { pass: ROAD_ORDER[ROAD_ORDER.length - 1] === 'olympus' && !!POOLS.olympus.list.find(v => v.final) && [0,1,2,3].every(k => rivalFor('rome', POOLS.rome.list, k, false)) && new Set([0,1,2].map(k => rivalFor('rome', POOLS.rome.list, k, false))).size === 3, detail: ROAD_ORDER.length + ' diyar, final Zeus' };
    r.ready = { pass: !!LSTAND.atlas && Object.keys(BUILT).length === LEVEL_ORDER.length, detail: `${LV.id}: ${crowd.length} seyirci, ${Object.keys(BUILT).length} bölüm` };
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
window.__game = { game, player, enemy, ai, keys, pressed, fxWorld, TUNE, MOVES, FIGHTERS, ROAD_ORDER, FINISHERS, useLevel, LEVELS, road, POOLS, beginRoad, afterRoad, setWeather, startLock, LEVEL_ORDER, CAR, beginCareerFight, enterCamp, get LV() { return LV; } };

