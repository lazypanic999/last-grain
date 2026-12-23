// Arena — 2D pixel art 1v1 düello. pixelfx (efektler), earshot + sfxwright (sesler), opengame (oyun hissi kuralları,
// tuning.json ve window.__omGame test kancası sözleşmesi) ile.
import { makeGrit } from './grit.js';
import { makeMeasure } from './measure.js';
import { makeFeel } from './feel.js';
import { makeEntry } from './entry.js';
import { makeUI } from './ui.js';
import { makeInput, makeTriggers } from './input.js';
import * as CAR from './career.js';
import { readRoad, writeRoad, encounter, record, score, testRoad } from './campaign.js';
import { paintScenery, drawLive } from './scenery.js';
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
import { makeBrutal } from './brutal.js';
import { makeStage } from './stage.js';
import { type as setType, typeW, wrapType } from './lettering.js';
import { makeShout } from './shout.js';
import { makeSnow } from './snow.js';
import { L as LT, lang, setLang, MISSED } from './lang.js';
window.__missed = MISSED;
import { legendKit, rivalFor, bodyFor, pairFor, nameFor, bioFor, STORY, WHY, rng, addEra } from './legends.js';
import { HEROES, heroFor, dressHeroes } from './heroes.js';
import { applyLooks } from './herolook.js';
import * as CROWDART from './stands.js';
import { portrait as facePortrait, bust as bigBust, clip as bustClip, still as bustStill, faceId, PW, PH } from './portrait.js';
import { BUILD } from './headdata.js';
import { FACES } from './portraitdata.js';
import { PB, onBuf, bone } from './sprite.js';
import { makeFigure, HEADS } from './figure.js';
import { lion, dog, thing } from './beasts.js';
import * as DU from './duels.js';
import * as CON from './conscience.js';
import * as CEV from './events.js';
import { lastWords, selfTest as wordsTest } from './lastwords.js';
import { makeRun } from './gauntlet.js';
import { makeHall } from './hall.js';
import { makeOaths } from './oath.js';
import { SFX } from './audio.js';
import { FX, PAL, FxLayer, LoopStrip } from './fx.js';
import { floorOf, selfTest as floorTest } from './ground.js';
import { makeBody } from './body.js';
import { makeMotion } from './motion.js';
import { makeWeight } from './weight.js';

// Oyun hissi ayarları: opengame game-feel tablosuna göre (orta vuruş 45–70 ms donma / 0.25–0.45 travma,
// ağır 80–120 ms / 0.55–0.85). tuning.json yüklenirse üzerine yazar.
const TUNE = {
  linkStartMs: 30, linkEndMs: 420, bufferMs: 190, lightCost: 10, heavyCost: 21, specialCost: 26, missCost: 7, missMs: 220, earlyMs: 120, repeat2: 0.82, repeat3: 0.6, refund: 6, parryMs: 95,
  hitstopLightMs: 78, hitstopHeavyMs: 145, hitstopBlockMs: 55, hitstopKoMs: 220, shakeMax: 13, shakeScale: 1.35, kick: 7, traumaDecay: 1.5, animFps: 30, rays: 1, gore: 1.7,
  dmgScale: 0.38, blood: 1.4, heavySlow: 0.5, heavySlowFrames: 8, zoomPunch: 0.06 };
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
// SS: ekran süper örnekleme. Oyun mantığı 480x270 birimde kalır, tuval 960x540 çizilir;
// dövüşçüler ve yeni çizimler bu yarım piksellerde detay kazanır (HS: o an çizilen katmanın ölçeği).
const SS = 2;
cv.width = W * SS; cv.height = H * SS;
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
ctx.setTransform(SS, 0, 0, SS, 0, 0);
let LW = 1;                                             // uzuv kalınlık çarpanı: kameraya yakın olan büyür
let HS = 1;
const rawRect = CanvasRenderingContext2D.prototype.fillRect;
const rr = (g, x, y, w, h) => g._px ? g.fillRect(x, y, w, h) : rawRect.call(g, x, y, w, h);   // PixBuf ya da gerçek tuval
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// iki kemikli uzuv: kökten (o) hedefe (t); side dizin/dirseğin büküldüğü yön. Hedef uzaksa uzuv gerilir.
const solveLimb = (o, t, a, b, side) => {
  const dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy) || .01, m = clamp(d, Math.abs(a - b) + .5, a + b - .2), k = (a * a - b * b + m * m) / (2 * m), h = Math.sqrt(Math.max(0, a * a - k * k)) * side, ux = dx / d, uy = dy / d;
  return { x: o.x + ux * k + uy * h, y: o.y + uy * k - ux * h };
};
// ikinci elin kabzadaki yeri: kılıçta kabza dibi, uzun sapta öne doğru
const gripGap = w => WEAPONS[w]?.shaft || /naginata|daneaxe|poleaxe|teber|yari|trident|bident/.test(w) ? 11 : -4;
const FREE_LEGS = new Set(['kick', 'hit', 'stagger', 'down', 'wake', 'dying', 'dead', 'fin']);
const R = Math.round;

// ekranı doldur: tam sayı ölçek ekranın %90'ını kaplıyorsa onu kullan (en keskin piksel), değilse kesirli ölçekle doldur
function fit() {
  const cw = W * SS, ch = H * SS, exact = Math.min(innerWidth / cw, innerHeight / ch), whole = Math.floor(exact);
  const s = whole >= 1 && whole / exact >= 0.9 ? whole : exact;
  cv.style.width = R(cw * s) + 'px'; cv.style.height = R(ch * s) + 'px';
}
addEventListener('resize', fit); fit();
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !game.cr?.typing && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFullscreen(); });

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
// HS>1 iken (yarım piksel katmanı) fırça gerçek çözünürlükte çizilir: kenarlar yumuşak basamaklı olur.
function dot(g, x, y, d, c) {
  if (g._px && c === OUT) return;                         // kenarı katman çizer
  if (HS === 1 && g._ss) { g.fillStyle = c; const k = g._ss, X = R(x * k), Y = R(y * k), D = R(d * k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (D <= k) rr(g, X, Y, k, k); else for (const [dy, dx, w] of brush(D)) rr(g, X + dx, Y + dy, w, 1); g.restore(); return; }
  g.fillStyle = c; x = R(x); y = R(y);
  if (HS !== 1) { const D = R(HS > 2 && c === OUT && d > 2 ? (d - 1.3) * HS : d * HS); if (D <= HS) { rr(g, x, y, HS, HS); return; } for (const [dy, dx, w] of brush(D)) rr(g, x + dx, y + dy, w, 1); return; }
  if (d <= 1) { g.fillRect(x, y, 1, 1); return; }
  for (const [dy, dx, w] of brush(d)) g.fillRect(x + dx, y + dy, w, 1);
}
function seg(g, a, b, d, c) {
  if (g._px) { if (c !== OUT) bone(g, a, b, [d, d], [c, c, c]); return; }
  if (HS === 1 && g._ss) { const k = g._ss; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); HS = k; try { seg(g, { x: a.x * k, y: a.y * k }, { x: b.x * k, y: b.y * k }, d, c); } finally { HS = 1; g.restore(); } return; }
  const dx = b.x - a.x, dy = b.y - a.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
  g.fillStyle = c;
  const D = HS !== 1 ? R(HS > 2 && c === OUT && d > 2 ? (d - 1.3) * HS : d * HS) : d, rows = D <= 1 ? [[0, 0, 1]] : brush(D);
  for (let i = 0; i <= n; i++) {
    const x = R(a.x + dx * i / n), y = R(a.y + dy * i / n);
    for (const [ry, rx, w] of rows) rr(g, x + rx, y + ry, w, 1);
  }
}
const OUT = '#1d120c';
// Efektler mantık pikselinde, düz renkle çizilir. Saydamlık yerine 4x4 seyreltme (lv 0..1): sönen iz yumuşamaz, pikselleri eksilir.
const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const thin = (x, y, lv) => lv >= 1 || BAY4[(x & 3) + (y & 3) * 4] < lv * 16;
function pxRow(x0, x1, y, lv) { if (lv >= 1) { if (x1 >= x0) ctx.fillRect(x0, y, x1 - x0 + 1, 1); return; } for (let x = x0; x <= x1; x++) if (thin(x, y, lv)) ctx.fillRect(x, y, 1, 1); }
function pxPoly(pts, c, lv = 1) {
  let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } ctx.fillStyle = c;
  for (let y = Math.floor(y0); y <= y1; y++) { const Y = y + .5; let a = 1e9, b = -1e9;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p.y <= Y) === (q.y <= Y)) continue; const x = p.x + (q.x - p.x) * (Y - p.y) / (q.y - p.y); a = Math.min(a, x); b = Math.max(b, x); }
    if (b >= a) pxRow(R(a), R(b), y, lv); }
}
// wa ve wb uçlardaki, wm ortadaki kalınlık
function pxLine(a, b, c, w = 1, lv = 1, wa = w, wb = w) {
  const dx = b.x - a.x, dy = b.y - a.y, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), flat = Math.abs(dx) > Math.abs(dy); ctx.fillStyle = c;
  for (let i = 0; i <= n; i++) { const t = i / n, k = Math.sin(t * Math.PI), e = wa + (wb - wa) * t, h = Math.max(1, R(e + (w - e) * k)), x = R(a.x + dx * t), y = R(a.y + dy * t), o = h >> 1;
    for (let j = 0; j < h; j++) { const X = flat ? x : x + j - o, Y = flat ? y + j - o : y; if (thin(X, Y, lv)) ctx.fillRect(X, Y, 1, 1); } }
}
function pxRing(x, y, rx, ry, c, lv = 1) {
  ctx.fillStyle = c; const n = Math.max(12, Math.ceil(rx * 6)); let px = 1e9, py = 1e9;
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, X = R(x + Math.cos(a) * rx), Y = R(y + Math.sin(a) * ry); if (X === px && Y === py) continue; px = X; py = Y; if (thin(X, Y, lv)) ctx.fillRect(X, Y, 1, 1); }
}
function pxPuff(x, y, r, c, cl, lv) { x = R(x); y = R(y); for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + .6 - j * j)); ctx.fillStyle = j < -r * .2 ? cl : c; pxRow(x - w, x + w, y + j, lv); } }
function limb(g, a, b, d, c) { if (!g._px) seg(g, a, b, d + 2 / HS, OUT); seg(g, a, b, d, c); }
function poly(g, pts, c) {
  const k = HS === 1 && g._ss ? g._ss : 1;                       // katman tuvali 2x ise yarım piksel satırlar
  if (k !== 1) pts = pts.map(p => ({ x: p.x * k, y: p.y * k }));
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  g.fillStyle = c;
  if (k !== 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
    const xs = [], yy = y + 0.5;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a.y <= yy && b.y > yy) || (b.y <= yy && a.y > yy)) xs.push(a.x + (yy - a.y) / (b.y - a.y) * (b.x - a.x));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) { const xa = R(xs[i]), xb = R(xs[i + 1]); if (xb > xa) rr(g, xa, y, xb - xa, 1); }
  }
  if (k !== 1) g.restore();
}
function polyOut(g, pts, c) { poly(g, pts, c); if (g._px) return; for (let i = 0; i < pts.length; i++) seg(g, pts[i], pts[(i + 1) % pts.length], 1, OUT); }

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
const upTr = s => lang() === 'en' ? s.toUpperCase() : s.toLocaleUpperCase('tr-TR');
// boy → piksel serif (js/type.js): 1 arayüz, 2-4 başlık, 5 ve üstü dev yazı
const FACE = [, 'ui', 'h2', 'h3', 'h4', 'h5'];
function textW(s, sc) { return typeW(upTr(LT(String(s))), FACE[Math.min(5, Math.max(1, R(sc)))]) / SS * Math.max(1, sc / 5); }
function text(s, x, y, sc = 1, c = '#fff', sh = OUT, align = 'l') {
  s = upTr(LT(String(s))); const f = FACE[Math.min(5, Math.max(1, R(sc)))], k = Math.max(1, sc / 5), u = k / SS;
  if (sc > 1) y += (5 * sc - (sc >= 5 ? 41 * u : [, 5, 7, 10.5, 14.5][R(sc)])) / 2; // eski yazının dikey merkezinde kalsın
  setType(ctx, s, x, y, f, c, { u, align, shadow: sh || undefined, sd: sc > 1 ? 2 : 1 });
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

function layer(p, h = H) { const w = Math.ceil(W + (WW - W) * p) + 2; const [c, g] = mkCanvas(w * SS, h * SS); g.setTransform(SS, 0, 0, SS, 0, 0); g._ss = SS; return { c, g, p, w, h }; }
let LSKY, LFAR, LSTAND, LARENA, LAWN, LFORE;
const [decals, dcx] = mkCanvas(WW, H);
let crowd = [];

function buildLight() { // köşe karartması: dört basamak, dama geçişli
  const [v, vg] = mkCanvas(W, H), id = vg.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - W / 2) / (W / 2), dy = (y - H * 0.45) / (H * 0.62), a = clamp((Math.sqrt(dx * dx * 0.8 + dy * dy) - 0.78) * 1.2, 0, 0.42) * 8, i = (y * W + x) * 4;
    id.data[i] = 20; id.data[i + 1] = 10; id.data[i + 2] = 26; id.data[i + 3] = (Math.floor(a) + (a % 1 > bay(x, y) ? 1 : 0)) / 8 * 255;
  }
  vg.putImageData(id, 0, 0);
  return { vig: v };
}

let LIGHT;
function buildWorld() { LIGHT = buildLight(); }
function drawLayer(L, cam) { ctx.drawImage(L.c, -R(cam * L.p), 0, L.w, L.h); }
// ---------- canlı seyirciler ----------
// Her seyirci kendi bedeni, kıyafeti, şapkası ve huyuyla çizilir (6 kare: oturur, sola/sağa bakar, alkışlar,
// tek kol kaldırır, iki kolla ayağa fırlar). Kafalar dövüşü izler, bazıları yanındakiyle konuşur, kalabalık
// vuruşlara gecikmeli tepki verir.
const CROWD_STYLE = {
  rome:   { hats: ['laurel', null, null, 'scarf', null], cloth: ['#f0e8d8', '#d8c8a8', '#b83a2a', '#6a3a7a', '#e8d8b0', '#8a6a4a'] },
  north:  { legs: true, hats: ['hood', 'fur', 'fur', null, 'helm'], cloth: ['#5a4a3a', '#3a4a5a', '#6a3a2a', '#7a6a5a', '#4a3a30'] },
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
  pirate: { hats: ['scarf', 'fedora', 'scarf', null, 'cap'], cloth: ['#8a2a22', '#e0d0b0', '#2a4a6a', '#5a3a2a', '#c8a050'] },
  ninja:  { hats: ['hood', 'straw', 'scarf'], cloth: ['#1c2030', '#2a2438', '#24303a', '#3a2430'], skins: ['#e8c0a0', '#d8b090'] },
  cyber:  { hats: ['visor', 'shades', 'hood', 'afro', null], hatC: ['#5ae0ff', '#ff3a9c', '#ffd83a', '#9c5aff'], hairs: ['#ff3a9c', '#5ae0ff', '#9c5aff', '#f0f0ff', '#5affb0', '#1a1024'], cloth: ['#2a2444', '#4a1c5a', '#1c3a5a', '#1a1626', '#8a2a5c'] },
  plasma: { hats: ['visor', 'hood', null, 'visor'], hatC: ['#5ae0ff', '#c8d4e8', '#ff5ad0'], cloth: ['#c8d4e8', '#5a6a94', '#2c3458', '#7a4a9c', '#e8e0d0'] },
};
const SKINS = ['#f0c8a0', '#e0b088', '#c8946a', '#a87050', '#7a4a30'], HAIRS = ['#1a120e', '#3a2414', '#5a3a1e', '#8a5a2a', '#c8a050', '#d8d0c8', '#2a1a12'];
const CCW = 13, CCH = 30, CX = 6, CB = 5; // CB: ayak çizgisinin altında bacak için kalan satır
function paintPerson(p, f, px) {
  const S = !p.big, hw = S ? 3 : 4, hh = S ? 3 : 4, bw = S ? 3 : 5, bh = S ? 5 : 8;
  const lift = f >= 4 ? (S ? 1 : 2) : 0, b0 = -Math.floor(bw / 2), b1 = b0 + bw - 1;
  const top = -bh - lift + 1, turn = f === 1 ? -1 : f === 2 ? 1 : 0, hy = top - hh, hx = (S ? -1 : turn < 0 ? -2 : -1 - (p.side > 0 && !turn ? 1 : 0)) + (S ? turn : turn > 0 ? 0 : 0);
  const C = p.cloth, CL = p.clothL, CD = p.clothD, sk = p.skin, sD = p.skinD || sk, sL = p.skinL || sk;
  // gövde: düşen omuz, kumaş kıvrımı, kuşak
  for (let y = top; y <= 0; y++) for (let x = b0; x <= b1; x++) {
    if (y === top && (x === b0 || x === b1)) continue; const v = y - top;
    px(x, y, y === top && Math.abs(x) < 1 ? sD : x === b0 ? CL : x === b1 ? CD : !S && v > 1 && x === (p.side > 0 ? 1 : 0) + (v > 4 ? p.side : 0) ? CD : !S && v === 1 && x < 1 ? CL : C); }
  if (p.trim) { px(b0 + 1, top + 1, p.trim); px(0, top + (S ? 1 : 2), p.trim); px(b1 - 1, top + 1, p.trim); }
  if (p.belt && !S) for (let x = b0; x <= b1; x++) px(x, top + 5, p.belt);
  if (p.legs) for (let y = 1; y <= 4; y++) for (const x of S ? [-1, 1] : [-1, 1]) px(x, y, y === 4 ? '#1c1418' : x < 0 ? C : CD);
  // baş: ışık soldan, çene köşesi kırık, saç kütlesi
  for (let y = hy; y < hy + hh; y++) for (let x = hx; x < hx + hw; x++) { if (y === hy + hh - 1 && !S && (x === hx || x === hx + hw - 1)) continue; px(x, y, x === hx + hw - 1 || y === hy + hh - 1 ? sD : x === hx ? sL : sk); }
  const back = turn < 0 ? hx + hw - 1 : hx, hL = p.hairL || p.hair;
  if (!p.bald) { for (let x = hx; x < hx + hw; x++) px(x, hy, x === hx + 1 ? hL : p.hair); if (!S) { px(back, hy + 1, p.hair); if (turn) px(back, hy + 2, p.hair); else px(hx + hw - 1, hy + 1, p.long ? p.hair : null); for (let x = hx + 1; x < hx + hw - 1; x++) px(x, hy - 1, x === hx + 1 ? hL : p.hair); } }
  if (p.long) for (let y = hy + 1; y <= hy + hh; y++) { if (turn <= 0) px(hx + hw, y, p.hair); if (turn >= 0) px(hx - 1, y, p.hair); }
  { const ey = hy + (S ? 1 : 2), d = turn, e = '#1a1010'; if (S) px(d < 0 ? hx : hx + hw - 1 - (d ? 0 : 1), ey, e); else if (d < 0) { px(hx, ey, e); px(hx + 2, ey, e); } else if (d > 0) { px(hx + 3, ey, e); px(hx + 1, ey, e); } else { px(hx, ey, e); px(hx + hw - 1, ey, e); }
    if (p.beard) { for (let x = hx + (S ? 0 : 1); x < hx + hw - (S ? 0 : 1); x++) px(x, hy + hh - 1, p.beard); if (!S) px(back, hy + 2, p.beard); } if (f === 5 || f === 4 && !S) px(hx + 1, hy + hh - 1, '#5a1a1a'); }
  const hat = p.hat, hc = p.hatC;
  if (hat === 'cap') { for (let x = hx; x < hx + hw; x++) px(x, hy - 1, hc); px(f === 1 ? hx - 1 : hx + hw, hy, hc); }
  if (hat === 'fedora') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy, hc); for (let x = hx; x < hx + hw; x++) { px(x, hy - 1, hc); if (!S) px(x, hy - 2, hc); } if (!S) for (let x = hx; x < hx + hw; x++) px(x, hy - 1, p.band); }
  if (hat === 'bowler') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy, hc); for (let x = hx; x < hx + hw; x++) px(x, hy - 1, hc); if (!S) px(hx + 1, hy - 2, hc); }
  if (hat === 'hood') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy - 1, hc); px(hx - 1, hy, hc); px(hx + hw, hy, hc); if (!S) { px(hx - 1, hy + 1, hc); px(hx + hw, hy + 1, hc); } }
  if (hat === 'fur') { for (let x = hx - 1; x <= hx + hw; x++) { px(x, hy - 1, hc); px(x, hy, x === hx - 1 || x === hx + hw ? hc : null); } if (!S) for (let x = hx; x < hx + hw; x++) px(x, hy - 2, p.band); }
  if (hat === 'helm') { for (let x = hx; x < hx + hw; x++) { px(x, hy - 1, '#8a929c'); px(x, hy, '#a8b0ba'); } px(hx + (hw >> 1), hy + 1, '#6a727c'); }
  if (hat === 'straw') { for (let x = hx - 2; x <= hx + hw + 1; x++) px(x, hy, hc); for (let x = hx; x < hx + hw; x++) px(x, hy - 1, hc); }
  if (hat === 'knot') px(hx + 1, hy - 1, p.hair);
  if (hat === 'laurel') { px(hx - 1, hy, '#6a9a38'); px(hx + hw, hy, '#6a9a38'); px(hx, hy - 1, '#8aba48'); px(hx + hw - 1, hy - 1, '#8aba48'); }
  if (hat === 'scarf' || hat === 'nemes') { // başı saran örtü: tepe yuvarlak, kumaş arkadan omza iner
    const c1 = hat === 'nemes' ? '#e8c050' : hc, c2 = hat === 'nemes' ? '#2a4a9a' : p.hatD || hc, bk = turn < 0 ? hx + hw : hx - 1, fr = turn < 0 ? hx - 1 : hx + hw;
    for (let x = hx; x < hx + hw; x++) { px(x, hy - 1, x === hx + hw - 1 ? c2 : c1); px(x, hy, c1); } for (let y = hy; y <= hy + hh; y++) px(bk, y, hat === 'nemes' && y % 2 ? c2 : y > hy + 1 ? c2 : c1); px(fr, hy, c2); if (!turn) { px(fr, hy + 1, c2); px(fr, hy + 2, c2); } }
  if (hat === 'turban') { for (let x = hx - 1; x <= hx + hw; x++) { px(x, hy - 1, '#f0ead8'); px(x, hy, x % 2 ? '#d8cfb8' : '#f0ead8'); } if (!S) for (let x = hx; x < hx + hw; x++) px(x, hy - 2, '#f0ead8'); }
  if (hat === 'bork') for (let y = hy - (S ? 3 : 5); y < hy; y++) for (let x = hx; x < hx + hw; x++) px(x, y, x === hx ? '#ffffff' : '#e8e0cc');
  if (hat === 'fez') { for (let y = hy - (S ? 1 : 2); y < hy; y++) for (let x = hx; x < hx + hw; x++) px(x, y, '#b01e1e'); }
  if (hat === 'hennin') { for (let i = 0; i < (S ? 4 : 7); i++) px(hx + Math.floor(hw / 2) + (i > 3 ? 1 : 0), hy - 1 - i, hc); px(hx, hy - 1, hc); }
  if (hat === 'afro') { for (let y = hy - (S ? 1 : 2); y <= hy + (S ? 0 : 1); y++) for (let x = hx - 1; x <= hx + hw; x++) if ((y < hy || x === hx - 1 || x === hx + hw) && !(y === hy - (S ? 1 : 2) && (x === hx - 1 || x === hx + hw))) px(x, y, y < hy && x === hx + 1 ? hL : p.hair); }
  if (hat === 'visor') { for (let x = hx - 1; x <= hx + hw; x++) px(x, hy, hc); }
  if (hat === 'shades' && !S) for (let x = hx; x < hx + hw; x++) px(x, hy + 2, '#0a0a10');
  if (hat === 'halo') for (let x = hx; x < hx + hw; x++) px(x, hy - 2, '#ffe070');
  // kollar
  const shY = top + 1, L = b0 - 1, Rr = b1 + 1, hand = (x, y) => px(x, y, sk);
  const down = side => { const x = side < 0 ? L : Rr; for (let y = shY; y < shY + (S ? 3 : 4); y++) px(x, y, y === shY + (S ? 2 : 3) ? sk : CD); };
  const up = (side, flag) => { const x = side < 0 ? L : Rr; for (let k = 0; k < (S ? 3 : 5); k++) px(x + (k > (S ? 1 : 2) ? side : 0), shY - 1 - k, k === (S ? 2 : 4) ? sk : C); if (flag && p.rag) { const fx = x + (S ? side : side), fy = shY - (S ? 4 : 6); px(fx, fy, p.rag); px(fx + side, fy, p.rag); px(fx, fy - 1, p.rag); px(fx + side, fy - 1, p.rag); } };
  if (f <= 2) { down(-1); down(1); if (p.cup && !S) { hand(Rr, shY + 2); px(Rr + 1, shY + 1, p.cup); px(Rr + 1, shY + 2, p.cup); } }
  if (f === 3) { px(L, shY, CD); px(Rr, shY, CD); px(L + 1, shY + 1, CD); px(Rr - 1, shY + 1, CD); hand(-1 + (S ? 1 : 0), shY + 2); hand(S ? 0 : 1, shY + 2); }
  if (f === 4) { down(-p.side); up(p.side, false); }
  if (f === 5) { up(-1, p.side < 0); up(1, p.side > 0); }
  return { hx, hy, hw, hh, S, top, b0, b1 };
}
function reviveCrowd(id) {
  if (!crowd.length) return;
  const st = CROWD_STYLE[id];
  crowd.sort((a, b) => a.y - b.y);
  for (const c of crowd) {
    const cloth = pick(st.cloth), female = Math.random() < .3;
    Object.assign(c, {
      big: !c.small, cloth: mix(cloth, pick(['#000000', '#ffffff']), rnd(0, .15)), skin: pick(st.skins || SKINS), hair: pick(st.hairs || HAIRS),
      long: female && Math.random() < .8, bald: !female && Math.random() < .08, beard: !female && Math.random() < .3 ? pick(HAIRS) : null,
      hat: pick(st.hats), hatC: pick(st.hatC || ['#2a2420', '#3a3a42', '#6a4a2a', '#5a2a2a', '#e8e0d0', '#2a3a2a', cloth]), band: pick(['#1a1a1a', '#8a2a22', '#e8d8b0']),
      trim: Math.random() < .3 ? pick(['#e8c050', '#b02a22', '#2a4a8a']) : null, belt: Math.random() < .4 ? '#3a2414' : null,
      rag: Math.random() < .25 ? pick(['#e8e0d0', '#b02a22', '#e8c050', '#2a5a8a']) : null, cup: Math.random() < .12 ? '#b8a080' : null,
      cigar: Math.random() < (st.cigar || 0), side: Math.random() < .5 ? -1 : 1,
      zeal: rnd(.55, 1.45), lag: R(rnd(0, 28)), sp: rnd(.05, .17), ph: rnd(0, 6.3),
      chat: R(rnd(260, 900)), chatDir: Math.random() < .5 ? 1 : 2, restless: Math.random() < .12,
    });
    if (c.fix) Object.assign(c, { big: true, long: false, bald: false, rag: null, cup: null, beard: null, restless: false }, c.fix === 'emperor' ? { cloth: '#7a2c8c', trim: '#f0c050', belt: '#f0c050', hat: 'laurel', hair: '#6a4a2a', zeal: .5 } : { cloth: '#a82a26', trim: '#d8a038', belt: '#d8a038', hat: 'helm', hatC: '#d8a038', zeal: 0 });
    if (c.dim) for (const k of ['cloth', 'skin', 'hair', 'hatC', 'beard', 'rag', 'trim']) if (c[k]) c[k] = mix(c[k], '#2a1c3c', c.dim);
    c.clothL = mix(c.cloth, '#fff1d6', .28); c.clothD = mix(c.cloth, '#1a0c2c', .42); c.skinD = mix(c.skin, '#4a1c2c', .34); c.skinL = mix(c.skin, '#fff4dc', .3); c.hatD = mix(c.hatC, '#1a0c2c', .35); c.hairL = mix(c.hair, '#ffe8c0', .25); c.legs = !!st.legs && !c.fix; c.edge = mix(c.clothD, '#120a18', .55);
  }
  const PER = 60, [atlas, ag] = mkCanvas(CCW * 6 * PER, CCH * Math.max(1, Math.ceil(crowd.length / PER)));
  crowd.forEach((p, i) => {
    const ax = (i % PER) * CCW * 6, ay = ((i / PER) | 0) * CCH;
    for (let f = 0; f < 6; f++) {
      const ox = ax + f * CCW + CX, oy = ay + CCH - CB;
      const cell = new Map(); paintPerson(p, f, (x, y, c) => { if (c) cell.set(x + y * 64, [x, y, c]); });
      ag.fillStyle = p.edge; for (const [x, y] of cell.values()) for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) if (!cell.has(x + a + (y + b) * 64) && Math.abs(x + a) <= CX && y + b > -CCH + CB) ag.fillRect(ox + x + a, oy + y + b, 1, 1);
      for (const [x, y, c] of cell.values()) { ag.fillStyle = c; ag.fillRect(ox + x, oy + y, 1, 1); }
    }
    p.ax = ax; p.ay = ay;
  });
  CROWDART.hoist(crowd, id);
  LSTAND.atlas = atlas; LSTAND.CW = CCW; LSTAND.CH = CCH; LSTAND.live = true;
}
const exHist = new Float32Array(32);
// Seyirci her karede baştan çizilmez: hazır tampon ekrana basılır, arkadaki tampon beş kareye bölünerek yenilenir
// ve bitince yer değiştirirler (kalabalık saniyede 12 kez kıpırdar, dövüş 60'ta kalır).
const CROWD_SLICES = 5, CROWD_PAD = 70;
function drawCrowd(cam) {
  const S = LSTAND; if (!crowd.length || !S.atlas) return;
  if (!S.cb) {
    let y0 = 1e9, y1 = 0; for (const c of crowd) { y0 = Math.min(y0, c.y - S.CH - 5); y1 = Math.max(y1, c.y + CB + 1); }
    y0 = Math.max(0, y0); const buf = () => { const [c, g] = mkCanvas(S.w * SS, (y1 - y0) * SS); g.imageSmoothingEnabled = false; g.setTransform(SS, 0, 0, SS, 0, -y0 * SS); return { c, g, y0, h: y1 - y0 }; };
    S.cb = { a: buf(), b: buf(), i: 0, tick: -1, live: false, cam: 0 };
  }
  const B = S.cb, ox = -R(cam * S.p);
  if (!B.live || Math.abs(cam - B.cam) * S.p > CROWD_PAD - 24) { crowdSlice(B, cam, 0, crowd.length); [B.a, B.b] = [B.b, B.a]; B.live = true; B.i = 0; B.cam = cam; B.tick = game.tick; }
  else if (B.tick !== game.tick) {
    B.tick = game.tick; if (!B.i) B.next = cam;
    crowdSlice(B, B.next, (crowd.length * B.i / CROWD_SLICES) | 0, (crowd.length * (B.i + 1) / CROWD_SLICES) | 0);
    if (++B.i >= CROWD_SLICES) { [B.a, B.b] = [B.b, B.a]; B.i = 0; B.cam = B.next; }
  }
  ctx.drawImage(B.a.c, -ox * SS, 0, W * SS, B.a.h * SS, 0, B.a.y0, W, B.a.h);
  if (game.state === 'finish' && game.fin.phase !== 'done' && S.emp) { // imparator: başparmak aşağı (pollice verso)
    const e = S.emp, ex = e.x + ox, t = game.tick;
    ctx.fillStyle = '#d9a77c'; ctx.fillRect(ex + 2, e.y, 5, 1); ctx.fillRect(ex + 6, e.y + 1, 1, 2 + ((t >> 4) & 1));
    ctx.fillStyle = '#7d3784'; ctx.fillRect(ex + 1, e.y, 2, 2);
  }
}
function crowdSlice(B, cam, from, to) {
  const ctx = B.b.g; if (!from) ctx.clearRect(0, B.b.y0, LSTAND.w, B.b.h);
  const t = game.tick, ox = -R(cam * LSTAND.p), A = LSTAND.atlas, CW = LSTAND.CW, CH = LSTAND.CH;
  const wave = game.wave > 0, act = (player.x + enemy.x) / 2 - cam;
  for (let q = 0; q < CROWD_SLICES; q++) exHist[(t + q) & 31] = game.excite;
  for (let n = from; n < to; n++) {
    const c = crowd[n], sx = c.x, x = sx + ox; if (x < -8 - CROWD_PAD || x > W + 8 + CROWD_PAD) continue;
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
    if (c.flag) f = 4;
    if (f >= 4 && (!c.flag || e > .38) && ((t + c.lag) >> 2) & 1) y -= 1;
    if (c.flag) CROWDART.drawFlag(ctx, c, sx + 2, y, t, e);
    ctx.drawImage(A, c.ax + f * CW, c.ay, CW, CH, sx + 2 - CX, y - CH + CB, CW, CH);
    if (c.cigar && c.big && f <= 2 && ((t + c.lag * 5) % 160) < 90) { ctx.fillStyle = (t >> 3) & 1 ? '#ff7a2a' : '#ffb040'; ctx.fillRect(sx + 2 + (f === 1 ? -2 : 2), y - 8, 1, 1);
      if (((t + c.lag) % 160) < 40) { ctx.fillStyle = '#8a827a66'; ctx.fillRect(sx + 3, y - 12 - ((t >> 2) & 3), 1, 2); } }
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
const LEGS = { wide: [-28, -40, 42, 2], lunge: [-46, -54, 60, 2], low: [-34, -60, 62, -4], std: [-24, -32, 36, 2] };
const Q = (lean, su, sf, wu, wf, sw, legs = 'std', hy = 2) => { const l = LEGS[legs]; return P(lean, su, sf, wu, wf, sw, l[0], l[1], l[2], l[3], hy); };
const FS = fightStyles({ Q, MA, MH });
// vuruş çeşitleri ve vahşet (js/brutal.js): oyun nesneleri sonra tanımlandığı için hepsi fonksiyonla gelir
const BR = makeBrutal({ TUNE, GROUND, rnd, SFX, FX, PAL, drop: (...a) => drop(...a), bloodSpray: (...a) => bloodSpray(...a), fountain: (...a) => fountain(...a), popup: (...a) => popup(...a), dust: (...a) => dust(...a),
  fx: () => fxWorld, game: () => game, player: () => player, enemy: () => enemy, noBlood: () => !!LV?.def.burnCut,
  stamp: (...a) => stamp(...a), px: (g, x, y, w, h) => rr(g, x, y, w, h) });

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
const L = { thigh: 15, shin: 15, torso: 21, upper: 12, fore: 11, blade: 20 };

// ============================================================
//  Dövüşçü
// ============================================================
// Gölgeli uzuv: dış çizgi + ana renk + gölgede kalan yarı + güneşe (sola/yukarı) bakan kenarda ışık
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
// silah, pelerin ve eşya ağırlığı (js/weight.js): yalnız görüntü, isabet hesabı WT.exact içinde
const WT = makeWeight({ floor: () => floorOf(LV.id), extra: (F, p) => FE.pose(F, p), GROUND, WW, rnd, tick: () => game.tick, lock: () => game.lock, props: () => props, fighters: () => [player, enemy], dust, play: (n, o) => SFX.play(n, o),
  get WEAPONS() { return WEAPONS; }, wind: () => ({ blizzard: .3, storm: .24, sand: .26, leaves: .16, snow: .09 })[game.wx] || .02,
  splat: (x, y) => { for (let k = 0; k < 6; k++) stamp(x + rnd(-3, 3), y + rnd(-1, 2), pick(BLOODC), 2); } });
// darbe ve düşme fiziği (js/body.js)
const BD = makeBody({ cane: w => { const g = WEAPONS[w]; return !!g && !g.free && !/plasma|vibro|mono|dagger|tanto|bottle|bow|yay/.test(w) && (g.curve ? g.mid + g.tip : g.tip) >= 16; }, GROUND, WW, L, rnd, tick: () => game.tick, finishing: () => game.state === 'finish',
  // kayan topuğun izi: kumda ve karda oluk, sert zeminde kesik sürtme çizgisi, ıslak yerde yalnız su
  onSkid: (F, x, d, row) => {
    const G = floorOf(LV.id), n = Math.max(1, R(Math.abs(d))), x0 = R(Math.min(x, x + d)); if (Math.random() < .5) dust(x, 2);
    if (game.tick - (F.skidAt ?? -99) > 24) { F.skidAt = game.tick; SFX.play(G.step, { vol: .4, rate: .6 }); }
    if (G.wet || LV.def.burnCut) return; const y = GROUND + row, soft = G.n >= .6;
    for (let i = 0; i < n; i++) { const X = x0 + i; if (!soft && X % 4 === 0) continue; stamp(X, y, G.slam[1]); stamp(X, y + 1, soft || X % 3 ? G.slam[2] : G.slam[1]); if (soft && X % 3) stamp(X, y + 2, G.c[0]); }
    if (soft) { const X = d > 0 ? x0 + n : x0 - 1; stamp(X, y + 1, G.c[0]); }   // topuğun önüne yığılan toprak
  },
  onStep: (F, x) => { dust(x, 2); SFX.play(floorOf(LV.id).step, { vol: .3, rate: rnd(.9, 1.15) }); },
  onDrag: (F, x, n) => { SFX.play('cloth', { vol: .5, rate: .8 }); if (!n) FE.voice(F, 'v_gasp', .6); if (!LV?.def.burnCut) for (let i = 0; i < 9; i++) stamp(x - F.face * rnd(0, 9), GROUND + rnd(0, 4), pick(BLOODC), 2); },
  onKnee: (F, x) => { const G = floorOf(LV.id); dust(x, 5); SFX.play('fall', { vol: .45, rate: 1.25 }); SFX.play(G.land[0], { vol: G.land[1] * .5, rate: G.land[2] * 1.2 }); },
  onLand: (F, x, v) => {
    const G = floorOf(LV.id); SFX.play(G.land[0], { vol: G.land[1] * clamp(.6 + v * .5, .6, 1.1), rate: G.land[2] });
    F.landed = true; SFX.thud(); WT.thump(x, 1 + v); game.feedback(.3 + .4 * v, 0, -F.face); dust(x, R(8 + 10 * v)); dust(x + 10, 4); dust(x - 10, 4);
    if (F.state === 'down') fxWorld.spawn(FX.landing, { x, y: GROUND, palette: G.slam, stone: G.stone, seed: 21 });
    else game.pools.push({ x, y: GROUND + 2, r: 1, max: rnd(10, 14) });
  } });
// görünen hareket: kuruluş, süpürme, toparlanma, yere basan ayaklar (js/motion.js); isabet hesabı eski pozla yapılır
const MO = makeMotion({ GROUND, BD, WT, tick: () => game.tick, stomp: (F, x, p) => { const G = floorOf(LV.id); dust(x, p > .8 ? 7 : 3); SFX.play(G.step, { vol: .25 + p * .3, rate: rnd(.72, .85) }); if (p > .8) { game.trauma = Math.min(1, game.trauma + .06); WT.thump(x, .7); } } });
function breakChain(F, result) {
  F.broken = true; F.combo = 0; F.buffer = null; F.verdict = result;
  if (result === 'ERKEN') F.penalty += msF(TUNE.earlyMs);
}
const skinPals = new WeakMap();
function skinPal(base, skin, cloth) { let m = skinPals.get(base); if (!m) skinPals.set(base, m = {}); return m[skin + cloth] ||= { ...base, skin, skinL: mix(skin, '#fff4dc', .3), skinD: mix(skin, '#4a1c2c', .34), skinDD: undefined, ...(cloth ? { cloth, clothL: mix(cloth, '#fff1d6', .28), clothD: mix(cloth, '#1a0c2c', .42) } : {}) }; }
class Fighter {
  configure(s) { this.buf = null;
    Object.assign(this, { name: s.name, kind: s.kind, helm: s.helm, body: s.body, legs: s.legs, cape: !!s.cape, capeCross: !!s.capeCross, fur: !!s.fur, weapon: s.weapon, shieldType: s.shield, emblem: s.emblem || null, manica: !!s.manica, tattoo: !!s.tattoo });
    this.pal = PALS[s.pal || s.kind]; this.reach = WEAPONS[s.weapon].reach; this.moves = this.baseMoves = s.moves || MOVES[s.kind]; this.look = s.look || null; this.title = s.title || s.name; this.persona = s.persona || { lean: rnd(-5, 5), guard: rnd(-12, 12), sguard: rnd(-10, 10), grip: rnd(-14, 14), crouch: rnd(-1.5, 2.5), stride: rnd(0.8, 1.25), bob: rnd(0.7, 1.4) }; this.bio = s.bio || null; this.why = s.why || ''; this.variant = s.vid || null; this.stats = this.moves.stats; this.baseShield = s.shield; this.baseWeapon = s.weapon; this._charPal = null; this.app = s.app || null; this.perks = s.perks || new Set(); this.techMs = s.techMs || 0;
    const b = this.app ? null : BUILD[faceId(this)]; this.build = b ? { set: b[1], wide: b[2] } : { set: 'm', wide: 1 }; if (b) this.pal = skinPal(this.pal, b[0], this.body !== 'bare' && b[4]);   // ten ve beden portredeki kişininki
  }
  constructor(name, kind, weapon, shieldType) { this.name = name; this.kind = kind; this.weapon = weapon; this.shieldType = shieldType; this.pal = PALS[kind]; }
  reset(x, face) {
    this.warningFx = null; this.bd = null; this.wt = null; this.fe = null; this.mo = null; this.run = 0; this.slip = false;
    Object.assign(this, { x, face, mountY:0, vx: 0, hp: 100, dhp: 100, st: 100, state: 'idle', t: 0, pose: { ...POSES.idle }, rot: 0, rotV: 0,
      flash: 0, wounds: [], atk: null, hitDone: false, trail: [], walkPh: 0, walkAmp: 0, invuln: false, buffer: null, dead: false,
      landed: false, stun: 0, swordBlood: 0, dripT: 0, guardFlash: 0, stepAcc: 0, spose: null, stepT: 0, lastState: '', headless: false, helmetless: false, noWeapon: false, noShield: false, fallDir: -1, finPose: null, finK: 0.2, hitPose: null, sway: 0, swayV: 0, walkTo: null, noFace: false,
      disarmed:0, sequence: '', evaded: 0, history: [], tired: false, repeat: 0, lastMove: null, factor: 1, broken: false, contact: null, penalty: 0,
      miss: false, verdict: '', riposte: 0, parried: 0, perfect: false, attempted: 0, precise: 0, variety: new Set(),
      lost: { w: false, s: false }, cut: {}, jy: 0, vy: 0, crouch: false, cr: 0, crV: 0, crA: 0, air: 0, landT: 0, weaponHand: 'w', lastBreath: !!this.perks?.has('SON NEFES'), lastDodge: -999, combo: 0, cool: 0, rage: 0, bleed: 0, burn: 0, slow: 0, guardBroken: 0, pickupT: 0, char: 0, gore: [], dent: 0, ghost: 0, shHit: null, shMap: null, hmHit: null, hmMap: null, hmWear: 0 });
    Object.assign(this, GR.fresh(), ME.fresh());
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
    // diz geriye, dirsek ters yöne bükülmez: açılar yanlış sıradaysa yer değiştirir, el ve ayak aynı yerde kalır
    if (p.bs > p.bt) [p.bt, p.bs] = [p.bs, p.bt]; if (p.fs > p.ft) [p.ft, p.fs] = [p.fs, p.ft];
    if (p.wf < p.wu) [p.wu, p.wf] = [p.wf, p.wu]; if (p.sf < p.su) [p.su, p.sf] = [p.sf, p.su];
    const legExt = (t, s) => Math.cos(t * DEG) * L.thigh + Math.cos(s * DEG) * L.shin;
    const eb = legExt(p.bt, p.bs), ef = legExt(p.ft, p.fs), ext = Math.max(eb, ef);
    const hip = { x: 0, y: -ext + (p.hy <= 0 ? p.hy : p.hy < 9 ? p.hy * .15 : 1.35 + (p.hy - 9) * .85) };
    const dir = (a, len, o) => ({ x: o.x + Math.sin(a * DEG) * len * f, y: o.y + Math.cos(a * DEG) * len });
    const J = { hip };
    J.bk = dir(p.bt, L.thigh, hip); J.bf = dir(p.bs, L.shin, J.bk);
    J.fk = dir(p.ft, L.thigh, hip); J.ff = dir(p.fs, L.shin, J.fk);
    let bfa = 0, ffa = 0;
    if (!this.dead && !FREE_LEGS.has(this.state) && !(this.air > .01) && !this.jy && !this.rot) {
      // ayaklar yere basar, kalçanın yüksekliğine göre dizler çözülür; yürürken basan ayak geri kayar, öteki kalkıp öne gelir
      const w = this.walkAmp > .01 && !this.mo?.want && !MO.feet(this) ? Math.min(1, this.walkAmp) : 0, ph = this.swalk ?? this.walkPh;
      const step = (foot, e, o) => { let x = foot.x, up = ext - e < 7 ? 0 : ext - e, tilt = 0;
        if (w) { const c = Math.cos(ph + o), s = Math.sin(ph + o); x += (s * 7 - x * .35) * w * 1; up += Math.max(0, c) * 5 * w; tilt = (c > 0 ? 34 * c * (s < 0 ? 1 : -.5) : s < -.6 ? 22 : 0) * w; x *= 1; }
        foot.x = x; foot.y = -up; return tilt; };
      J.bf.x *= 1; bfa = step({ get x() { return J.bf.x * f; }, set x(v) { J.bf.x = v * f; }, set y(v) { J.bf.y = v; } }, eb, Math.PI); ffa = step({ get x() { return J.ff.x * f; }, set x(v) { J.ff.x = v * f; }, set y(v) { J.ff.y = v; } }, ef, 0);
      if (!w && J.bf.x * f < -9 && J.bf.y > -1) { bfa = 24; J.bf.y -= 1; }                    // arka topuk kalkık: ağırlık önde
      for (const [k, q] of [['bk', 'bf'], ['fk', 'ff']]) { const F = J[q], d = Math.hypot(F.x - hip.x, F.y - hip.y), m = L.thigh + L.shin - .4; if (d > m) F.x = hip.x + Math.sign(F.x - hip.x) * Math.sqrt(Math.max(0, m * m - (F.y - hip.y) ** 2)); J[k] = solveLimb(hip, F, L.thigh, L.shin, f); }
    }
    J.neck = dir(180 - p.lean, L.torso, hip);
    J.head = dir(180 - p.lean * 0.6 - 4, 6, J.neck); J.head.x += this.face * (p.lean > 4 ? 1 : 0);
    J.sh = dir(180 - p.lean, L.torso - 4, hip);
    J.se = dir(p.su, L.upper, J.sh); J.sha = dir(p.sf, L.fore, J.se);
    J.we = dir(p.wu, L.upper, J.sh); J.wh = dir(p.wf, L.fore, J.we);
    if (this.weaponHand === 's') J.wh = J.sha;
    const WG = WEAPONS[this.weapon];
    J.mid = dir(p.sw, WG.mid, J.wh); J.tip = WG.curve ? dir(p.sw + WG.curve, WG.tip, J.mid) : dir(p.sw, WG.tip, J.wh);
    const c = Math.cos(this.rot), s = Math.sin(this.rot), ox = this.x + (this.jx || 0), oy = GROUND + (this.mountY || 0) - (this.jy || 0);
    for (const k in J) { const q = J[k]; J[k] = { x: ox + q.x * c - q.y * s, y: oy + q.x * s + q.y * c }; }
    // gövde eksenleri (kask detayları için)
    const ux = J.neck.x - J.hip.x, uy = J.neck.y - J.hip.y, ul = Math.hypot(ux, uy) || 1;
    J.u = { x: ux / ul, y: uy / ul };
    J.fw = { x: -J.u.y * f, y: J.u.x * f };
    J.bfa = bfa; J.ffa = ffa;
    BD.apply(this, J); MO.plant(this, J); BD.note(this, J);
    return J;
  }
  drawPose() {
    const p = { ...(MO.view(this) || this.spose || this.pose) };
    const on = MO.rest(this, this.canAct()), held = this.shieldType === 'none' || p.sf >= 130 ? 0 : MO.held(this, this.canAct() || this.state === 'windup' || this.state === 'recover');
    if (held > .01) { p.su += (Math.min(p.su, 26) - p.su) * held; p.sf += (Math.max(p.sf, 104) - p.sf) * held; }
    if (on > .01) { p.lean += (p.lean > 14 ? 1 : 7) * on; p.hy += on; } // rakibe yüklenen duruş
    if (this.jolt) p.lean -= this.jolt;
    if (this.walkAmp > 0.01) {
      const s = Math.sin(this.swalk ?? this.walkPh), a = this.walkAmp;
      if (FREE_LEGS.has(this.state) || this.air > .01) { p.bt += s * 22 * a; p.ft -= s * 22 * a; }
      p.hy += (1 - Math.abs(Math.cos(this.swalk ?? this.walkPh))) * 1.6 * a; p.lean += 3 * a;       // her adımda gövde alçalıp yükselir
      p.su += s * 4 * a; p.wu -= s * 5 * a;
    }
    const pe = this.persona;
    const hop = MO.hop(this), pk = Math.max(hop, on); if (pe && pk > .01) { p.lean += pe.lean * pk; p.wu += pe.guard * pk; p.wf += pe.guard * 0.6 * pk; p.sw += pe.grip * pk; p.su += pe.sguard * pk; p.sf += pe.sguard * 0.5 * pk; p.hy += pe.crouch * pk; }
    // Çömelme yaylı (cr 0..1, hafifçe taşar ve oturur): dizler kırılır, gövde önden gider, kollar geriden gelir.
    const c = this.cr || 0;
    if (Math.abs(c) > .01) {
      const mv = this.crV || 0, lag = c - (this.crA || 0), q = Math.max(0, c), to = (k, v) => { p[k] += (v - p[k]) * q; };
      to('bt', -40); to('bs', -98); to('ft', 78); to('fs', -10);
      p.hy += 6 * q + (c < 0 ? c * 6 : 0); p.lean += 12 * q + mv * 55;
      p.wu += -8 * c + lag * 38; p.wf += lag * 30; p.su += -4 * c + lag * 34; p.sf += lag * 24; p.sw += lag * 26;
    }
    // Havada üç evre: itiş (arka bacak gergin), tepe (dizler toplanır), iniş (bacaklar yeri arar, kollar açılır).
    const air = this.air || 0;
    if (air > .01) {
      const up = clamp(-this.vy / 4.6, 0, 1), dn = clamp(this.vy / 4.2, 0, 1), top = 1 - Math.max(up, dn);
      const leg = (k, a, b, d) => { p[k] += (a * up + b * top + d * dn - p[k]) * air; };
      leg('bt', -34, -18, -16); leg('bs', -62, -98, -36); leg('ft', 34, 66, 30); leg('fs', -22, -46, -4);
      p.hy += 2 * air;
      if (hop > .01) { const h = air * hop; p.lean += (9 * up + 4 * top - 6 * dn) * h; p.su += (-26 * up + 12 * top + 34 * dn) * h; p.sf += (10 * top + 20 * dn) * h; p.wu += (-18 * up + 6 * top + 22 * dn) * h; }
    }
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
    }
    WT.pose(this, p);
    GR.pose(this, p, on); BD.pose(this, p);
    return p;
  }

  queue(inp) {
    if (this.disarmed || this.tired || game.state !== 'fight') return;
    const key = ['dodge','special','heavy','light'].find(k => inp[k]);
    if (!key) return;
    const attack = ['windup','active','recover'].includes(this.state) || this.flowing(key);
    const b = { k: key, tick: game.tick, dir: ((+!!inp.right) - (+!!inp.left)) * this.face, st: this.jy > 0 ? '^' : this.crouch ? 'v' : '' };
    if (game.mode === 'practice' && this === player) {
      this.history.push((b.dir > 0 ? '>' : b.dir < 0 ? '<' : '') + buttons[key]);
      if (this.history.length > 9) this.history.shift();
    }
    if (!attack && this.contact != null && game.tick - this.contact < 40 && nextCombo(this,key)) this.verdict = 'GEÇ';
    if (attack && key !== 'dodge') {
      const link = nextCombo(this,key);
      if (this.broken || !link) { if (this.state !== 'windup') { b.late = true; this.buffer = b; } return; }      // basış yutulmaz: toparlanma biter bitmez çıkar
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
  // vuruştan sonra yürüyerek ya da kalkan kaldırarak çıkan savaşçının zinciri süresi dolana kadar açık kalır
  flowing(key) { return this.canAct() && this.contact != null && !this.broken && game.tick - this.contact <= msF(linkEnd(this)) && !!nextCombo(this, key); }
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
    RUN.start(this, atk);
    this.onBeat = false; this.sequence = input; this.evaded = this.riposte = this.parried = 0;
    if (atk.alts && atk.k !== 'special' && Math.random() < 0.5) atk = { ...atk, ...pick(atk.alts) };
    if (atk.k === 'light' || atk.k === 'heavy') atk = BR.applyVariant(atk, BR.pickVariant(this, atk.k, combo ? this.mo?.v : null, atk), BR.familyOf(this), this.weapon);
    atk = GR.atk(this, atk);
    this.atk = this === enemy && game.difficulty.delay ? {...atk, wind:atk.wind+game.difficulty.delay} : atk;
    this.combo = combo; this.hitDone = false; this.broken = false;
    this.miss = false; this.penalty = 0; this.contact = null; this.perfect = combo > 0;
    this.factor = this.pay(cost * (this.rage > 0 ? .7 : 1), atk.name);
    this.set('windup');
    if (this === enemy && game.difficulty.id === 'easy') {
      this.warningFx = fxWorld.spawn(FX.alert,{x:this.x,y:GROUND-14,seed:4});
    }
    if (this.tired) SFX.play('exhale', {vol:0.5});
    if (combo) { this.t = clamp(this.atk.wind - 5, 0, 3); this.verdict = 'KUSURSUZ'; }
    if (atk.k === 'special') { this.cool = atk.cool * (this.perks?.has('EFSANE') ? .5 : 1); popup(atk.name, this.x, GROUND - 74, '#ffd34d'); }
  }
  update(inp, opp) {
    this.t++; GR.tick(this); ME.tick(this);
    if (this.flash > 0) this.flash--;
    if (LV.def.breath && !this.headless && !this.dead && (game.tick + (this.face > 0 ? 0 : 40)) % 80 === 0) { const J = this.joints(); parts.push({ t: 'v', x: J.head.x + this.face * 6, y: J.head.y + 2, vx: this.face * 0.25, vy: -0.08, life: 50, max: 50 }); }
    if (this.guardFlash > 0) this.guardFlash--;
    if (!this.dead && this.state !== 'dodge' && !this.noFace && !(this.state === 'active' && this.atk && this.atk.kind === 'dash')) this.face = opp.x > this.x ? 1 : -1;
    const M = this.moves, st = this.stats, armed = this.weaponHand !== 'none';
    // durumlar: bekleme süreleri, öfke, yavaşlama, kanama, yanma
    for (const k of ['cool', 'rage', 'slow', 'guardBroken', 'riposte', 'parried', 'evaded']) if (this[k] > 0) this[k]--;
    if (!this.dead && game.state === 'fight') {
      if (this.bleed > 0) { this.bleed -= this.perks?.has('DEMİR DERİ') ? 2 : 1; this.hp -= 0.02 * TUNE.dmgScale; if (this.bleed % 9 === 0) { const J = this.joints(); drop(J.hip.x + rnd(-3, 3), J.hip.y - rnd(2, 12), rnd(-0.3, 0.3), 0.3, 1); } }
      if (this.burn > 0) { this.burn--; this.hp -= 0.085 * TUNE.dmgScale; this.char = Math.min(1, this.char + 0.004); if (this.burn % 10 === 0) parts.push({ t: 'k', x: this.x + rnd(-6, 6), y: GROUND - rnd(20, 50), vx: rnd(-0.2, 0.2), vy: -rnd(0.4, 0.8), life: 70 }); }
      if (this.hp <= 0) { this.hp = 0; const J = this.joints(); game.ko(opp, this, J.neck); return; }
    }
    this.syncBurnFx();
    if (this.disarmed && --this.disarmed === 0) { this.noWeapon = this.weaponHand === 'none'; SFX.play('draw'); }
    if (this.buffer && !this.buffer.early && game.tick - this.buffer.tick > msF(TUNE.bufferMs) * (this.buffer.late ? 1.5 : 1)) this.buffer = null;
    if (this.buffer?.early && (this.state === 'idle' || (this.state === 'recover' && this.contact == null))) this.buffer = null;
    this.queue(inp);
    if (this.buffer?.link && (['active','recover'].includes(this.state) || this.canAct()) && (!this.buffer.early || (this.contact != null && game.tick - this.contact >= msF(TUNE.linkStartMs)))) {
      const {link,beat}=this.buffer;
      this.startAtk(link.move, this.combo + 1, link.input);
      this.onBeat = beat;
    }
    const tryDodge = () => {
      if (this.buffer?.k !== 'dodge' || this.st < 16 || this.tired || this.penalty || RUN.dodge(this)) return false;
      spend(this, this.perks?.has('RÜZGÂR') ? 10 : 16); this.lastDodge = game.tick; this.set('dodge');
      // ileri basılıyken geri değil, rakibin dibine süzülür
      this.slip = !!(this.face > 0 ? inp.right : inp.left);
      this.vx = this.face * (this.slip ? clamp((Math.abs(opp.x - this.x) - 24) * .19, .6, 4.4) : -3.4) * GR.speed(this); this.buffer = null;
      SFX.swish(false); dust(this.x, 6); return true;
    };

    let target = M.idle, k = 0.3, moving = 0;
    // çömelme yayı: hedefe hızlanarak gider, biraz taşar, oturur; kollar bir adım geriden izler
    const prep = this.state === 'jump' && this.jy <= 0 && this.vy >= 0;
    const crT = prep ? .8 : this.crouch ? (this.canAct() ? 1 : .3) : 0;
    this.crV += (crT - this.cr) * (prep ? .2 : .095); this.crV *= .62; this.cr = clamp(this.cr + this.crV, -.12, 1.15); this.crA += (this.cr - this.crA) * .22;
    if (crT === 0 && Math.abs(this.cr) < .004 && Math.abs(this.crV) < .004) this.cr = this.crV = 0;
    this.air += ((this.jy > 0 ? 1 : 0) - this.air) * (this.jy > 0 ? .4 : .3); if (this.air < .01) this.air = 0;
    if (this.landT > 0) this.landT--;
    // zıplama fiziği: W ile kalkar, yerçekimiyle iner
    if (this.jy > 0 || this.vy < 0) {
      this.vy += 0.32; this.jy = Math.max(0, this.jy - this.vy);
      if (this.jy <= 0) { this.crV += clamp(this.vy * .055, .1, .3); this.landT = 7; this.vy = 0; this.jy = 0; dust(this.x, 6); SFX.step(); SFX.play('foot', { vol: 0.5 });
        if (this.state === 'jump') this.set('idle'); else if (['windup', 'active'].includes(this.state) && this.atk?.h === 'air') { this.landLag = 8; } }
    }
    const canMove = this.canAct() && game.state === 'fight';
    this.crouch = !!(canMove && inp.down && !this.cut?.leg) || (this.crouch && ['windup', 'active', 'recover'].includes(this.state) && this.atk?.h === 'low');
    if (canMove && inp.up && !this.cut?.leg && !this.tired && this.st > 8 && this.jy === 0 && !this.landT) { spend(this, 8); this.set('jump'); this.crouch = false; } // önce çömelip güç toplar, 5 adım sonra yerden kesilir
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
              const back = mv * this.face < 0, sp = st.speed * (this.tired ? 0.42 : 1) * (this.slow > 0 ? 0.55 : GR.speed(this)) * (this.rage > 0 ? 1.25 : 1) * (this.crouch ? 0.45 : 1) * (this.cut?.leg ? 0.4 : 1);
              // uzaktan gelirken adımlar koşuya döner, menzile girince yavaşlar
              const far = !back && !this.crouch && !this.tired && !this.cut?.leg && !(this.slow > 0) && Math.abs(opp.x - this.x) > 74; this.run += ((far ? 1 : 0) - this.run) * (far ? .06 : .16);
              this.vx += mv * (0.32 + .14 * this.run); const mx = (back ? 0.85 : 1.15 + .75 * this.run) * sp; this.vx = clamp(this.vx, -mx, mx);
              this.state = 'walk'; moving = 1; this.walkPh += 0.2 * mv * this.face * sp;
              this.stepAcc += Math.abs(this.vx); if (this.stepAcc > 14) { this.stepAcc = 0; SFX.step(); FE.step(this); if (LV.def.footprints) { const J = this.joints(); for (const ft of [J.bf, J.ff]) stamp(ft.x, GROUND + 1 + rnd(-1, 1), LV.def.footprints, 3); } }
            } else { this.run *= .8; if (this.state !== 'idle') this.state = 'idle'; }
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
            : Math.min(a.lunge, Math.max(.3,(dist-ME.stand(this, a))/6));
          if (shaft && this.vx*this.face>0) this.vx = 0;
          this.vx += this.face * lunge;
          if (a.kind === 'rage') { this.rage = 420; SFX.play('crowdRoar', { vol: 0.5, rate: 0.6 }); SFX.play('g_burn', { vol: 0.4, rate: 0.6 }); game.feedback(0.5, 0, 0); for (let i = 0; i < 14; i++) parts.push({ t: 'k', x: this.x + rnd(-8, 8), y: GROUND - rnd(10, 50), vx: rnd(-0.4, 0.4), vy: -rnd(0.5, 1), life: 40 }); }
          else if (a.kind !== 'counter') { SFX.swish(a.k === 'heavy'); FE.swing(this, a.k === 'heavy'); if (a.k === 'heavy') dust(this.x - this.face * 4, 4); }
          if (a.kind === 'dash') { this.invuln = true; SFX.play('draw', { vol: 0.8 }); }
        }
        break;
      }
      case 'active': {
        const a = this.atk; target = a.a; k = 0.6;
        if (a.kind === 'dash') { this.vx = this.face * 7; this.ghost = 10; }
        if (!this.hitDone && a.kind !== 'rage' && a.kind !== 'counter') WT.exact(() => this.checkHit(opp));
        if (this.state !== 'active') break;
        if (this.t >= a.act) {
          if (!this.hitDone && a.kind !== 'rage') {
            this.miss = true; WT.whiff(this); RUN.miss(this, a); this.broken = true; this.penalty += msF(TUNE.missMs); spend(this, TUNE.missCost); ME.whiff(this, a, a.k === 'heavy');
            if (this.tired) SFX.play('exhale',{vol:0.55});
          }
          this.set('recover'); this.invuln = false; if (a.kind === 'dash') this.vx = this.face * 1; }
        break;
      }
      case 'recover': {
        const a = this.atk; target = this.t < 8 ? a.f : M.idle; k = this.t < 8 ? 0.3 : 0.12;
        if (tryDodge()) break;
        const remain = this.contact == null || this.broken ? 0 : msF(linkEnd(this)) - (game.tick - this.contact);
        // isabet eden vuruştan sonra bağlı kalmaz: yön, kalkan ya da yeni saldırı toparlanmayı keser
        if (this.contact != null && !this.broken && this.t >= (a.k === 'heavy' ? 15 : 9) + this.penalty && (inp.left || inp.right || inp.block || inp.up || inp.down || this.buffer?.late)) { this.set('idle'); break; }
        if (remain < 1 && this.t >= a.rec * (this.rage > 0 ? 0.7 : 1) + this.penalty) this.set('idle');
        break;
      }
      case 'jump': {
        target = M.idle; k = 0.35;
        if (this.jy <= 0 && this.vy >= 0) {
          this.vx *= .8; if (this.t < 5) break;
          this.vy = -4.6; this.jy = 0.5; this.crV = -.22; this.vx += ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * 1.8; SFX.swish(false); dust(this.x, 7); break;
        }
        const mv = (inp.right ? 1 : 0) - (inp.left ? 1 : 0); this.vx = clamp(this.vx + mv * 0.12, -2.6, 2.6);
        const b = this.buffer;
        if (b && (b.k === 'light' || b.k === 'heavy') && game.state === 'fight') { const c = opener(this, opp, { ...b, st: '^' }); this.startAtk(c.move, 0, c.input); }
        break;
      }
      case 'aim': target=Q(4,84,95,12,164,90,'wide');k=.42;break;
      case 'pickup': target = Q(40, 60, 40, 60, 20, 20, 'low', 12); k = 0.3; if (this.t === 16) { const w = props.find(p => p.kind === 'arm' && p.owner === this && p.weapon); if (w) w.weapon = false; this.weaponHand = 's'; this.noWeapon = false; SFX.play('draw', { vol: 0.7 }); } if (this.t >= 26) this.set('idle'); break;
      case 'fin': target = this.finPose || M.idle; k = this.finK; break;
      case 'dying': target = POSES.hit; k = 0.16; if (this.t >= 24) this.set('dead'); break;
      case 'hit': target = this.hitPose || POSES.hit; k = 0.24; if (this.t >= this.stun) this.set('idle'); break;
      case 'down': {
        target = POSES.hit;
        if (this.t >= 46) { this.set('wake'); this.invuln = true; }
        break;
      }
      case 'wake':
        target = this.t < 9 ? FP.kneel : M.idle;
        if (this.rot) this.rot = -this.face * 1.49 * Math.max(0, 1-this.t/10);           // yalnız mızrak geçişinden düşen
        if (this.t >= (this.bd?.wake ? 24 : 15)) { this.invuln = false; this.set('idle'); }
        break;
      case 'stagger': target = POSES.stagger; k = 0.2; if (this.t >= 46) this.set('idle'); break;
      case 'dodge': target = POSES.dodge; k = 0.4; this.invuln = this.t > 1 && this.t < 12; if (this.t >= 17 || this.t >= 11 && ['light', 'heavy', 'special'].includes(this.buffer?.k)) { this.evaded = 19; this.invuln = false; this.set('idle'); } break;
      case 'kick': case 'sand': [target, k] = GR.act(this, opp); break;
      case 'win': target = POSES.win; k = 0.08; break;
      case 'salute': [target, k] = EN.pose(this); break;
      case 'lock': target = Q(16 + Math.sin(game.tick * .5) * 2, 64, 88, 96 + Math.sin(game.tick * .7) * 3, 112, 64, 'wide', 7); k = 0.3; this.vx *= 0.5; break;
      case 'taunt': { const ph = Math.floor(this.t / 14) % 2; target = this.tauntPose === 1 ? (ph ? POSES.win : Q(-6, 40, 70, 150, 175, 200, 'std', 0)) : Q(-8 + ph * 6, 30, 60, ph ? 120 : 160, ph ? 140 : 170, ph ? 140 : 190, 'wide', 2); k = 0.18; if (this.t >= 56) this.set('idle'); break; }
      case 'throw': target = this.t < 10 ? Q(-12, 40, 70, 170, 200, 210, 'wide', 3) : Q(22, 70, 90, 70, 60, 50, 'lunge', 5); k = 0.35; if (this.t === 10) throwWeapon(this); if (this.t >= 22) this.set('idle'); break;
      case 'dead':
        target = POSES.hit; k = 0.2;
        break;
    }
    if (this.state !== 'fin') this.walkAmp += ((moving ? 1 : 0) - this.walkAmp) * 0.25; else this.walkAmp *= 0.9;
    this.swayV += (-this.vx * this.face * 1.8 - this.sway) * 0.12 + (this.state === 'active' ? -0.6 : 0); this.swayV *= 0.8;
    this.sway = clamp(this.sway + this.swayV, -4, 4);
    if (this.ghost > 0) this.ghost--;


    if (!['windup', 'active', 'recover', 'dodge', 'dead', 'stagger'].includes(this.state)) this.st = Math.min(100, this.st + (this.state === 'block' ? 0.12 : st.regen * GR.regen(this)) * (this === player ? game.difficulty.regen : 1) * (this.lost.w || this.lost.s ? 0.8 : 1) * (game.wxDef?.cold ? 0.85 : 1));
    if (this.st <= 0) this.tired = true;
    if (this.st >= 24) this.tired = false;
    if (this.tired && this.canAct()) target = Q(34, 5, 28, 10, 36, 25, 'wide', 6);
    if (this.st < 0) this.st = 0;

    this.x += this.vx; this.vx *= this.onIce() ? 0.95 : game.wxDef?.slip ? 0.88 : 0.82;
    if (!this.dead && game.state !== 'finish') this.envCollide(opp);
    else if (!this.dead && (this.x < 16 || this.x > WW - 16)) { this.x = clamp(this.x, 16, WW - 16); this.vx = 0; }   // bitiricide de duvardan taşılmaz
    BD.step(this); WT.step(this); FE.live(this, opp);
    for (const key in target) this.pose[key] += (target[key] - this.pose[key]) * k;
    const stepN = Math.max(1, Math.round(60 / TUNE.animFps / (this.state === 'active' || this.state === 'fin' ? 2 : 1)));
    if (!this.spose || this.state !== this.lastState || ++this.stepT >= stepN) { this.spose = { ...this.pose }; this.swalk = this.walkPh; this.stepT = 0; }
    this.lastState = this.state; MO.step(this, target); MO.trail(this);
    this.dhp += (this.hp - this.dhp) * (this.dhp > this.hp + 0.5 ? 0.04 : 1);
    if (this.wounds.length && this.hp < 55 && !this.dead && ++this.dripT > (this.hp < 25 ? 18 : 34)) {
      this.dripT = 0; const J = this.joints(), w = pick(this.wounds);
      blood(J.hip.x + (J.neck.x - J.hip.x) * w.t, J.hip.y + (J.neck.y - J.hip.y) * w.t, 1, 0, 0.3, 0.1);
    }
  }

  onIce() { return (LV.def.ice || []).some(([x, w]) => Math.abs(this.x - x) < w); }
  // savaş alanı: duvara çarpma, ateş, devrilen mangal, kırılan fener
  envCollide(opp) {
    const knocked = ['hit', 'stagger', 'dying'].includes(this.state), lying = BD.lying(this) && this.state === 'down', lt = this.t;
    for (const hz of game.hazards) {
      const d = this.x - hz.x, ad = Math.abs(d);
      if (hz.type === 'fire' && ad < hz.w && game.state === 'fight') this.ignite();
      if ((hz.type === 'brazier' || hz.type === 'lantern') && hz.up && ad < 11) {
        if (lying || (knocked && Math.abs(this.vx) > 1.3)) hazardBreak(hz, this, Math.sign(this.vx) || -Math.sign(d));
        else this.x = hz.x + Math.sign(d || 1) * 11;      // engel: içinden geçilmez
      }
    }
    if (lying && this.hp > 0 && !this.dead && game.state === 'fight') { this.state = 'down'; this.t = lt; }   // yere savrulan gövde engeli devirir ama düşüşü yarıda kalmaz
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
    if (this.headless || this.lastBreath) return;           // SON NEFES ayağa kaldıracaksa kafa yerinde kalır
    const J = this.joints(), bare = this.helmetless;
    this.headless = true; this.helmetless = true;
    props.push({ kind: 'head', owner: this, x: J.head.x, y: J.head.y, vx: dir * rnd(1.8, 2.8), vy: -rnd(3, 4), a: 0, va: dir * rnd(0.14, 0.24), floor: GROUND - 3, face: this.face, bare });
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
    if (a.kind === 'punch') { for (const h of [J.wh, J.sha]) for (let i = 0; i < 3; i++) pts.push({ x: h.x + f * i * 3, y: h.y }); }
    else if (a.kind === 'bash') { for (let i = -2; i <= 2; i++) pts.push({ x: J.sha.x + f * 4, y: J.sha.y + i * 5 }); }
    else if (a.reverse) { const d = { x: J.mid.x - J.wh.x, y: J.mid.y - J.wh.y }, n = Math.hypot(d.x, d.y) || 1; for (let i = 0; i < 4; i++) pts.push({ x: J.wh.x - d.x / n * i * 2, y: J.wh.y - d.y / n * i * 2 }); }
    else for (let i = 0; i <= 6; i++) { const p0 = i <= 3 ? J.wh : J.mid, p1 = i <= 3 ? J.mid : J.tip, t = i <= 3 ? i / 3 : (i - 3) / 3; pts.push({ x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t }); }
    const ground = a.kind === 'ground' || (a.grounded && opp.state === 'down');
    if (opp.state === 'down' && !ground) return;
    if (WEAPONS[this.weapon].shaft && a.kind !== 'bash' && a.kind !== 'punch' && !a.reverse && !a.spin && !ground && Math.abs(this.x-opp.x)<34) return;
    if (a.h === 'low' && opp.jy > 6) return;
    if (a.h === 'high' && opp.crouch && opp.cr > .4 && opp.state !== 'block') { RUN.duck(opp); return; }
    const hitPt = ground && Math.abs(this.x-opp.x) <= this.reach+8 ? oJ.hip :
      pts.slice().reverse().find(p => p.x >= x0 && p.x <= x1 && p.y >= top && p.y <= GROUND);
    if (!hitPt) return;
    this.hitDone = true;
    const heavy = a.k === 'heavy' || a.kind === 'dash' || a.kind === 'mordhau';
    // karşı duruş: ronin saldırıyı bekliyorsa saldıran kesilir
    if (opp.state === 'active' && opp.atk && opp.atk.kind === 'counter') { opp.counterStrike(this); return; }
    const tr = this.trail; let sdx = f * (a.dir?.[0] ?? 1), sdy = a.dir?.[1] ?? (heavy ? 0.9 : -0.25);
    if (!a.dir && tr.length >= 2) { const p1 = tr[tr.length - 1], p0 = tr[tr.length - 2]; if (Math.hypot(p1.x - p0.x, p1.y - p0.y) > 1) { sdx = p1.x - p0.x; sdy = p1.y - p0.y; } }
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
      if (opp.t < msF((LV.id === 'japan' ? 48 : TUNE.parryMs) + RUN.parryMs(opp)) + (opp === player ? Math.floor(game.difficulty.grace/2) : 0)) {
        this.penalty += 12; opp.parried = 23; opp.st = Math.min(100, opp.st + 6); RUN.parried(opp);
        WT.clash(this, opp, { heavy, parry: true }); SFX.clang(true); popup('SAVMA', opp.x, GROUND - 65, '#a9ebff');
        fxWorld.spawn(FX.parry, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, seed: 5 });
        game.feedback(0.44, 4, f); return;
      }
      RUN.blocked(opp, this, a, heavy); chipShield(opp, this, a, heavy, hitPt.y); WT.clash(this, opp, { heavy }); MO.impact(this, opp, heavy, true); if (GR.blocked(this, opp, a, heavy)) return;
      const bj = opp.shieldType === 'none' ? oJ.mid : oJ.sha, sp = { x: bj.x + f * -2, y: clamp(hitPt.y, bj.y - 8, bj.y + 6) };
      sparks(sp.x, sp.y, heavy ? 22 : 12, -f); clashFx(sp.x, sp.y, heavy); SFX.clang(heavy); opp.guardFlash = 4; rumble(opp, .25, heavy ? .7 : .45, 100); rumble(this, .15, .3, 70);
      { const m = WT.mass(this) * (heavy ? 1.25 : .8); if (m > .95) { BD.blow(opp, { d: f, h: .7, p: clamp(m * .5, .4, 1.1) }); dust(oJ.bf.x, R(m * 4)); if (m > 1.3) { SFX.play('g_slam', { vol: clamp(m * .28, .3, .6), rate: 1.15 }); FE.voice(opp, 'v_gasp', .35); } } }      // ağır silahı karşılayanın dizleri çöker
      if (!game.lock && opp.state === 'block' && this.atk && heavy !== undefined && (WEAPONS[this.weapon] && !WEAPONS[this.weapon].free) && (WEAPONS[opp.weapon] && !WEAPONS[opp.weapon].free) && Math.random() < (heavy ? .45 : .22) && game.mode !== 'practice') { startLock(this, opp); return; }
      game.feedback(heavy ? 0.55 : 0.32, msF(TUNE.hitstopBlockMs) + (heavy ? 2 : 0), f, [this, opp]);
      fxWorld.spawn(FX.parry, { x: sp.x, y: GROUND, height: GROUND - sp.y, seed: R(rnd(1, 99)), flip: f < 0 });
      if (a.kind === 'hook') { opp.guardBroken = 90; opp.vx -= f * 2.5; opp.set('stagger'); opp.t = 24; popup('KALKAN AÇILDI', opp.x, oJ.head.y - 14, '#ffd34d'); SFX.play('axewood', { vol: 0.9 }); return; }
      if (a.kind === 'bash' || a.kind === 'mordhau') opp.st = 0;
      else if (a.kind === 'pierce') { opp.hp = Math.max(0.5, opp.hp - a.dmg * mul * 0.5); opp.flash = 2; bloodSpray(hitPt.x, hitPt.y, sdx, sdy, false); popup('DELDI', opp.x, oJ.head.y - 14, '#9fd3ff'); }
      else spend(opp, a.dmg * a.gdmg * this.factor * (opp.kind === 'hoplite' ? .48 : 1) * (this.perks?.has('KALKAN KIRAN') ? 1.5 : 1));
      opp.vx += f * a.kb * 0.7; this.vx -= f * 1.2;
      if (opp.st <= 0) { opp.st = 0; opp.tired = true; opp.vx += f * 2; opp.set('stagger'); BD.blow(opp, { d: f, h: .2, p: 1 }); for (let i = 0; i < 3; i++) chipShield(opp, this, a, true, oJ.sha.y + rnd(-7, 7)); SFX.crack(); game.feedback(0.8, msF(TUNE.hitstopHeavyMs), f, [this, opp]); game.flash = 0.35; popup('KALKAN KIRILDI', opp.x, oJ.head.y - 14, '#ffd34d'); game.excite = Math.min(1, game.excite + 0.3); if (this === player) game.deeds.shields++; }
      return;
    }
    this.contact = game.tick; WT.bite(this, opp, heavy);
    this.variety.add(a.name);
    if (this.perfect) {
      this.precise++; this.st = Math.min(100, this.st + TUNE.refund); game.flash = 0.16;
      popup('KUSURSUZ', this.x, GROUND - 75, '#91ffda'); SFX.play('perfect');
    }
    let dmg = a.dmg * mul * TUNE.dmgScale, label = null;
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
    if (game.mode === 'duel' && game.duel?.d.touch && opp.state !== 'block') dmg = Math.max(dmg, game.duel.d.touch);
    dmg = HALL.helped(this, opp, ME.deal(this, opp, a, GR.deal(this, opp, a, RUN.deal(this, opp, a, dmg, heavy), heavy), heavy));
    if (game.bushido && opp.state !== 'block') dmg = Math.max(dmg, opp.hp + 1);
    opp.hp = Math.max(0, opp.hp - dmg); opp.flash = 3; opp.vx += f * a.kb;
    rumble(opp, heavy ? .95 : .5, heavy ? .7 : .4, heavy ? 230 : 120); rumble(this, .1, heavy ? .45 : .22, 80);
    this.bladeBlood = Math.min(1, (this.bladeBlood || 0) + (heavy ? .45 : .25));
    if (a.kind === 'bash' || a.kind === 'mordhau') { opp.set('stagger'); opp.t = a.kind === 'bash' ? 10 : 0; if (a.kind === 'mordhau') { opp.dent = (opp.dent || 0) + 1; SFX.play('g_dent', { vol: 1 }); } else SFX.play('g_slam', { vol: 0.9 }); }
    else if (a.knock || this.forceDown || (heavy && this.perks?.has('DEV'))) opp.set('down');
    else { opp.set('hit'); opp.stun = a.stun * (opp.perks?.has('YIKILMAZ') ? .5 : 1); }
    if (a.kind === 'hook') { opp.guardBroken = 90; opp.vx = -f * 2; popup('KALKAN AÇILDI', opp.x, oJ.head.y - 14, '#ffd34d'); }
    if (a.kind === 'hamstring') { opp.slow = 260; opp.bleed += 300; popup('SAKAT', opp.x, oJ.head.y - 14, '#ff8a5a'); }
    const rel = (hitPt.y - oJ.head.y) / Math.max(1, GROUND - oJ.head.y);
    opp.hitPose = rel < 0.22 ? POSES.hitHigh : rel > 0.5 ? POSES.hitLow : POSES.hit;
    BD.blow(opp, { d: f, h: rel, p: clamp((heavy ? .95 : .55) * (this.moves.mass || 1) * (a.kind === 'bash' ? 1.4 : 1), .45, 1.4) });
    if (a.kind === 'punch') SFX.play('fist');
    else if (a.kind !== 'bash') {
      opp.wounds.push({ t: clamp(1 - (hitPt.y - oJ.neck.y) / Math.max(1, oJ.hip.y - oJ.neck.y), 0.15, 0.95), s: rnd(-1.5, 1.5), dx: sdx, dy: sdy, f: opp.face, len: heavy ? R(rnd(6, 8)) : R(rnd(3, 5)), drip: R(rnd(0, 3)) });
      if (opp.wounds.length > 14) opp.wounds.shift();
      for (let i = 0; i < (heavy ? 6 : 3); i++) opp.gore.push({ t: rnd(0.1, 1), s: rnd(-4, 4), c: pick(BLOODC) }); if (opp.gore.length > 40) opp.gore.splice(0, 6);
      this.swordBlood = Math.min(5, this.swordBlood + (heavy ? 2 : 1));
      slashMark(hitPt.x, hitPt.y, sdx, sdy, heavy); bloodSpray(hitPt.x, hitPt.y, sdx, sdy, heavy);
      if (heavy) opp.bleed += 90;
      if (LV.id === 'alley') SFX.play('fist'); else SFX.flesh(heavy);
    }
    const mass = this.moves.mass || 1, weight = clamp(dmg / TUNE.dmgScale / (heavy ? 20 : 10), .7, 1.12) * mass;
    if (mass >= 1.3) fxWorld.spawn(FX.bluntHit, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: PAL.blood, seed: R(rnd(1, 99)) });
    game.feedback(((heavy ? .72 : .37) * weight + (label ? .09 : 0)) * (a.vr?.shake ?? 1),
      msF((heavy ? TUNE.hitstopHeavyMs : TUNE.hitstopLightMs) * weight * (a.vr?.stop ?? 1)), f, [this, opp]);
    if (label === 'KRİTİK' || (heavy && mass >= 1.3)) { fxWorld.spawn(FX.critHit, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: PAL.blood, flip: f < 0, seed: R(rnd(1, 99)) }); game.flash = 0.22; }
    else fxWorld.spawn(FX.hitSpark, { x: hitPt.x, y: GROUND, height: GROUND - hitPt.y, palette: pick([PAL.bloodSpark, PAL.blood]), angle: Math.atan2(sdy, sdx), seed: R(rnd(1, 99)) });
    if (a.kind !== 'punch') BR.onHit(this, opp, a, hitPt, sdx, sdy, heavy); helmKnock(opp, this, a, heavy, hitPt, oJ); GR.hit(this, opp, a, hitPt, oJ, dmg, heavy, label); FE.hit(this, opp, a, heavy, label, hitPt, oJ); MO.impact(this, opp, heavy);
    game.excite = Math.min(1, game.excite + (heavy ? 0.35 : 0.18));
    if (this === player && (LV.def.aiProfile.style === 'tempo' || game.match?.rank>=2 && LV.def.aiProfile.mix==='tempo')) {
      game.favor = clamp(game.favor + (this.repeat > 1 ? -24 : this.perfect ? 37 : 18),0,100);
      if (this.repeat > 1) SFX.play('jeer',{vol:.35});
      else if(this.perfect) SFX.play('acclaim',{vol:.21});
      if (game.favor >= 100) {
        game.favor = 0; game.boost = 210; SFX.play('acclaim',{vol:.52});
        popup('COŞKU',this.x,GROUND-82,'#ffcf55');
      }
      game.excite = Math.max(game.excite,(game.favor||0)/100);
    }
    else if (this.perfect) SFX.play('acclaim',{vol:.18});
    else if (heavy || label) SFX.crowd(0.3);
    if (label) popup(label, opp.x, oJ.head.y - 14, label === 'KRİTİK' ? '#ff5a3c' : '#9fd3ff');
    if (opp.hp <= 0) {
      const neckHit = Math.hypot(hitPt.x - oJ.neck.x, hitPt.y - oJ.neck.y) < 11 || hitPt.y < oJ.neck.y + 3;
      if (LV.id !== 'alley' && !LV.def.noSever && a.kind !== 'pierce' && a.kind !== 'bash' && a.kind !== 'punch' && (heavy || label || neckHit) && Math.random() < (neckHit ? 0.75 : 0.35) * TUNE.gore) opp.decapitate(f, this);
      game.ko(this, opp, hitPt); return;
    }
    // bacak: alçak saldırılar dizden koparabilir
    if (a.kind !== 'punch' && LV.id !== 'alley' && game.mode !== 'practice' && !opp.cut.leg && opp.hp < 60 && (a.h === 'low' || hitPt.y > oJ.hip.y + 2) && Math.random() < (a.sever || 0.1) * 0.9 * (label ? 1.5 : 1) * TUNE.gore * (this.perks?.has('KASAP') ? 1.5 : 1)) { opp.severLeg(Math.random() < 0.5 ? 'f' : 'b', f, this); return; }
    // kol kopma: vuruş noktası bir kola yakınsa, şansa bağlı
    if (LV.id !== 'alley' && game.mode !== 'practice' && a.sever && opp.hp < (opp.lost.w || opp.lost.s ? 25 : 60) && Math.random() < a.sever * (label ? 1.4 : 1) * TUNE.gore * (this.perks?.has('KASAP') ? 1.5 : 1)) {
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
    att.hp = Math.max(0, att.hp - this.moves.special.dmg * this.stats.dmg * this.factor * this.damageScale * TUNE.dmgScale); att.set('hit'); att.stun = 30; att.flash = 3; att.vx += f * 3;
    slashMark(pt.x, pt.y, f, -0.5, true); bloodSpray(pt.x, pt.y, f, -0.4, true); this.swordBlood = 5;
    game.feedback(0.9, msF(130), f, [this, att]); game.flash = 0.35; SFX.flesh(true);
    if (att.hp <= 0) { game.ko(this, att, pt); return; }
    if (Math.random() < 0.55 * TUNE.gore) att.severArm(Math.random() < 0.5 ? 'w' : 's', f, this);
  }

  // ---- parçalar js/figure.js'te; doğrudan ekrana çağrılırsa (kopan kafa, düşen silah) kendi küçük tamponunda çizilir
  drawHelmet(g, hd, fw, u, C, sway = 0, bare = false) { if (!g._px) return onBuf(g, hd, q => FIG.head(q, this, hd, fw, u, C, sway, bare)); FIG.head(g, this, hd, fw, u, C, sway, bare); }
  drawArm(g, sh, el, hand, back, C) { if (!g._px) return onBuf(g, el, q => { FIG.arm(q, this, sh, el, hand, back, C); FIG.fist(q, this, hand, C); }); FIG.arm(g, this, sh, el, hand, back, C, back ? 0 : this.near); }
  drawShield(g, c0, sf, su, C, type) { if (!g._px) return onBuf(g, c0, q => FIG.shield(q, this, c0, sf, su, C, type)); FIG.shield(g, this, c0, sf, su, C, type); }
  drawWeapon(g, wh, md, tip, C) { if (!g._px) return onBuf(g, wh, q => FIG.weapon(q, this, wh, md, tip, C)); FIG.weapon(g, this, wh, md, tip, C); }
  drawStump(g, p) { if (!g._px) return onBuf(g, p, q => FIG.stump(q, p)); FIG.stump(g, p); }
  // Dövüşçü küçük tampona mantık pikseliyle bir kez çizilir, aradaki karelerde aynı görüntü kaydırılır (piksel animasyon temposu).
  draw(g = ctx, hs = SS) {
    const o = hs === SS ? this.buf ||= {} : {}, step = BD.live(this) ? (game.timeScale < 1 ? 0 : 1) : this.dead ? 6 : this.state === 'active' || ['windup', 'recover', 'dodge'].includes(this.state) && this.t < 9 ? 1 : this.state === 'idle' && Math.abs(this.vx) < .1 && !this.jy ? 3 : 2, tk = game.tick;
    const key = this.state + this.name + this.face + this.weapon + (this.flash > 0) + this.headless + this.helmetless + this.noWeapon + this.noShield + this.lost.w + this.lost.s + (this.jy > 0) + this.crouch + (this.guardFlash > 0) + this.wounds.length;
    if (!o.c || o.key !== key || tk < o.t || tk - o.t > step || tk - o.t === step && (step === 1 || game.bodyTick !== tk)) { game.bodyTick = tk; // iki dövüşçü aynı karede yeniden boyanmaz
      const J = this.joints(); J.gy = GROUND + (this.mountY || 0); this.turn3d(J, 1); PB.reset(this.x, GROUND); this.drawBody(PB, J);
      if (this.flash > 0) PB.tint('#fff4e8', .86); else if (this.char > .35) PB.tint('#140c0c', .62);
      PB.out(o); o.key = key; o.t = tk; o.fx = this.x; o.fy = this.jy || 0; o.J = J;
    }
    const B = o.B, dx = R(this.x - o.fx), dy = R(o.fy - (this.jy || 0)); if (B[2] <= B[0]) return;
    g.drawImage(o.c, B[0], B[1], B[2] - B[0], B[3] - B[1], o.x + B[0] / 2 + dx, o.y + B[1] / 2 + dy, (B[2] - B[0]) / 2, (B[3] - B[1]) / 2);
    if (!this.dead) FIG.glow(g, this, dx || dy ? { wh: { x: o.J.wh.x + dx, y: o.J.wh.y + dy }, mid: { x: o.J.mid.x + dx, y: o.J.mid.y + dy } } : o.J, GROUND);
  }
  // Yalnız çizim: gövdeyi dikey eksende döndürür. Eller, silah ve ayaklar yerinde kalır (isabet mantığı değişmez);
  // omuzlar ve kalçalar ters yönde ayrılır, yakın kol kalınlaşır, uzak kol incelir, dönüşte beden daralıp açılır.
  twist() {
    const a = this.atk, t = this.t, ez = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
    if (a?.twist != null && ['windup', 'active', 'recover'].includes(this.state)) return a.twist;
    if (this.state === 'windup' && a) return -ez(t / Math.max(4, a.wind * .8));
    if (this.state === 'active' && a) return -1 + 2 * ez((t + 1) / 3.4);
    if (this.state === 'recover' && a) return 1 - ez(t / 16);
    if (this.state === 'hit' || this.state === 'stagger') return -.9 * Math.exp(-t / 10);
    if (this.state === 'block') return -.45;
    return Math.sin(this.swalk ?? this.walkPh ?? 0) * .4 * (this.walkAmp || 0) + Math.sin(game.tick * .033 + this.face) * .1 - .15;
  }
  turn3d(J, hs) {
    const tw = this.twist(), a = this.atk; this.tw3 = tw;
    this.near = this.state === 'active' && a ? Math.sin(Math.PI * clamp(this.t / a.act, 0, 1)) : this.state === 'windup' ? .35 * Math.min(1, this.t / 8) : 0;
    if (this.f3 !== this.face) { if (this.f3 != null && this.x3 != null) this.turnAt = game.tick; this.f3 = this.face; } this.x3 = 1;
    const k = clamp((game.tick - (this.turnAt ?? -99)) / 9, 0, 1), sq = this.dead || k >= 1 ? 1 : .3 + .7 * Math.sin(k * Math.PI / 2);
    if (sq < 1) { const cx = J.hip.x; for (const q in J) if (typeof J[q] === 'object' && q !== 'gy' && q !== 'u' && q !== 'fw' && q !== 'wh' && q !== 'mid' && q !== 'tip') J[q].x = cx + (J[q].x - cx) * sq; J.fw.x *= Math.max(.55, sq); }
    const S = 5.6 * tw, Hh = -1.5 * tw, fx = J.fw.x, fy = J.fw.y;                 // fw zaten hs katı uzunlukta
    J.shw = { x: J.sh.x + fx * S, y: J.sh.y + fy * S + hs * .5 }; J.shs = { x: J.sh.x - fx * S, y: J.sh.y - fy * S - hs * .5 };
    const two = this.shieldType === 'none' && !this.noWeapon && !WEAPONS[this.weapon].free && !this.lost.s && !this.lost.w && !this.cut?.s && !this.cut?.w && this.weaponHand === 'w' && this.state !== 'aim' && this.state !== 'fin' && !this.dead;
    if (two) { const wl = Math.hypot(J.mid.x - J.wh.x, J.mid.y - J.wh.y) || 1, g = gripGap(this.weapon); J.sha = { x: J.wh.x + (J.mid.x - J.wh.x) / wl * g, y: J.wh.y + (J.mid.y - J.wh.y) / wl * g };
      const ak = this.canAct() ? this.fe?.ache || 0 : 0; if (ak > .02) { const h = Math.hypot(J.neck.x - J.hip.x, J.neck.y - J.hip.y), bx = J.hip.x + (J.neck.x - J.hip.x) * .42 + this.face * h * .24, by = J.hip.y + (J.neck.y - J.hip.y) * .42; J.sha.x += (bx - J.sha.x) * ak; J.sha.y += (by - J.sha.y) * ak; } }      // yaralı: öteki el kabzayı bırakıp karnına gider
    const arm = (sh, el, hd) => { const c = (el.x - sh.x) * (hd.y - sh.y) - (el.y - sh.y) * (hd.x - sh.x); return solveLimb(sh, hd, L.upper, L.fore, c >= 0 ? 1 : -1); };
    if (this.weaponHand === 'w' || !this.lost.s) { J.we = arm(J.shw, two || this.weaponHand === 'w' ? J.we : J.we, J.wh); J.se = arm(J.shs, two ? J.we : J.se, J.sha); }
    J.hf = { x: J.hip.x + fx * Hh, y: J.hip.y + fy * Hh }; J.hb = { x: J.hip.x - fx * Hh, y: J.hip.y - fy * Hh };
  }
  drawBody(g, J) {
    const C = this.pal, f = this.face, at = (o, a, b) => ({ x: o.x + J.fw.x * a + J.u.x * b, y: o.y + J.fw.y * a + J.u.y * b }), P = (x, y, c) => g.set(R(x), R(y), c), aiming = this.state === 'aim';
    FIG.cape(g, this, J, C); g.flat();
    if (this.cut?.leg === 'b') { FIG.leg(g, this, J.hb, J.bk, J.bk, true, C, J, true); this.drawStump(g, J.bk); g.flat(); } else FIG.leg(g, this, J.hb, J.bk, J.bf, true, C, J, false, J.bfa);
    if (!this.lost.s) { this.drawArm(g, J.shs, J.se, J.sha, true, C); if (this.shieldType !== 'none' || WEAPONS[this.weapon].free) FIG.fist(g, this, J.sha, C, true); }
    FIG.torso(g, this, J, C);
    if (!HAS_BODY.has(this.helm)) LEVELS[this.helm]?.armor?.(g, J, C, this);
    g.flat(true, null, true);
    if (this.lost.s) { this.drawStump(g, at(J.sh, -1, 0)); g.flat(); } else if (this.cut?.s) { this.drawStump(g, J.sha); g.flat(); }
    g.clip = true;                                                         // kan ve yara yalnız bedenin üstüne düşer
    for (const s of this.gore) { const q = { x: J.hip.x + (J.neck.x - J.hip.x) * s.t + J.fw.x * s.s, y: J.hip.y + (J.neck.y - J.hip.y) * s.t + J.fw.y * s.s }; P(q.x, q.y, s.c); }
    for (const w of this.wounds) {
      const p = { x: J.hip.x + (J.neck.x - J.hip.x) * w.t + J.fw.x * w.s, y: J.hip.y + (J.neck.y - J.hip.y) * w.t + J.fw.y * w.s }, dx = w.dx * f * w.f, dy = w.dy, L2 = w.len / 2;
      seg(g, { x: p.x - dx * L2, y: p.y - dy * L2 }, { x: p.x + dx * L2, y: p.y + dy * L2 }, 1, '#4a0608');
      seg(g, { x: p.x - dx * (L2 - 1), y: p.y - dy * (L2 - 1) + 1 }, { x: p.x + dx * (L2 - 1), y: p.y + dy * (L2 - 1) + 1 }, 1, '#b3201c');
      for (let i = 0; i < w.drip; i++) P(p.x + (i - 1) * dx * 2, p.y + 2 + i, '#8f1414');
    }
    g.clip = false;
    if (this.cut?.leg === 'f') { FIG.leg(g, this, J.hf, J.fk, J.fk, false, C, J, true); this.drawStump(g, J.fk); g.flat(); } else FIG.leg(g, this, J.hf, J.fk, J.ff, false, C, J, false, J.ffa);
    FIG.skirt(g, this, J, C); g.flat(true, null, true); FIG.trophy(g, this, J, C);
    if (this.headless) g.cut(J.neck, J.fw, J.u, -4); else if (!(J.wh.y < J.head.y && !this.lost.w)) { this.drawHelmet(g, J.head, J.fw, J.u, C, this.sway, this.helmetless); g.flat(); }
    if (!this.noShield && this.shieldType !== 'none') {
      const tilt = this.state === 'block' ? 0 : (this.pose.sf - 75) * 0.25, cs = Math.cos(tilt * DEG), sn = Math.sin(tilt * DEG);
      const su = { x: J.u.x * cs - J.fw.x * sn, y: J.u.y * cs - J.fw.y * sn }, sf = { x: J.fw.x * cs + J.u.x * sn, y: J.fw.y * cs + J.u.y * sn };
      this.drawShield(g, { x: J.sha.x + (J.se.x - J.sha.x) * .28 + sf.x, y: J.sha.y + (J.se.y - J.sha.y) * .28 }, sf, su, C, this.shieldType); g.flat();
    }
    if (aiming) {
      const bow = (x, y) => ({ x: J.sh.x + x * f, y: J.sh.y + y });
      for (const k of [-1, 1]) { limb(g, bow(20, 0), bow(14, k * 18), 2, '#b7884b'); seg(g, bow(14, k * 18), bow(1, 0), 1, '#fff4bf'); }
      seg(g, bow(1, 0), bow(25, 0), 1, C.blade); g.flat();
    }
    if (!this.lost.w) { this.drawArm(g, J.shw, J.we, J.wh, false, C); if (this.cut?.w) { this.drawStump(g, this.weaponHand === 's' ? J.we : J.wh); g.flat(); } } else { this.drawStump(g, at(J.sh, 1, 0)); g.flat(); }
    if (!this.headless && J.wh.y < J.head.y && !this.lost.w) { this.drawHelmet(g, J.head, J.fw, J.u, C, this.sway, this.helmetless); g.flat(); } // kalkmış kol yüzü örtmez
    if (this.headless) { FIG.neck(g, J, C, game.tick); g.flat(false); }
    if (!aiming && !this.noWeapon && game.state !== 'tilt') { this.drawWeapon(g, J.wh, J.mid, J.tip, C); g.flat(); }
    if ((!this.lost.w && !this.cut?.w) || this.weaponHand === 's') FIG.fist(g, this, J.wh, C, false, J.mid);
    if (this.shieldType === 'none' && !this.noWeapon && !WEAPONS[this.weapon].free && !this.lost.s && !this.lost.w && !this.cut?.s && this.weaponHand === 'w') FIG.fist(g, this, J.sha, C, false, J.mid.x === J.sha.x && J.mid.y === J.sha.y ? J.tip : { x: J.sha.x + J.mid.x - J.wh.x, y: J.sha.y + J.mid.y - J.wh.y }); // iki elle tutuş
    g.clip = 2; BR.drawStains(g, J, this); g.clip = false;
  }

  // savurma izi: kılıcın taradığı alan dolu bir yay (smear kareleri)
  drawTrail() {
    const tr = this.trail; if (tr.length < 2) return;
    const heavy = this.atk && this.atk.k === 'heavy', b = WEAPONS[this.weapon]?.glow ? this.pal.blade : null, n = tr.length;
    const cols = b ? [mix(b, '#140a24', .45), b, mix(b, '#ffffff', .4), '#ffffff'] : heavy ? ['#a0503a', '#e88a4a', '#ffd8a0', '#ffffff'] : ['#5f86a8', '#9cc4dc', '#dceef8', '#ffffff'];
    // eski parçalar seyrelir, yeni parça doludur; namlu ucu en parlak satır, kabzaya doğru renk koyulaşır
    for (let i = 1; i < n; i++) {
      const p = tr[i - 1], q = tr[i]; if (Math.hypot(q.x - p.x, q.y - p.y) > 70) continue;
      const age = (n - 1 - i) / 2.4 | 0, lv = [1, .75, .5, .3, .18][Math.min(4, age)], at = (o, t) => ({ x: o.m.x + (o.x - o.m.x) * t, y: o.m.y + (o.y - o.m.y) * t }), c = Math.max(0, 2 - (age >> 1));
      const w = t => .5 + .5 * (1 - t), a = w((i - 1) / (n - 1)), z = w(i / (n - 1)); // hilal: kuyruk ince, baş kalın
      pxPoly([at(p, a), p, q, at(q, z)], cols[c], lv * .6); pxPoly([at(p, (a + 2) / 3), p, q, at(q, (z + 1) / 2)], cols[Math.min(3, c + 1)], lv);
      pxLine(p, q, cols[3], 1, Math.min(1, lv + .25));
    }
  }

  drawShadow() {
    let cx = this.x, w = 24;
    const lie = BD.span(this); if (lie) [cx, w] = lie;
    for (let y = -1; y <= 1; y++) { const ww = R(w * (y === 0 ? 1 : 0.7)); for (let x = -ww / 2; x < ww / 2; x++) if (((R(cx + x) + y) & 1) === 0) { ctx.fillStyle = '#1a1222'; ctx.fillRect(R(cx + x), GROUND + 1 + y, 1, 1); } }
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
      this.mode = DU.temper(me, this.mode, dist, reach);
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
    const q = R(k * 3), X = R(x), Y = R(y);
    ctx.fillStyle = '#fff2c8'; ctx.fillRect(X - q, Y, q * 2 + 1, 1); ctx.fillRect(X, Y - q, 1, q * 2 + 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y, 1, 1);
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
  const S = floorOf(LV?.id), m = n * S.n; n = Math.floor(m) + (Math.random() < m % 1 ? 1 : 0);
  for (let i = 0; i < n; i++) parts.push(S.wet ? { t: 'm', x: x + rnd(-6, 6), y: GROUND + rnd(-1, 1), vx: rnd(-1.1, 1.1), vy: -rnd(0.5, 1.7), c: pick(S.c), life: R(rnd(10, 20)) }
    : { t: 'd', x: x + rnd(-7, 7), y: GROUND + rnd(-1, 2), vx: rnd(-0.6, 0.6), vy: -rnd(0.1, 0.5), c: pick(S.c), life: R(rnd(20, 40)) });
}
function petals(cam, n) {
  const cols = CROWDART.petalColors(LV.id); if (n > 60) CROWDART.toss(parts, crowd, LV.id, 16, cam + W / 2, cam * (1 - LSTAND.p), GROUND);
  for (let i = 0; i < n; i++) parts.push({ t: 'f', x: cam + rnd(0, W), y: rnd(-40, 0), vx: rnd(-0.4, 0.6), vy: rnd(0.3, 0.8), ph: rnd(0, 6), c: pick(cols), floor: GROUND + rnd(-14, 24), life: 600 });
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
    else if (p.t === 'o') CROWDART.stepItem(p);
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
    else if (p.t === 'ring') { const k = 1 - p.life / p.max, q = p.r * (.3 + k); pxRing(p.x, p.y, q, q * .6, k < .45 ? '#ffffff' : '#ffe08a', k < .4 ? 1 : 1.3 - k); if (k > .15) pxRing(p.x, p.y, q - 2, (q - 2) * .6, '#ff9a3a', .9 - k); }
    else if (p.t === 'star') { const k = p.life / p.max, r = p.r * k, o = { x: p.x, y: p.y }; for (const [a, b, m] of [[1, 0, 1], [-1, 0, 1], [0, 1, .6], [0, -1, .6]]) pxLine(o, { x: p.x + a * r * m, y: p.y + b * r * m }, '#ffe8a0', 3, 1, 3, 1); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pxLine(o, { x: p.x + a * r * .35, y: p.y + b * r * .35 }, '#ffb84a', 1); pxPuff(p.x, p.y, R(1 + r * .14), '#ffffff', '#ffffff', 1); }
    else if (p.t === 'd') { ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillRect(R(p.x), R(p.y), 1, 1); ctx.globalAlpha = 1; }
    else if (p.t === 'e') { const k = p.life / p.max; ctx.fillStyle = k > 0.7 ? '#fff2b0' : k > 0.45 ? '#ffc040' : k > 0.25 ? '#f06a20' : '#a8301a'; ctx.fillRect(R(p.x), R(p.y), k > 0.5 ? 2 : 1, k > 0.5 ? 2 : 1); }
    else if (p.t === 'k') { ctx.fillStyle = '#5a4c48'; pxRow(R(p.x), R(p.x) + 1, R(p.y), .7 * p.life / 80); pxRow(R(p.x), R(p.x) + 1, R(p.y) + 1, .7 * p.life / 80); }
    else if (p.t === 'v') { const k = p.life / p.max; pxPuff(p.x, p.y, R(1 + (1 - k) * 2.6), '#b8c8e4', '#eef4ff', .7 * k); }
    else if (p.t === 'm') { ctx.globalAlpha = Math.min(1, p.life / 8); ctx.fillStyle = p.c; ctx.fillRect(R(p.x), R(p.y), 1, 1); ctx.globalAlpha = 1; }
    else if (p.t === 'f') { ctx.fillStyle = p.c; ctx.fillRect(R(p.x), R(p.y), Math.sin(p.ph) > 0 ? 2 : 1, 1); }
    else if (p.t === 'o') CROWDART.drawItem(ctx, p);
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
// miğfer baştan bir kez çıkar; miğfersiz dövüşçüden yere bir şey düşmez
function helmOff(l, J, vx, vy) {
  const had = !l.helmetless && FIG.hatOf(l); l.helmetless = true;
  if (had) props.push({ kind: 'helmet', owner: l, x: J.head.x, y: J.head.y - 4, vx, vy, a: 0, va: Math.sign(vx) * .3, floor: GROUND - 2, face: l.face });
  return had;
}
// kafaya gelen darbe metal miğferi çizer ve göçertir; birikince ağır bir vuruş uçurur. Yalnız görüntü, zırh değeri değişmez
function helmKnock(D, A, a, heavy, pt, J) {
  if (D.headless || D.helmetless || pt.y > J.neck.y - 1 || !FIG.metalHat(D)) return; const H = D.hmHit ||= [], f = A.face, blunt = BR.familyOf(A) === 'blunt';
  if (H.length < 5) H.push({ u: rnd(0, 1), v: rnd(0, 1), d: pick([-1, 1]), heavy: heavy || blunt });
  D.hmWear += heavy ? blunt ? 3.5 : 2.5 : blunt ? 1.5 : 1; SFX.play('g_dent', { vol: heavy ? .6 : .35, rate: rnd(1, 1.25) }); sparks(pt.x, J.head.y, heavy ? 10 : 4, -f);
  if (heavy && D.hmWear >= 5 && Math.random() < .6 && helmOff(D, J, f * rnd(1.8, 3), -rnd(3, 4.4))) { popup('MİĞFER UÇTU!', D.x, GROUND - 84, '#ffd34d'); SFX.clang(true); game.excite = Math.min(1, game.excite + .3); }
}
// blok kalkanda iz bırakır: hafif vuruş çizer, ağır vuruş kenardan parça koparır. Yalnız görüntü; dayanıklılık değişmez
function chipShield(D, A, a, heavy, y) {
  if (D.shieldType === 'none' || D.noShield || D.lost.s || !A) return; const H = D.shHit ||= [], J = D.joints().sha, f = A.face, ax = D.shieldType === 'round' || D.shieldType === 'scutum' || D.shieldType === 'heater';
  if (H.length < (heavy ? 16 : 11)) H.push({ u: rnd(0, 1), v: clamp(.5 + (y - J.y) / 22 + rnd(-.2, .2), .08, .92), d: pick([-1, 1]), heavy, blunt: BR.familyOf(A) === 'blunt' || a.kind === 'bash' || a.kind === 'kick' });
  const C = ax ? ['#d8ac74', '#a87840', '#6a4424', D.pal.shield || '#a87840'] : [D.pal.gold || '#d9a441', '#fff2c8', '#8a6a3a'], n = heavy ? 9 : 3;
  for (let i = 0; i < n; i++) { const x = J.x - f * 2 + rnd(-3, 3), q = J.y + rnd(-6, 6), vx = f * rnd(-1.6, .9), vy = -rnd(.6, 2.6); parts.push({ t: 's', x, y: q, px: x - vx * 1.4, py: q - vy * 1.4, vx, vy, c: pick(C), life: R(rnd(18, 38)) }); }
  if (heavy && ax) SFX.play('axewood', { vol: .4, rate: rnd(1.05, 1.3) });
}
function slashMark(x, y, dx, dy, heavy) {
  const n = Math.hypot(dx, dy) || 1;
  slashes.push({ x, y, dx: dx / n, dy: dy / n, len: heavy ? rnd(30, 40) : rnd(20, 28), life: heavy ? 14 : 10, max: heavy ? 14 : 10, heavy });
}
function drawSlashes() {
  for (const s of slashes) {
    const k = s.life / s.max, grow = Math.min(1, (1 - k) * 4 + 0.35), L = s.len * grow / 2;
    const a = { x: s.x - s.dx * L, y: s.y - s.dy * L }, b = { x: s.x + s.dx * L, y: s.y + s.dy * L };
const h1 = { x: (a.x + s.x) / 2, y: (a.y + s.y) / 2 }, h2 = { x: (b.x + s.x) / 2, y: (b.y + s.y) / 2 };
    if (k > 0.55) { pxLine(a, b, '#ff4a3a', s.heavy ? 5 : 4, 1, 1, 1); pxLine(a, b, '#ffffff', s.heavy ? 3 : 2, 1, 0, 0); }
    else if (k > 0.25) { pxLine(a, b, '#c42a22', s.heavy ? 3 : 2, 1, 0, 0); pxLine(h1, h2, '#ffd0c0', 1); }
    else pxLine(h1, h2, '#8f1414', 1, k * 4);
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
    if (k === 'chunks') for (let i = 0; i < (heavy ? 8 : 4); i++) { const a = ang + rnd(-0.4, 0.4), s = rnd(1, 2.6); drop(x, y, Math.cos(a) * s, Math.sin(a) * s - rnd(1, 2.5), 2, 260, pick(['#6e0c0c', '#8f1414'])); }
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
    if (p.kind !== 'stone') {
      if (!p.rest && (p.kind === 'head' || p.kind === 'arm' || p.kind === 'leg') && Math.random() < 0.6) drop(p.x, p.y, rnd(-0.3, 0.3), rnd(-0.3, 0.6), 1);
      WT.prop(p); continue;
    }
    if (!p.rest) {
      p.vy += 0.2; p.x += p.vx; p.y += p.vy; p.a += p.va;
      if (p.y >= p.floor) {
        p.y = p.floor;
        if (Math.abs(p.vy) > 1.2) { p.vy *= -0.38; p.vx *= 0.6; p.va *= 0.5; dust(p.x, 4); SFX.play('g_stone', { vol: 0.15, rate: 0.8 }); }
        else { p.rest = true; p.vx = 0; p.va = 0; }
      }
    }
  }
}
function drawProps() {
  for (const p of props) {
    const c = Math.cos(p.a), s = Math.sin(p.a);
    if (p.kind === 'head') {
      const fw = { x: c * p.face, y: s * p.face }, u = { x: s, y: -c };
      p.owner.drawHelmet(ctx, { x: p.x, y: p.y }, fw, u, p.owner.pal, 0, !!p.bare);
      // boyun kesiti
      const nk = { x: p.x - u.x * 6, y: p.y - u.y * 6 }; p.owner.drawStump(ctx, nk);
    } else if (p.kind === 'helmet') {
      const fw = { x: c * p.face, y: s * p.face }, u = { x: s, y: -c };
      p.owner.drawHelmet(ctx, { x: p.x, y: p.y }, fw, u, p.owner.pal, 0, 'hat');
    } else if (p.kind === 'arm' && p.short) {
      const O = p.owner, d = { x: Math.cos(p.a), y: Math.sin(p.a) }, hand = { x: p.x + d.x * 3, y: p.y + d.y * 3 }, wr = { x: p.x - d.x * 2, y: p.y - d.y * 2 };
      onBuf(ctx, hand, q => { bone(q, wr, hand, [3, 3], [O.pal.skinL || O.pal.skin, O.pal.skin, O.pal.skinD || O.pal.skin]); FIG.fist(q, O, hand, O.pal); FIG.stump(q, wr); });
      if (p.weapon) { const e = { x: Math.cos(p.a + (p.grip ?? 1.3)), y: Math.sin(p.a + (p.grip ?? 1.3)) }, WG = WEAPONS[O.weapon]; O.drawWeapon(ctx, hand, { x: hand.x + e.x * WG.mid, y: hand.y + e.y * WG.mid }, { x: hand.x + e.x * WG.tip * 1.4, y: hand.y + e.y * WG.tip * 1.4 }, O.pal); }
      if (p.shield) { const ty = O.baseShield, sf = { x: d.x, y: d.y }, su = { x: -d.y, y: d.x }; O.drawShield(ctx, hand, sf, su, O.pal, ty, ...SHIELD_SIZE[ty]); }
    } else if (p.kind === 'leg') {
      const O = p.owner, C = O.pal, d = { x: Math.cos(p.a), y: Math.sin(p.a) }, k0 = { x: p.x - d.x * 6, y: p.y - d.y * 6 }, f0 = { x: p.x + d.x * 6, y: p.y + d.y * 6 };
      const kn = { x: p.x - d.x * 7, y: p.y - d.y * 7 }, ft = { x: p.x + d.x * 5, y: p.y + d.y * 5 }, fu = { x: -d.x, y: -d.y }, ff = { x: d.y * p.face, y: -d.x * p.face };
      onBuf(ctx, kn, q => { FIG.leg(q, O, { x: kn.x - d.x * 2, y: kn.y - d.y * 2 }, kn, ft, false, C, { fw: ff, u: fu }); FIG.stump(q, { x: kn.x - d.x * 2, y: kn.y - d.y * 2 }); });
    } else if (p.kind === 'arm') {
      const O = p.owner, el = { x: p.x, y: p.y }, sh = { x: el.x - Math.cos(p.a) * 9, y: el.y - Math.sin(p.a) * 9 }, b = p.a + p.bend, hand = { x: el.x + Math.cos(b) * 9, y: el.y + Math.sin(b) * 9 };
      O.drawArm(ctx, sh, el, hand, p.which === 's', O.pal, null); O.drawStump(ctx, sh);
      if (p.weapon) { const d = { x: Math.cos(b + (p.grip ?? 1.2)), y: Math.sin(b + (p.grip ?? 1.2)) }, WG = WEAPONS[O.weapon]; O.drawWeapon(ctx, hand, { x: hand.x + d.x * WG.mid, y: hand.y + d.y * WG.mid }, { x: hand.x + d.x * (WG.mid + (WG.curve ? WG.tip : WG.tip - WG.mid)), y: hand.y + d.y * (WG.mid + (WG.curve ? WG.tip : WG.tip - WG.mid)) }, O.pal); }
      if (p.shield) { const ty = O.baseShield, sf = { x: Math.cos(b), y: Math.sin(b) }, su = { x: -Math.sin(b), y: Math.cos(b) }; O.drawShield(ctx, hand, sf, su, O.pal, ty, ...SHIELD_SIZE[ty]); }
    } else if (p.kind === 'stone') {
      ctx.fillStyle = p.c; ctx.fillRect(R(p.x - p.size / 2), R(p.y - p.size / 2), p.size, p.size); ctx.fillStyle = '#8a8890'; ctx.fillRect(R(p.x - p.size / 2), R(p.y - p.size / 2), p.size, 1);
    } else if (p.kind === 'axeproj') {
      const O = p.owner;
      if (p.stuck) { const J = p.target.joints(), tip = { x: J.head.x + J.fw.x * 1, y: J.head.y }, dir = { x: -p.face, y: -0.25 }; O.drawWeapon(ctx, { x: tip.x + dir.x * 16, y: tip.y + dir.y * 16 }, { x: tip.x + dir.x * 8, y: tip.y + dir.y * 8 }, tip, O.pal); }
      else { const d = { x: Math.cos(p.a), y: Math.sin(p.a) }; O.drawWeapon(ctx, { x: p.x - d.x * 8, y: p.y - d.y * 8 }, { x: p.x + d.x, y: p.y + d.y }, { x: p.x + d.x * 9, y: p.y + d.y * 9 }, O.pal); }
    } else if (p.kind === 'sword') {
      const d = { x: c, y: s }, wh = { x: p.x - d.x * 6, y: p.y - d.y * 6 };
      const own = p.owner.weapon; if (p.w) p.owner.weapon = p.w; const WG = WEAPONS[p.owner.weapon]; p.owner.drawWeapon(ctx, wh, { x: wh.x + d.x * WG.mid, y: wh.y + d.y * WG.mid }, { x: wh.x + d.x * (WG.curve ? WG.mid + WG.tip * 0.95 : WG.tip), y: wh.y + d.y * (WG.curve ? WG.mid + WG.tip * 0.95 : WG.tip) }, p.owner.pal); p.owner.weapon = own;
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
      const J = l.joints(), bare = l.helmetless;
      l.headless = true; game.slow(0.22, 70); game.feedback(1, msF(150), w.face, [w]); game.flash = 0.55; game.zoomPunch = 0.25;
      props.push({ kind: 'head', owner: l, x: J.head.x, y: J.head.y, vx: w.face * rnd(1.6, 2.6), vy: -rnd(2.8, 3.6), a: 0, va: w.face * rnd(0.12, 0.22), floor: GROUND - 3, face: l.face, bare });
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
      game.dash = { w, from: w.x, to: clamp(l.x + w.face * 34, 16, WW - 16), t: 0 }; w.noFace = true; game.ghosts = [];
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
      helmOff(l, J, -w.face * rnd(1.5, 2.5), -rnd(3.5, 4.5));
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
      const J = headHit(l, w, true); helmOff(l, J, w.face * rnd(1.5, 2.5), -rnd(2.5, 3.5));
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
      fn.fire = fire; let side = Math.sign(fire.x - l.x) || 1; if (fire.x - side * 50 < 16 || fire.x - side * 50 > WW - 16) side = -side; fn.side = side;   // tekme yeri arenanın içinde kalır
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
  const bare = game.forceFin && !game.forceFin.startsWith('fe_') ? null : game.forceFin || FE.unarmed(winner, loser) || FE.armed(winner, loser);
  if (winner.weaponHand === 'none') { winner.weaponHand = 's'; winner.noWeapon = false; }
  const ok = LV.def.fin.filter(k => FINISHERS[k] && (!FINISHERS[k].need || FINISHERS[k].need(winner, loser)));
  const type = loser.headless ? 'headless' : bare ? bare : game.forceFin && ok.includes(game.forceFin) ? game.forceFin : (ok.length ? pick(ok) : 'behead'), F = FINISHERS[type];
  game.fin = { type, F, w: winner, l: loser, t: 0, step: 0, phase: 'kneel' };
  game.state = 'finish'; game.timer = 0; game.excite = 1;
  loser.set('fin'); loser.finPose = FP.kneel; loser.finK = 0.1; loser.vx = loser.x < 60 ? 3.2 : loser.x > WW - 60 ? -3.2 : winner.face * 1.5; /* duvar dibindeyse sekip öne gelir, kazanana yer açılır */ loser.burn = 0; loser.bleed = 0;
  winner.set('fin'); winner.finPose = winner.moves.idle; winner.finK = 0.2;
  dropGear(loser); FE.begin(game.fin);
  SFX.crowdBig(); SFX.music(false);
  setTimeout(() => SFX.play('crowdCheer', { vol: 0.8, rate: 0.85 }), 900);
}
function updateFinisher() {
  const fn = game.fin, w = fn.w, l = fn.l, F = fn.F;
  fn.t++;
  if (fn.phase === 'kneel') {
    if (fn.t === 60) { l.finPose = FP.kneelUp; l.finK = 0.06; }
    const tx = clamp(l.x - w.face * F.dist, 16, WW - 16);
    if (fn.t > 50) {
      const d = tx - w.x;
      if (Math.abs(d) > 1) { w.x += Math.sign(d) * Math.min(Math.abs(d), 1.1); w.walkAmp = Math.min(1, w.walkAmp + 0.2); w.walkPh += 0.2 * Math.sign(d) * w.face; }
      else if (fn.t > 110 && GR.choice(fn)) { fn.phase = 'exec'; fn.t = 0; l.finPose = FP.kneel; l.finK = 0.15; }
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
  if (fn.phase === 'done' && fn.type === 'mercy') FE.mercy(fn);
  if (fn.phase === 'done' && fn.t === 60) { petals(game.cam, 90); SFX.crowdBig(); }
  if (fn.phase === 'done' && fn.t > (RUN.on() ? 90 : 170)) {
    if (RUN.on()) { l.burn = 0; RUN.next(); return; }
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
    if (hz.type === 'fire') hz.fx = fxWorld.spawn(FX.campfire, { x: hz.x, y: GROUND + 6, seed: hz.x, light: 1.1 });
  }
}
// tekme önce önündeki mangala ya da fenere, yoksa yerde yatan rakibe gelir. Vurduysa true.
function kickAt(F, O) {
  const f = F.face, hz = game.hazards.find(h => h.up && (h.x - F.x) * f > 0 && (h.x - F.x) * f < 30), near = (O.x - F.x) * f;
  if (hz && (near < 0 || near > (hz.x - F.x) * f)) {
    const g = (O.x - hz.x) * f, hit = g > -4 && g < 44 && !O.dead && !O.invuln && O.state !== 'dodge' && O.jy < 14; SFX.play('kick', { vol: 1 }); hazardBreak(hz, hit ? O : null, f); return true;
  }
  if (O.state === 'down' && BD.lying(O) && near > -6 && near < 36 && O.hp > 0 && O.ribbed !== O.bd.rag) {
    O.ribbed = O.bd.rag; O.hp = Math.max(1, O.hp - 3); BD.blow(O, { d: f, h: .55, p: .8 }); bloodSpray(O.x, GROUND - 7, f, .5, false); dust(O.x, 6);
    SFX.play('kick', { vol: 1, rate: .85 }); FE.voice(O, 'v_gasp', .8); game.feedback(.45, msF(60), f, [F, O]); popup('YERDE TEKME', O.x, GROUND - 60, '#ffb07a'); return true;
  }
  return false;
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
    SFX.play('clash', { vol: 0.9, rate: 0.6 }); SFX.play('g_burn', { vol: 0.8 }); F?.ignite();
    popup('MANGAL DEVRİLDİ!', hz.x, GROUND - 70, '#ff9a2e');
  } else if (hz.type === 'lantern') {
    // taş fener paramparça olur
    for (let i = 0; i < 14; i++) props.push({ kind: 'stone', x: hz.x + rnd(-5, 5), y: GROUND - rnd(6, 34), vx: dir * rnd(0.4, 2.6), vy: -rnd(1, 3.5), a: rnd(0, 6), va: rnd(-0.3, 0.3), floor: GROUND + rnd(-2, 8), size: R(rnd(2, 5)), c: pick(['#5a5862', '#6a6872', '#4a4852', '#7a7882']) });
    dust(hz.x, 20); SFX.play('g_stone', { vol: 1 });
    if (F) { F.hp = Math.max(0, F.hp - 8); F.set('stagger'); F.t = 12; } popup('FENER KIRILDI!', hz.x, GROUND - 70, '#d8d0c0');
  }
  game.feedback(0.75, msF(90), dir, F ? [F] : []); game.excite = Math.min(1, game.excite + 0.4); SFX.crowd(0.7);
  if (F && F.hp <= 0) game.ko(F === player ? enemy : player, F, { x: F.x, y: GROUND - 30 });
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
    pxRing(game.warning.x, GROUND, 18, 4, game.tick % 10 < 5 ? '#bcddfb' : '#fce8aa'); pxPuff(game.warning.x, GROUND, 3, '#fce8aa', '#ffffff', .4);
    text('!',game.warning.x,GROUND-75,3,'#c0e5ff');
  }
  for (const hz of game.hazards) {
    if (hz.type === 'brazier' && !hz.up) { // devrik mangal
      thing(ctx, 'fallen', hz.x + 4 * (hz.dir || 1), GROUND + 5, hz.dir || 1);
    }
    if (hz.type === 'lantern') thing(ctx, hz.up ? 'toro' : 'rubble', hz.x, GROUND + 5);
  }
  if (game.bolt) { // yıldırım: zikzak kanal, mavi parıltı, beyaz çekirdek
    const B = game.bolt, k = B.t / 10;
    for (const [c, w, lv] of [['#3a5ae0', 7, .3 * k], ['#8ab0ff', 3, k + .2], ['#ffffff', 1, 1]]) for (let i = 1; i < B.pts.length; i++) { const p = B.pts[i - 1], q = B.pts[i]; pxLine(p, q, c, w, lv);
      if (i % 4 === 2 && w < 4) { const h = ((i * 37) % 17) - 8, e = { x: q.x + h * 1.6, y: q.y + 9 }; pxLine(q, e, c, 1, lv); pxLine(e, { x: e.x + h * .5, y: e.y + 8 }, c, 1, lv * .7); } }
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
function rumble(F, s, w, ms) { if (game.mode === 'demo') return; if (!inp.rumbleOn) return; if (F === enemy && game.mode !== 'versus') { s *= .45; w *= .45; } const i = padOf(F); if (i === 0 && trig.dev && trig.rumble(s, w, ms)) return; inp.rumble(i, s, w, ms); }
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
    BR.clear();
    this.lock = this.fallen = null;
    if (this.mode === 'quick' || this.mode === 'versus') rollQuick();
    this.ready = false;
    player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); ai.reset(this.round); parts.length = 0; popups.length = 0; emitters.length = 0; slashes.length = 0; for (let i = props.length - 1; i >= 0; i--) if (!(props[i].rest && (props[i].kind === 'arm' || props[i].kind === 'leg' || props[i].kind === 'stone'))) props.splice(i, 1); for (const p of props) p.weapon = false; this.fin = null; this.warning = this.bolt = null; SFX.music(true);
    LV.def.reset?.();
    rollWeather(this.round === 1);
    if (this.mode === 'practice') { player.x = WEAPONS[player.weapon].shaft ? 315 : WEAPONS[player.weapon].free ? 337 : 330; enemy.x = 361; }
    if (this.mode === 'duel') duelRound();
    RUN.round();
    this.favor = this.boost = 0;
    if (this.match) {
      const m = this.match;
      enemy.stats = {...enemy.moves.stats, speed:enemy.moves.stats.speed * [.76,.9,1,1.08][m.rank],
        dmg:enemy.moves.stats.dmg * (m.final ? 1.32 : [.7,.85,1,1.1][m.rank])};
    }
    GR.round();
    this.state = 'intro'; this.timer = 0; this.timeScale = 1; this.wave = 0; SFX.horn(); fxWorld.list = fxWorld.list.filter(fx => fx.meta.loop);
    this.cam = this.round % 2 ? 0 : WW - W; // kamera arenayı tarayarak gelir
    if (!this.music) { this.music = true; SFX.music(true); }
    startPrefight(); EN.arm();
  },
  ko(winner, loser, pt) {
    if (loser.lastBreath && !loser.dead) { loser.lastBreath = false; loser.hp = 1; loser.set('stagger'); loser.t = 0; popup('SON NEFES!', loser.x, GROUND - 84, '#ffd34d'); this.flash = .3; SFX.play('perfect'); return; }
    if (this.mode === 'practice') { // kafasız gövde önce yıkılır, sonra yeni rakip gelir (kafa havadayken gövdede kafa bitmesin)
      if (!loser.headless) { loser.reset(loser === enemy ? 361 : 330, loser === enemy ? -1 : 1); return; }
      loser.dead = true; loser.set('dying'); loser.fallDir = pick([-1, 1]); loser.vx = winner.face * 2.4; this.fallen = { F: loser, t: 100 }; return;
    }
    const quick = RUN.ko(winner, loser), final = quick ?? (this.mode === 'road' || this.wins[winner === player ? 0 : 1] + 1 >= 2);
    bloodSpray(pt.x, pt.y, winner.face, -0.3, true); bloodSpray(pt.x, pt.y, winner.face, 0.4, true);
    if (final) {
      // maçı bitiren darbe: diz çöktür ve infaz
      this.feedback(1, msF(TUNE.hitstopKoMs), winner.face, [winner, loser]); this.flash = 0.5; this.excite = 1; this.slow(0.35, 50);
      fxWorld.spawn(FX.critHit, { x: pt.x, y: GROUND, height: GROUND - pt.y, palette: PAL.blood, flip: winner.face < 0, seed: 7 });
      SFX.ko(); SFX.finale(); rumble(loser, 1, 1, 700); rumble(winner, .6, .6, 400);
      this.state = 'killcam'; this.kc = { w: winner, l: loser, t: 0, pt }; this.timeScale = 0.2; this.slowT = 80; loser.set('hit'); loser.stun = 999; return;
    }
    loser.dead = true; loser.set('dying'); loser.fallDir = pick([-1, 1]); loser.vx = winner.face * 2.4;
    this.state = 'ko'; this.timer = 0; this.timeScale = 0.35; this.winner = winner; this.excite = 1; this.wave = 1;
    this.feedback(1, msF(TUNE.hitstopKoMs), winner.face, [winner, loser]); this.flash = 0.5;
    fxWorld.spawn(FX.critHit, { x: pt.x, y: GROUND, height: GROUND - pt.y, palette: PAL.blood, flip: winner.face < 0, seed: 7 });
    SFX.ko(); SFX.crowd(1); if (winner !== player) setTimeout(() => SFX.boo(), 900);
  },
  step() {
    SFX.mood(this, player, enemy, this.state === 'select' || demo.on && DEMO_STATES.includes(this.state));
    inp.versus = this.mode === 'versus'; inp.poll(); FE.tick();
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
    if (DEMO_STATES.includes(this.state)) { demoStep(); return; }
    if (demo.on) demoEnd();
    if (MENU_STATES.includes(this.state)) { this.idleAnim(); this.tickEvents(); return; }
    if (this.state === 'end' && this.mode === 'career') { if (this.timer % 40 === 0) petals(this.cam, 8); this.timer++; updateParts(); updateGore(); return; }
    if (this.state === 'select') {
      if (this.selGuard > 0) { this.selGuard--; for (const k of ['Enter', 'Space', 'KeyJ']) delete pressed[k]; }
      let s = this.sel, n=LEVEL_ORDER.length;
      if (tap('KeyA','ArrowLeft')) s=(s+n-1)%n;
      if (tap('KeyD','ArrowRight')) s=(s+1)%n;
      if (tap('ArrowUp','KeyW') && s-8>=0) s-=8;
      if (tap('ArrowDown','KeyS') && s+8<n) s+=8;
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
    if (tap('KeyR') && !RUN.on()) { if (this.state === 'end' && this.mode === 'quick' && RUN.lost()) RUN.rematch(); this.newMatch(); return; }
    if (this.state === 'intro' && this.pre) { if (this.cine) this.pre = null; else { stepPrefight(); this.idleAnim(); this.tickEvents(); return; } }
    this.bout();
  },
  // dövüşün bir karesi (menü arkasındaki gösteri de bunu kullanır)
  bout() {
    this.timer++;
    if (this.slowT > 0) this.slowT--; else if (this.state !== 'ko' && this.timeScale < 1) this.timeScale = Math.min(1, this.timeScale + 0.03);
    if (this.state === 'killcam') { const K = this.kc; K.t++; K.w.update({}, K.l); K.l.update({}, K.w); updateParts(); updateGore(); BR.tick(); this.tickEvents(); if (K.t > 46) { this.timeScale = 0.6; startFinisher(K.w, K.l); } return; }
    HALL.tick();
    if (this.state === 'finish') { updateFinisher(); player.update({}, enemy); enemy.update({}, player); updateParts(); updateGore(); BR.tick(); this.tickEvents(); this.excite = Math.max(0.6, this.excite - 0.002); return; }
    if (this.state === 'intro' && this.mode === 'road' && !this.ready) { if (tap('Enter', 'KeyJ', 'Space')) { this.ready = true; this.timer = 196; } else if (this.timer > 150) this.timer = 150; }
    if (this.state === 'intro' && this.timer > (this.mode === 'road' ? 235 : 200)) {
      if (LV.def.ride && this.mode !== 'practice' && !(this.mode === 'duel' && this.duel.d.foot)) {this.state='tilt';this.timer=1;}
      else this.state='fight';
      EN.end(); SFX.fight(); SFX.crowd(.25);
    }
    if (this.state === 'tilt') { LV.def.ride(this.timer,tap);updateParts();this.tickEvents();return; }
    if (this.state === 'ko') {
      if (this.timer > 60) this.timeScale = Math.min(1, this.timeScale + 0.02);
      if (this.timer === 70) petals(this.cam, 70);
      if (this.timer === 90 && !this.winner.dead) { this.winner.set('win'); }
      if (this.timer > 120 && this.timer < 200 && this.timer % 10 === 0) petals(this.cam, 6);
      if (RUN.on() && this.timer > 175) { RUN.next(); return; }
      if (this.timer > 280) {
        this.wins[this.winner === player ? 0 : 1]++;
        if (this.wins[0] >= 2 || this.wins[1] >= 2) { this.state = 'end'; this.timer = 0; SFX.gong(); SFX.crowd(1); petals(this.cam, 90); this.wave = 1; }
        else { this.round++; this.newRound(); }
        return;
      }
    }
    if (this.state === 'end' && this.mode === 'duel') { if (tap('Enter')) endDuel(); return; }
    if (this.state === 'end') { if (tap('Enter')) { this.fin=null; this.state = 'select'; props.length = 0; emitters.length = 0; player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); SFX.music(false); return; } if (this.timer % 40 === 0) petals(this.cam, 8); }
    if (this.mode === 'duel' && this.state === 'fight') duelTick();
    const pin = this.mode === 'demo' ? (this.frozen ? {} : aiExtras(ai2.input(player, enemy), player, enemy)) : inp.fighter(0);
    // aktöre özel donma: sadece çarpışan dövüşçüler durur, parçacıklar/kalabalık/efektler akmaya devam eder
    if (!this.frozen && this.state === 'fight') { LV.def.update?.(pin); if (this.state !== 'fight') return; }
    const ein = this.frozen || this.mode === 'practice' ? {} : this.mode === 'versus' ? inp.fighter(1) : aiExtras(ai.input(enemy, player), enemy, player);
    if (this.state === 'fight') RUN.frame(pin);
    if (this.lock && this.state === 'fight') { updateLock(pin, ein); player.update({}, enemy); enemy.update({}, player); updateParts(); updateGore(); this.tickEvents(); return; }
    if (this.state === 'fight') { updateTriggers(); playerExtras(player, pin, enemy); playerExtras(enemy, ein, player); }
    if (this.frozen > 0) {
      this.frozen--; BR.bite(this.frozen); MO.frozen(player); MO.frozen(enemy);
      player.queue(pin); if (this.mode === 'versus') enemy.queue(ein);
    } else { FE.pan(player); player.update(pin, enemy); FE.pan(enemy); enemy.update(ein, player); FE.pan(null); }
    if (this.state === 'intro') EN.step();
    if (this.boost > 0) this.boost--;
    if (this.fallen && --this.fallen.t <= 0) {
      const L = this.fallen.F; this.fallen = null; L.reset(L === enemy ? 361 : 330, L === enemy ? -1 : 1);
      for (let i = props.length - 1; i >= 0; i--) if (props[i].owner === L) props.splice(i, 1);
    }
    if (this.mode === 'practice' && !enemy.dead) {
      if (!BD.lying(enemy) && enemy.state !== 'wake') enemy.x += Math.abs(361 - enemy.x) < 1 ? 361 - enemy.x : (361 - enemy.x) * .12; enemy.vx = 0; enemy.hp = 100; enemy.bleed = enemy.burn = 0;
    }
    if (!player.dead && !enemy.dead) {
      const d = enemy.x - player.x, min = 19;
      if (Math.abs(d) < min) { const push = (min - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); player.x -= push; enemy.x += push; WT.shove(player, enemy, Math.abs(player.vx - enemy.vx));
        const shift = Math.max(0,16-Math.min(player.x,enemy.x)) - Math.max(0,Math.max(player.x,enemy.x)-(WW-16));
        player.x += shift; enemy.x += shift; }
    }
    updateParts(); updateGore(); BR.tick(); this.tickEvents();
    const danger = Math.min(player.hp, enemy.hp) < 35 ? 0.3 : 0;
    this.excite = Math.max(0, this.excite - 0.004);
    SFX.setIntensity(this.state === 'fight' ? Math.min(1, 0.35 + this.excite * 0.6 + danger) : this.excite);
  },
  updateCam() {
    const mid = (player.x + enemy.x) / 2;
    let target = clamp(mid - W / 2, 0, WW - W);
    if (['title', 'select', 'duels', 'settings', 'controls'].includes(this.state)) target = (WW - W) / 2 + Math.sin(this.tick * 0.004) * (WW - W) / 2;
    if (CAMP_STATES.includes(this.state)) target = clamp(player.x - (this.state === 'create' ? 110 : 150), 0, WW - W);
    const k = this.state === 'intro' && this.timer < 110 ? 0.025 : (['title', 'select', 'duels', 'settings', 'controls'].includes(this.state)) ? 1 : 0.08;
    this.cam += (target - this.cam) * k;
    const zT = this.state === 'finish' ? 1.7 + this.zoomPunch : this.state === 'killcam' ? 2.1 : this.state === 'fight' ? 1 + this.zoomPunch : 1; this.zoom += (zT - this.zoom) * (this.state === 'finish' ? 0.05 : this.state === 'killcam' ? 0.18 : this.state === 'fight' ? 0.35 : 0.1); this.zoomPunch *= 0.9;
    const lbT = this.state === 'killcam' ? 34 : this.state === 'fight' || this.state === 'tilt' || ['title', 'select', 'duels', 'settings', 'controls'].includes(this.state) || CAMP_STATES.includes(this.state) ? 0 : 22;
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
function panel(x, y, w, h) { hiDraw(() => AT.panel(ctx, R(x * SS), R(y * SS), R(w * SS), R(h * SS), true)); }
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
// oyma metal çubuk: koyu yuva, üç tonlu dolgu, çentikler
function meter(x, y, w, h, v, col, from = 0) {
  ctx.fillStyle = OUT; ctx.fillRect(x - 2, y - 1, w + 4, h + 2); ctx.fillRect(x - 1, y - 2, w + 2, h + 4); ctx.fillStyle = '#8a6a34'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = '#4a3418'; ctx.fillRect(x, y + h, w + 1, 1); ctx.fillStyle = '#17101a'; ctx.fillRect(x, y, w, h);
  const a = x + R(w * from), n = R(w * clamp(v, 0, 1)); if (n > 0) { ctx.fillStyle = col; ctx.fillRect(a, y, n, h); ctx.fillStyle = mix(col, '#ffffff', .5); ctx.fillRect(a, y, n, 1); ctx.fillStyle = mix(col, '#140a18', .4); ctx.fillRect(a, y + h - 1, n, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(a + n - 1, y, 1, h - 1); }
  ctx.fillStyle = '#17101a'; for (let i = 10; i < w; i += 10) ctx.fillRect(x + i, y + 1, 1, h - 2);
}
function drawPractice() {
  panel(78,51,324,59);
  const age = player.contact == null ? -1 : game.tick - player.contact;
  const end = msF(linkEnd(player));
  const scale = 180 / Math.max(20,end+3);
  const label = age >= 0 && age < end+16 && !player.broken ? timing(age,[TUNE.linkStartMs,linkEnd(player)]) : player.verdict;
  center(player.history.join('  ') || 'J İLE BAŞLA',60);
  center(label || 'İSABETTEN SONRA TEKRAR BAS',76,2,label === 'KUSURSUZ'?'#7cf1bf':'#ffc784');
  meter(150, 95, 180, 5, (end - msF(TUNE.linkStartMs) + 1) * scale / 180, '#4aa87c', msF(TUNE.linkStartMs) * scale / 180);
  const nx = 150 + R(clamp(age * scale, 0, 180)); ctx.fillStyle = OUT; ctx.fillRect(nx - 2, 90, 5, 14); for (const [a, b, w, c] of [[-1, 91, 3, '#ffffff'], [-1, 92, 3, '#f0e2c0'], [0, 93, 1, '#ffffff'], [0, 94, 1, '#ffffff'], [0, 95, 1, '#f0e2c0'], [0, 96, 1, '#f0e2c0'], [0, 97, 1, '#f0e2c0'], [0, 98, 1, '#d8b878'], [0, 99, 1, '#d8b878'], [-1, 100, 3, '#d8b878'], [-1, 101, 3, '#a07a40']]) { ctx.fillStyle = c; ctx.fillRect(nx + a, b, w, 1); }
}
// küçük portre: dövüşçünün başı ve omzu mantık pikselinde bir kez çizilir. key değişmedikçe aynı resim kullanılır
const busts = new Map();
function bust(F, key, w, h, top, arms) {
  let c = busts.get(key); if (c) return c; if (busts.size > 90) busts.clear();
  const [q, g] = mkCanvas(w, h), sv = [F.x, F.jy, F.flash, F.state, F.spose, F.headless, F.rot, F.crouch, F.cr, F.dead, F.weapon, F.noWeapon, F.noShield];
  Object.assign(F, { x: 0, jy: 0, flash: 0, state: 'idle', spose: { ...F.moves.idle }, headless: false, rot: 0, crouch: false, cr: 0, dead: false, noWeapon: true, noShield: true });
  if (arms) Object.assign(F.spose, arms);
  try { const J = F.joints(); g.setTransform(1, 0, 0, 1, R(w / 2 - J.head.x - F.face * 2), top - R(J.head.y)); F.draw(g, 1); } finally { [F.x, F.jy, F.flash, F.state, F.spose, F.headless, F.rot, F.crouch, F.cr, F.dead, F.weapon, F.noWeapon, F.noShield] = sv; }
  busts.set(key, q); return q;
}
// HUD'ın durağan parçaları: anahtar değişmedikçe bir kez çizilmiş resim basılır (hiDraw içinde, gerçek piksel)
const hudPics = {};
function hudPic(id, w, h, key, draw, x, y) {
  const P = hudPics[id] ||= {}; if (!P.c || P.c.width !== w || P.c.height !== h) { P.c = document.createElement('canvas'); P.c.width = w; P.c.height = h; P.g = P.c.getContext('2d'); P.key = null; }
  if (P.key !== key) { P.key = key; P.g.clearRect(0, 0, w, h); draw(P.g); }
  ctx.drawImage(P.c, x, y);
}
function drawFace(F, x, y, col) {
  // 34x38 mantık pikseli çerçeve, içinde 64x72 gerçek piksel portre (js/portrait.js). Can azaldıkça yüz kanlanır.
  const lv = F.hp < 25 ? 3 : F.hp < 50 ? 2 : F.hp < 75 ? 1 : 0, hit = F.flash > 0 || F.state === 'hit', c = facePortrait(F, lv);
  hiDraw(() => {
    const X = x * SS, Y = y * SS, w = PW, h = PH, dx = hit ? ((game.tick >> 1) & 1) * 4 - 2 : 0;
    hudPic('face' + x, w + 16, h + 16, col + hit, g => {
      const box = (o, k) => { g.fillStyle = k; g.fillRect(8 - o, 8 - o, w + o * 2, h + o * 2); };
      box(5, OUT); box(4, '#f0cc78'); g.fillStyle = '#7a4c1a'; g.fillRect(8 - 3, 8 + h + 2, w + 7, 2); g.fillRect(8 + w + 2, 8 - 3, 2, h + 7); box(2, '#c08a34'); box(1, OUT);
      const top = hit ? '#8a1c18' : mix(col, '#0c0810', .55), bot = hit ? '#3a0a0c' : mix(col, '#0c0810', .86);
      for (let i = 0; i < 6; i++) { g.fillStyle = mix(top, bot, i / 5); g.fillRect(8, 8 + i * 12, w, 12); if (i) for (let q = 0; q < w; q += 4) g.fillRect(8 + q + (i & 1) * 2, 8 + i * 12 - 2, 2, 2); }
    }, X - 8, Y - 8);
    if (F.headless) { for (let i = 0; i < 40; i++) { ctx.fillStyle = i & 4 ? '#a3141c' : '#c8261e'; ctx.fillRect(X + 12 + i, Y + 16 + i, 5, 2); ctx.fillRect(X + 47 - i, Y + 16 + i, 5, 2); } return; }
    if (!c) return;
    ctx.save(); ctx.beginPath(); ctx.rect(X, Y, w, h); ctx.clip(); ctx.drawImage(c, X + dx, Y); ctx.restore();
  });
}
function drawHUD() {
  if (!(game.mode === 'duel' && game.duel.d.noBow)) LV.def.hud?.(center);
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
    meter(197, 33, 86, 4, game.boost ? game.boost / 210 : game.favor / 100, game.boost ? '#ff7a3a' : '#e8a83a');
  }
  if (game.match?.boss) text('FAZ '+ai.phase,W-126,26,1,'#ffc256');
  const BW = 154, L0 = 38;
  // yarım piksel eğimli can barı: metal çerçeve, satır satır renk rampası, %10 çentikleri, hasar izi, düşük canda nabız
  const bar = (x, w, v, dv, col, dir) => hiDraw(() => {
    const X = x * SS, Wd = w * SS, Y = 8 * SS, Hh = 9 * SS, lw = R(Wd * dv / 100), cw = R(Wd * v / 100), low = v < 30 && (game.tick >> 3) & 1;
    // iki bar her karede 600 dikdörtgen demekti: yalnız değer değişince çizilir, arada hazır resim basılır
    const BX = 14; hudPic('bar' + dir, Wd + 28, Hh + 4, [cw, lw, col, low].join(), g => {
      const cL = mix(col, '#ffffff', .4), cD = mix(col, '#000000', .45), cDD = mix(col, '#000000', .7);
      for (let i = -2; i < Hh + 2; i++) {
        const sl = R((Hh - i) * .5), x0 = dir > 0 ? BX + sl : BX - sl, inner = i >= 0 && i < Hh;
        g.fillStyle = i === -2 ? '#6a7a8a' : i === Hh + 1 ? '#05070a' : OUT; if (!inner) { g.fillRect(x0 - 2, 2 + i, Wd + 4, 1); continue; }
        g.fillStyle = OUT; g.fillRect(x0 - 2, 2 + i, 2, 1); g.fillRect(x0 + Wd, 2 + i, 2, 1);
        g.fillStyle = i < 2 ? '#2a2430' : '#16121c'; g.fillRect(x0, 2 + i, Wd, 1);
        g.fillStyle = '#f3e2b0'; g.fillRect(dir > 0 ? x0 : x0 + Wd - lw, 2 + i, lw, 1);
        const t = i / Hh; g.fillStyle = low ? (t < .3 ? '#ffd0c0' : '#ff6a4a') : t < .15 ? '#ffffff' : t < .35 ? cL : t < .75 ? col : t < .9 ? cD : cDD;
        g.fillRect(dir > 0 ? x0 : x0 + Wd - cw, 2 + i, cw, 1);
        g.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 1; k < 10; k++) g.fillRect(x0 + R(Wd * k / 10), 2 + i, 1, 1);
      }
    }, X - BX, Y - 2);
    // sağlık parıltısı: barın üstünde kayan ışık
    const gx = (game.tick * 4) % (Wd + 200) - 100; if (gx > 0 && gx < cw) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(dir > 0 ? X + gx : X + Wd - gx, Y + 2, 6, Hh - 4); }
  });
  const sbar = (x, w, v, dir) => hiDraw(() => {
    const X = x * SS, Wd = w * SS, Y = 19 * SS, cw = R(Wd * v / 100), c = v < 25 ? '#d9583a' : '#e0b04e';
    ctx.fillStyle = OUT; ctx.fillRect(X - 2, Y - 2, Wd + 4, 7);
    ctx.fillStyle = '#1a1610'; ctx.fillRect(X, Y, Wd, 3);
    ctx.fillStyle = c; ctx.fillRect(dir > 0 ? X : X + Wd - cw, Y, cw, 3); ctx.fillStyle = mix(c, '#ffffff', .45); ctx.fillRect(dir > 0 ? X : X + Wd - cw, Y, cw, 1);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; for (let k = 1; k < 20; k++) ctx.fillRect(X + R(Wd * k / 20), Y, 1, 3);
  });
  const pc = player.hp < 30 ? '#d9583a' : '#c4302a', ec = enemy.hp < 30 ? '#d9583a' : '#2f8fb0';
  drawFace(player, 3, 4, '#c4302a'); drawFace(enemy, W - 35, 4, '#2f8fb0');
  bar(L0, BW, player.hp, player.dhp, pc, 1); bar(W - L0 - BW, BW, enemy.hp, enemy.dhp, ec, -1);
  sbar(L0, 104, player.st, 1); sbar(W - L0 - 104, 104, enemy.st, -1);
  text(player.name, L0 + 2, 25, 1, '#f3e2b0'); text(enemy.name + (game.mode === 'versus' ? '  P2' : ' - AI'), W - L0 - 2, 25, 1, '#f3e2b0', OUT, 'r'); if (game.mode === 'versus') text('P1', L0 + 2 + textW(LT(player.name), 1) + 6, 25, 1, '#97dfd1');
  // özel hareket ve durumlar
  for (const [F, x, al] of [[player, L0 + 2, 'l'], [enemy, W - L0 - 2, 'r']]) {
    const sp = F.moves.special, ready = F.cool <= 0;
    text((al === 'l' ? 'I  ' : '') + sp.name + (ready ? '' : '  ' + Math.ceil(F.cool / 60) + 'S'), x, 33, 1, ready ? '#ffd34d' : '#8a7a68', OUT, al);
    const tags = [...GR.tags(F), F.disarmed && ['SİLAHSIZ','#ffe4ad'], F.tired && ['YORGUN', '#ff9050'], F.rage > 0 && ['ÖFKE', '#ff4a3a'], F.burn > 0 && ['YANIYOR', '#ff9a2e'], F.bleed > 0 && ['KANIYOR', '#d22a24'], F.slow > 0 && ['SAKAT', '#c8a070'], (F.lost.w || F.lost.s) && ['TEK KOL', '#ff7a6a'], F.guardBroken > 0 && ['KALKAN ACIK', '#ffd34d']].filter(Boolean);
    tags.forEach(([t, c], i) => text(t, al === 'l' ? x + i * 44 : x - i * 44, 41, 1, c, OUT, al));
  }
  // tur elmasları (yarım piksel), VS'nin iki yanında
  hiDraw(() => {
    const dia = (cx, cy, on) => { for (let y = -6; y <= 6; y++) { const w = 6 - Math.abs(y); ctx.fillStyle = OUT; ctx.fillRect(cx - w - 1, cy + y, w * 2 + 3, 1); } for (let y = -4; y <= 4; y++) { const w = 4 - Math.abs(y); ctx.fillStyle = on ? (y < -1 ? '#fff2a0' : y < 2 ? '#ffd34d' : '#c89020') : (y < 0 ? '#3a3440' : '#221e28'); ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
    for (let i = 0; i < 2; i++) { dia(W - 36 - i * 14, 25, game.wins[0] > i); dia(W + 36 + i * 14, 25, game.wins[1] > i); }
  });
  text('VS', W / 2, 10, 1, '#c9b48d', OUT, 'c');
}
let uiState = '';
function render() { uiTick++; const sk = game.state + game.paused + game.list; if (sk !== uiState) { uiState = sk; uiIn.enter = uiIn.back = false; uiIn.nav = null; ui.mouse.click = false; } ui.begin(uiIn); uiIn.enter = false; uiIn.nav = null; uiIn.back = false; const before = game.state; renderScene(); drawWipe(); ui.end(); if (game.state !== before) { if (!['fight', 'tilt', 'ko', 'killcam', 'finish', 'lock'].includes(game.state)) wipe.t = 0; for (const k of ['Enter', 'NumpadEnter', 'Space', 'KeyJ']) delete pressed[k]; game.selGuard = 12; } }
// zemin perspektifi: ayak çizgisinin önündeki her satır kameradan biraz daha hızlı kayar, yer düzlemi öne doğru yatar
function floorShear(img, cam, clear) {
  if (clear) return; const k = img.width / (LARENA.w), off = cam - (WW - W) / 2;
  for (let y = GROUND + 2; y < H; y++) { const dx = off * (y - GROUND) * .0042; if (Math.abs(dx) < .25) continue; ctx.drawImage(img, 0, y * k, img.width, k, -R(dx * SS) / SS, y, LARENA.w, 1); }
}
let silCam = 0;
function renderScene() {
  if (DEMO_STATES.includes(game.state) && !game.cine) { drawDemo(); ({ title: drawTitle, settings: drawSettings, controls: drawControls, duels: drawDuels, ...RUN.SCREENS })[game.state](); return; }
  // tam ekran sayfalar arenayı bütünüyle örter: altta boşuna dünya çizme
  if (!game.cine && !game.paused && (game.state === 'story' || game.pre && game.state === 'intro')) { game.flash *= .6; if (game.state === 'story') drawStory(); else drawPrefight(); return; }
  // travma tabanlı sarsıntı (Squirrel Eiserloh / opengame): genlik = travma², artı vuruş yönüne tepme
  const tr = game.trauma * game.trauma, sm = TUNE.shakeMax;
  const ox = R(rnd(-1, 1) * sm * tr + game.kick), oy = R(rnd(-1, 1) * sm * 0.7 * tr);
  game.trauma = Math.max(0, game.trauma - TUNE.traumaDecay / 60); game.kick *= 0.72;
  const cam = game.cam;
  ctx.save(); ctx.translate(ox, oy);
  // arka katmanlar
  const bob = LV.def.rock ? R(LV.def.rock()) : 0; if (bob) ctx.translate(0, bob);
  drawLayer(LSKY, cam); drawLive(ctx, LV.live, game.tick, cam, .08);
  if (fxSky.list.length) { ctx.drawImage(skyLoop.at(game.tick), 0, 0); }
  if (game.lightning > 0.03) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = game.lightning * 0.6; ctx.fillStyle = '#c8d4ff'; ctx.fillRect(0, 0, W, 160); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  drawLayer(LFAR, cam); drawLive(ctx, LV.live, game.tick, cam, .3); if (bob) ctx.translate(0, -bob);
  drawLayer(LSTAND, cam); drawLive(ctx, LV.live, game.tick, cam, .6); drawCrowd(cam);
  // dünya
  ctx.save(); ctx.translate(-R(cam), 0);
  ctx.drawImage(LARENA.c, 0, 0, LARENA.w, LARENA.h); floorShear(LARENA.c, cam);
  ctx.restore(); drawLive(ctx, LV.live, game.tick, cam, 1); ctx.save(); ctx.translate(-R(cam), 0); drawParts(true);
  ctx.restore(); fxWorld.render(ctx, R(cam), 'back', game.tick % 2 === 0); ctx.save(); ctx.translate(-R(cam), 0);
  ctx.drawImage(decals, 0, 0); floorShear(decals, cam, true);
  drawHazards(); drawDuelRing();
  LV.def.draw?.();
  drawLife();
  // uzun gün batımı gölgeleri: siluet → yere yatırılmış
  const SH = LV.def.shadow;
  if (SH && (game.tick % 2 === 0 || Math.abs(silCam - cam) > 40)) { silCam = cam; sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, W, H); sg.translate(-R(cam), 0);
    player.draw(sg); enemy.draw(sg);
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = SH.c; sg.fillRect(0, 0, W, H); sg.globalCompositeOperation = 'source-over'; }
  ctx.restore();
  SNOW.back(ctx, R(cam));
  if (SH) { ctx.save(); ctx.globalAlpha = SH.a; ctx.setTransform(SS, 0, -SH.k * SS, -SH.s * SS, (SH.k * GROUND + ox) * SS, (GROUND * (1 + SH.s) + oy) * SS); ctx.drawImage(sil, R(silCam) - R(cam), 0); ctx.restore(); }
  ctx.save(); ctx.translate(-R(cam), 0);
  ME.mark(); player.drawShadow(); enemy.drawShadow();
  const order = player.dead ? [player, enemy] : enemy.dead ? [enemy, player] : (player.state === 'active' ? [enemy, player] : [player, enemy]);
  drawProps();
  for (const F of [player, enemy]) if (F.ghost > 0) { ctx.globalAlpha = F.ghost / 20; const x0 = F.x; for (let i = 1; i <= 3; i++) { F.x = x0 - F.vx * i * 2.2; F.draw(); } F.x = x0; ctx.globalAlpha = 1; }
  for (let i = game.ghosts.length - 1; i >= 0; i--) { const gh = game.ghosts[i], w = game.fin && game.fin.w; if (--gh.life <= 0 || !w) { game.ghosts.splice(i, 1); continue; } const x0 = w.x; w.x = gh.x; ctx.globalAlpha = gh.life / 22 * 0.45; w.draw(); ctx.globalAlpha = 1; w.x = x0; }
  HALL.drawAlly();
  const fo = game.fin && game.fin.type === 'impale' ? [game.fin.l, game.fin.w] : order;
  for (const f of fo) f.draw();
  player.drawTrail(); enemy.drawTrail(); drawSlashes(); BR.draw(hiWorld); bladeFx(player); bladeFx(enemy);
  drawParts(false);
  LV.def.drawFront?.();
  ctx.restore(); fxWorld.render(ctx, R(cam), 'front', game.tick % 2 === 1); ctx.save(); ctx.translate(-R(cam), 0);
  if (!game.cine) for (const p of popups) text(p.s, p.x, p.y, 1, p.c, OUT, 'c');
  ctx.restore();
  // ön plan + tente
  drawLayer(LFORE, cam); drawLayer(LAWN, cam);
  // ışık: huzmeler, zerreler, renk tonu, vinyet
  SNOW.front(ctx, R(cam));
  if (fxWeather.list.length) fxWeather.render(ctx, 0, 'front', game.tick % 2 === 0);
  if (TUNE.rays && raysFx) {
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = LV.def.rays.alpha; ctx.drawImage(raysLoop.at(game.tick), 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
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
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(zc, clamp(fx - vw / 2, 0, W - vw) * SS, clamp(fy - vh * 0.55, 0, H - vh) * SS, vw * SS, vh * SS, 0, 0, W * SS, H * SS); ctx.restore();
  }
  // ekrana sıçrayan kan ve düşük canda kırmızı kenar (js/brutal.js)
  if (['fight', 'ko', 'killcam', 'lock', 'finish'].includes(game.state)) hiDraw(() => BR.drawScreen(ctx, W * SS, H * SS, player.hp, !game.paused));
  // sinematik bantlar
  const lb = R(game.lb);
  if (lb > 0) { ctx.fillStyle = '#0d0a08'; ctx.fillRect(0, 0, W, lb); ctx.fillRect(0, H - lb, W, lb); }
  if (game.cine) return; // fragman modu (js/trailer.js): arayüz çizilmez

  if (game.paused) { drawPause(); return; }
  if (CAREER_DRAW[game.state]) { CAREER_DRAW[game.state](); return; }
  if (RUN.SCREENS[game.state]) { RUN.SCREENS[game.state](); return; }
  if (game.state === 'end' && game.mode === 'career') { drawCareerResult(); return; }
  if (game.state === 'end' && game.mode !== 'road') { drawAfter(); return; }
  if (game.pre && game.state === 'intro') { drawPrefight(); return; }
  if (game.state === 'story') { drawStory(); return; }
  if (game.state === 'complete') {
    panel(38,66,404,116); center('ARES SUSTU',88,3,'#ffce64');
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
  if (game.state === 'finish') { const fn = game.fin; if (fn.phase === 'kneel' && fn.t > 20 && fn.t < 120) { text(LV.def.chant[0], W / 2, 60, 5, '#e23a2a', '#2a0808', 'c'); text(LV.def.chant[1], W / 2, 98, 1, '#f3e2b0', OUT, 'c'); } drawLastWords(fn); GR.hud(); return; }
  if (game.state !== 'intro' || game.timer > 110) { drawHUD(); RUN.hud(); GR.hud(); ME.hud(); OATH.hud(); }
  drawLock();
  if (game.state === 'killcam') shout('SON DARBE', 'last', game.tick - (shoutT.last ??= game.tick), 124); else shoutT.last = null;
  drawWeatherNote();
  if (game.state === 'intro') {
    if (LV.def.ride && game.mode !== 'practice' && !(game.mode === 'duel' && game.duel.d.foot) && game.timer < 110) { panel(70,79,340,70);center('MIZRAK GEÇİŞİ',94,2);center('1 KALKAN    2 GÖĞÜS    3 KASK',118);center('AÇIK HEDEFİ SEÇ    YEŞİLDE J',133); }
    else if (game.timer < 110) shout('TUR ' + game.round, 'round', game.timer - 24, 170, LV.def.rounds[game.round - 1] || '');
    if (game.timer >= 110) shout('DÖVÜŞ!', 'fight', game.timer - 110, 176);
  }
  if (game.state === 'ko' && game.timer < 160) {
    shout('K.O.', 'ko', game.timer, 156);
  }
}
let WARM;
const [zc, zg] = mkCanvas(W * SS, H * SS);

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
const LEG = legendKit({ dot, seg, limb, poly, polyOut }), LOOKS = HEADS, FIG = makeFigure({ mix, WEAPONS, tick: () => game.tick });
const HAS_BODY = new Set(['hellas', 'tilt', 'steppe', 'egypt', 'ottoman', 'alley', 'olympus', 'boxing', 'cyber', 'pirate', 'plasma', 'ninja']);
Object.assign(LEG.POOLS, LEGENDS2.POOLS); Object.assign(STORY.chapters, LEGENDS2.CHAPTERS); Object.assign(WHY, LEGENDS2.WHY); for (const [k, e] of Object.entries(LEGENDS2.ERAS)) addEra(k, e);
DU.addDuelists(LEG.POOLS); dressHeroes(LEG.POOLS); applyLooks(LEG.POOLS);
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
    name: 'KOLEZYUM', sub: 'ROMA - GÜN BATIMI', p: 'murmillo', e: 'thraex',
    hazards: [{ type: 'brazier', x: 44 }, { type: 'brazier', x: 676 }], birds: PAL.pigeon, birdCall: 'g_wings',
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
    hazards: [{type:'brazier',x:192},{type:'brazier',x:528},{ type: 'fire', x: 50, w: 15 }, { type: 'fire', x: 670, w: 15 }], ice: [[110, 18], [470, 26], [640, 14]], birds: ['#050408', '#0c0a10', '#16121c', '#221c2a', '#302838', '#403648', '#5a4c60'], birdCall: 'crow',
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
    hazards: [{ type: 'lantern', x: 40 }, { type: 'lantern', x: 680 }],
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
    hazards: [], birds: ['#050408', '#0c0a10', '#16121c', '#221c2a', '#302838', '#403648', '#5a4c60'], birdCall: 'crow',
    rays: null, weather: { mod: FX.rain }, sky: null, lightning: true,
    grade: GRADE('#c2c8d8', '#e4e8f0', '#ccd2de'), shadow: null,
    audio: { loops: { crowd: 0.25, rain: 0.5, wind: 0.12 }, step: 'puddle', swing: 'whoosh', clash: 'metalhit', crowdRate: 0.88, music: 'teuton' },
    events: [{ every: [500, 1100], fn: () => game.strike() }, { every: [700, 1500], fn: () => SFX.play('crow', { vol: 0.4 }) }, { every: [1800, 3000], fn: () => SFX.play('neigh', { vol: 0.3 }) }],
    chant: ['DEUS VULT!', 'MERHAMET YOK'], rounds: ['ILK KAN', 'CELIK VE INANC', 'SON HACLI'], loseMsg: 'JAN KILICINI GOGE KALDIRIYOR', winMsg: 'TARIKAT ZAFERINI ILAN EDIYOR',
    fin: ['mordhau', 'misericorde', 'behead', 'impale'], finNames: { mordhau: 'MORDHAU!', misericorde: 'MISERICORDE', behead: 'BAŞ KESME!', impale: 'DEUS VULT!' },
  },
};
const LEVEL_ORDER = ['rome', 'north', 'japan', 'teuton'];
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
    grade:GRADE(...scene.grade),shadow:{k:.75,s:.15,a:.44,c:'#271a2a'},
    audio:{loops:scene.loops,step:d.step||'foot',swing:d.swing||'blade',clash:d.clash||'clash',flesh:d.flesh,crowdRate:.96,music:id},
    events:[{every:[420,850],fn:()=>SFX.play(ambient,{vol:.32})}],
    chant:[d.name,'SON DARBE'],rounds:[d.teaches,'İKİNCİ TUR','SON TUR'],winMsg:'MEYDAN SENİN',loseMsg:'YENİDEN DENE'};
  SFX.style(id,beat);
  LEVEL_ORDER.push(id);
}
const realmKit={Q,MA,MH,MS,FX,PAL,SFX,dust,sparks,popup,game,ctx,panel,dot,seg,limb,poly,polyOut,GROUND,WW,player,enemy,fxWorld};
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
    center(player.name + '   -   ' + LT(m.final ? 'SON RAKİP' : 'RAKİP') + ': ' + enemy.name, 90, 1);
    wrap(LT(m.final ? STORY.final[0].text : ch?.rivals[m.rank] || d.intro), 104).forEach((l,i)=>center(l,142+i*10));
    center(d.teaches+'   /   '+d.intro,166,1,'#97dfd1');
    if (game.timer >= 150 && (game.tick >> 5) & 1) center('ENTER   DÖVÜŞ',182,2,'#ffffff');
  }
  if (!game.saved) center('Tarayıcı kaydı kapalı. İlerleme bu sekmede kalır.',203,1,'#ff9766');
}
const BUILT = {};
let LV = null;
const fxSky = new FxLayer(W, 190), fxWeather = new FxLayer(W, H), fxRays = new FxLayer(W, H), SNOW = makeSnow({ W, H, GROUND, rnd, fighters: () => [player, enemy] });
let raysFx = null, raysLoop = null, skyLoop = null, loopKeep = {};

function buildLevel(id) {
  const def = LEVELS[id];
  LSKY = layer(0.08); LFAR = layer(0.3); LSTAND = layer(0.6); LARENA = layer(1); LAWN = layer(0.85); LFORE = layer(1.3);
  const scn = paintScenery(id, { LSKY, LFAR, LSTAND, LARENA, LAWN, LFORE }, GL); crowd = scn.people;
  reviveCrowd(id);
  return BUILT[id] = { id, def, LSKY, LFAR, LSTAND, LARENA, LAWN, LFORE, crowd, fires: scn.fires, live: scn.live };
}
function useLevel(id) {
  const L = BUILT[id] || buildLevel(id);
  ({ LSKY, LFAR, LSTAND, LARENA, LAWN, LFORE, crowd } = L);
  LV = L; const d = L.def;
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t === 'o') parts.splice(i, 1);   // önceki diyarın armağanları kalmasın
  WARM = (() => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, d.grade.a); g.addColorStop(0.45, d.grade.b); g.addColorStop(1, d.grade.c); return g; })();
  fxWorld.clear(); for (const [mod, x, y] of L.fires) fxWorld.spawn(FX[mod], { x, y, seed: x, light: .8 });
  fxRays.clear(); raysFx = d.rays ? fxRays.spawn(FX.rays, { x: 240, y: 262, palette: d.rays.palette, flip: d.rays.flip, seed: 3 }) : null; raysLoop = raysFx && (loopKeep.id === id && loopKeep.rays?.done ? loopKeep.rays : new LoopStrip(fxRays));
  fxSky.clear(); if (d.sky) fxSky.spawn(d.sky.mod, { x: 240, y: 190, seed: 5 }); skyLoop = d.sky ? (loopKeep.id === id && loopKeep.sky?.done ? loopKeep.sky : new LoopStrip(fxSky)) : null;
  loopKeep = { id, rays: raysLoop, sky: skyLoop };                      // aynı diyarda rövanş: hazır döngüler yeniden çizilmez
  game.birds = []; game.birdT = 300; LV = L; fxWorld.warm(FX.alert, { seed: 4 }); if (L.def.birds) fxWorld.warm(FX.bird, { palette: L.def.birds }); setWeather('default'); lifeSetup();
  setupHazards();
  for (const [F, k] of [[player, d.p], [enemy, d.e]]) F.configure(FIGHTERS[k]);
  game.events = (d.events || []).map(e => ({ ...e, t: R(rnd(e.every[0], e.every[1])) }));
  SFX.setLevel(d.audio);
}
function strikeLightning() { if (game.state === 'fight' && Math.random() < 0.3) { game.warning = {x:pick([player,enemy]).x,t:48}; return; } game.lightning = 1; game.flash = Math.max(game.flash, 0.35); setTimeout(() => SFX.play(Math.random() < 0.5 ? 'thunder' : 'thunderroll', { vol: 0.9 }), R(rnd(200, 1100))); }

// ---------- tarihi düellolar (js/duels.js): liste, taraf seçimi, özel kurallar ve gerçek sonuç ----------
function openDuels() { game.mode = 'quick'; game.duelSide ||= 'a'; game.duelDone = DU.loadDuels(); game.state = 'duels'; }
function duelFighter(d, side) { const v = fighterOf(d.realm, d[side]); return DU.duelSpec(incarnate(d.realm, v), d.mod[side]); }
function beginDuel(d, side) {
  demoEnd();
  SFX.start(); game.match = null; game.cfight = null; game.mode = 'duel'; game.duel = { d, side }; game.wxNote = null; game.sel = LEVEL_ORDER.indexOf(d.realm); useLevel(d.realm);
  player.configure(duelFighter(d, side)); enemy.configure(duelFighter(d, side === 'a' ? 'b' : 'a')); game.newMatch();
  startStory([{ title: d.place[0], sub: d.year[0], text: d.intro[0] }], () => { game.state = 'intro'; game.timer = 0; });
}
function duelRound() {
  const { d, side } = game.duel; if (d.noBow) player.ammo = enemy.ammo = 0; if (game.round > 1) return;
  for (const s of ['a', 'b']) Object.assign(s === side ? player : enemy, d.open?.[s] || {});
}
// taş çember: dışarı basan nefesini yitirir
function duelTick() {
  const r = game.duel.d.ring; if (!r) return;
  for (const F of [player, enemy]) { const out = Math.abs(F.x - WW / 2) > r; if (out) { F.st = Math.max(0, F.st - .9); if (!F.ringOut) popup('ÇEMBERİN DIŞI!', F.x, GROUND - 84, '#ff8a5a'); if (!F.st) F.tired = true; } F.ringOut = out; }
}
function drawDuelRing() {
  const r = game.mode === 'duel' && game.duel?.d.ring; if (!r) return;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = R(WW / 2 + s * (r + 7 + i * 7)), y = GROUND + 1 + i % 2 * 3; ctx.fillStyle = '#1c1a20'; ctx.fillRect(x - 4, y - 4, 9, 6); ctx.fillStyle = '#6a6872'; ctx.fillRect(x - 3, y - 3, 7, 4); ctx.fillStyle = '#a8a6ae'; ctx.fillRect(x - 2, y - 3, 4, 1); }
}
function endDuel() {
  const { d, side } = game.duel, won = game.wins[0] > game.wins[1]; game.duelDone = DU.saveDuel(d.id, side, won);
  game.fin = null; props.length = emitters.length = 0; player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1); SFX.music(false);
  startStory([{ title: 'TARİHTE NE OLDU', sub: d.year[0], text: d.truth[0] }], () => openDuels());
}
function drawDuels() {
  hiDraw(() => { AT.backdrop(ctx); AT.panel(ctx, 16, 12, 928, 516); AT.heading(ctx, 'TARİHİ DÜELLOLAR', 40, 28, { f: 'h3' }); });
  const done = game.duelDone || {};
  const rows = DU.DUELS.map(d => ({ d, label: LT(d.year[0]) + '   ' + LT(d.names[0]), value: () => done[d.id] ? 'KAZANDIN' : '', vcolor: '#89ebbf', act: () => beginDuel(d, game.duelSide) }));
  if (ui.nav && ui.nav[0]) { game.duelSide = ui.nav[0] < 0 ? 'a' : 'b'; ui.nav = null; SFX.blip(); }
  const st = menu('duels', rows, 18, 46, 196, 16, { max: 12, back: () => goHome() }), d = rows[st.sel].d, side = game.duelSide, X = 226;
  text(d.place[0], X, 48, 1, '#c8a878');
  for (const [i, s] of ['a', 'b'].entries()) {
    const x = X + i * 122, on = s === side, v = fighterOf(d.realm, d[s]), sc = DU.schoolOf(d.realm, d[s]), m = ui.mouse;
    if (m.x >= x && m.x < x + 116 && m.y >= 60 && m.y < 112 && m.click) { m.click = false; game.duelSide = s; SFX.blip(); }
    ctx.fillStyle = on ? '#d8a040' : '#4a3420'; ctx.fillRect(x, 60, 116, 52); ctx.fillStyle = on ? '#2e1c12' : '#160e0c'; ctx.fillRect(x + 1, 61, 114, 50);
    const pk = 'd' + d.id + s; let pc = busts.get(pk); if (!pc) { const F = new Fighter('X', 'murmillo', 'gladius', 'scutum'); F.configure(duelFighter(d, s)); F.reset(0, i ? -1 : 1); pc = bustClip(F); if (pc) busts.set(pk, pc); else pc = bust(F, pk + '-', 38, 50, 16); }
    const px = i ? x + 77 : x + 1; ctx.fillStyle = i ? '#1c2c40' : '#40201c'; ctx.fillRect(px, 61, 38, 50); ctx.fillStyle = i ? '#2c4460' : '#683428'; for (let b = 0; b < 50; b++) for (let a = b & 1; a < 38; a += 2) if (Math.hypot(a - 19, b - 18) < 15 + (b % 4)) ctx.fillRect(px + a, 61 + b, 1, 1);
    if (!on) ctx.globalAlpha = .55; ctx.drawImage(pc, px, 61, 38, 50); ctx.globalAlpha = 1; const tx = i ? x + 39 : x + 77;
    wrap(LT(v.name), 11).slice(0, 2).forEach((l, j) => text(l, tx, 65 + j * 11, 1, on ? '#ffdf90' : '#a8947c', OUT, 'c'));
    text(sc ? DU.schoolName(sc) : v.title, tx, 88, 1, on ? '#7ad8ff' : '#6a7a84', OUT, 'c'); if (on) text('TARAFIN', tx, 100, 1, '#89ebbf', OUT, 'c'); else if (done[d.id]?.[s]) text('KAZANDIN', tx, 100, 1, '#62a080', OUT, 'c');
  }
  wrap(LT(d.intro[0]), 50).slice(0, 6).forEach((l, i) => text(l, X, 120 + i * 11, 1, '#f4e4c4'));
  text('ÖZEL KURAL', X, 194, 1, '#d8583a'); wrap(LT(d.rule[0]), 50).slice(0, 3).forEach((l, i) => text(l, X, 205 + i * 11, 1, '#89ebbf'));
  text('A / D   TARAF     ENTER   DÖVÜŞ     ESC   GERİ', W / 2, 249, 1, '#ffdf90', OUT, 'c');
}
// bölüm seçim ekranı: arkada seçili bölüm canlı oynar
function drawSelect() {
  const d = LV.def, m = ui.mouse;
  hiDraw(() => { ctx.fillStyle = 'rgba(8,4,6,.35)'; ctx.fillRect(0, 0, W * SS, H * SS); AT.panel(ctx, 12, 8, 936, 204); AT.heading(ctx, game.mode === 'practice' ? 'ANTRENMAN' : game.mode === 'versus' ? 'İKİ KİŞİLİK' : 'HIZLI MAÇ', 36, 22, { f: 'h2' }); });
  text((game.sel + 1) + ' / ' + LEVEL_ORDER.length, 462, 12, 1, '#c8a878', OUT, 'r');
  LEVEL_ORDER.forEach((id, i) => { // küçük çerçeveli diyar tabloları
    const x = 15 + i % 8 * 57, y = 31 + Math.floor(i / 8) * 36, on = i === game.sel;
    if (m.click && m.x >= x && m.x < x + 53 && m.y >= y && m.y < y + 34) { m.click = false; if (on) pressed.Enter = true; else game.pendingSel = i; }
    const th = realmThumb(id); hiDraw(() => { const X = x * SS, Y = y * SS; ctx.fillStyle = on ? '#fff0b8' : '#6a4420'; ctx.fillRect(X - 1, Y - 1, 104, 50); ctx.fillStyle = on ? '#d8a040' : '#2a1408'; ctx.fillRect(X, Y, 102, 48); if (th) ctx.drawImage(th, X + 2, Y + 2); else { ctx.fillStyle = '#1c1210'; ctx.fillRect(X + 2, Y + 2, 98, 44); } if (!on) { ctx.fillStyle = 'rgba(8,4,6,.35)'; ctx.fillRect(X + 2, Y + 2, 98, 44); } });
    let nm = LT(LEVELS[id].name); while (textW(nm, 1) > 56 && nm.includes(' ')) nm = nm.slice(0, nm.lastIndexOf(' ')); text(nm, x + 25.5, y + 26, 1, on ? '#ffdf90' : '#a8947c', OUT, 'c');
  });
  panel(23, 110, 434, 38); center(d.sub, 115, 2, '#ffdf90'); center(d.teaches + '    /    ' + (POOLS[LV.id]?.list.length || 2) + ' FARKLI SAVAŞÇI, HER EL YENİ BEDEN', 135);
  if (game.mode === 'versus') { inp.versus = true; panel(23, 151, 434, 34); center('OYUNCU 1: ' + inp.who(0) + (inp.who(0) === 'KLAVYE' ? '   WASD  J K L I  SPACE  O FIRLAT' : ''), 158, 1, '#97dfd1'); center('OYUNCU 2: ' + inp.who(1) + (inp.who(1) === 'KLAVYE' ? '   OKLAR  NUM 1 2 3 4 0  (M , . N /)' : ''), 170, 1, '#ffb48a'); }
  center('YÖN TUŞLARI VEYA FARE   DİYAR     ENTER / TIKLA   SEÇ     ESC   GERİ', 259, 1, '#ffdf90');
}
// diyar küçük resmi: gezildikçe her karede en fazla bir diyar kurulur
const thumbs = {};
function realmThumb(id) {
  if (thumbs[id]) return thumbs[id]; const B = BUILT[id]; if (!B || thumbs.tick === game.tick) return null; thumbs.tick = game.tick;
  const [c, g] = mkCanvas(98, 44); g.imageSmoothingEnabled = false; for (const L of [B.LSKY, B.LFAR, B.LSTAND, B.LARENA]) g.drawImage(L.c, (R((WW - W) / 2 * L.p) + 191) * SS, 94 * SS, 98 * SS, 44 * SS, 0, 0, 98, 44); return thumbs[id] = c;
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
      look: v.look || null, iron: !!v.iron, pal, moves: null, title: v.title, vid };
    const school = DU.schoolOf(realm, v.title), styled = DU.applySchool(FS.flavor({ ...M, stats: { ...M.stats, ...(v.stats || {}) } }, realm, FS.styleFor(v.weapon, spec.shield)), school); spec.perks = DU.schoolPerks(school);
    styled.combos = makeCombos(v.base, styled, v.weapon); spec.moves = styled;
    return Object.assign(v, { vid, spec });
  }) };
}
for (const P of Object.values(POOLS)) { P.duel = P.list.filter(v => v.duel); P.list = P.list.filter(v => !v.duel); }
const fighterOf = (realm, title) => { const P = POOLS[realm]; return P?.list.find(v => v.title === title) || P?.duel.find(v => v.title === title); };
function incarnate(realm, v, rand = Math.random) {
  const P = POOLS[realm];
  return { ...v.spec, name: nameFor(P, v, rand), bio: bioFor(realm, v, rand), why: WHY[realm]?.[v.title] || '', ...heroFor(realm, v.title) };
}
// hızlı maçta her el yeni iki savaşçı
function rollQuick() {
  const P = POOLS[LV.id]; if (!P) return;
  const [a, b] = RUN.again() || pairFor(P.list, game.lastPair || []);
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
// [tr, en] çifti: içine ad ya da sayı konmuş metinler sözlükten geçemez, dil burada seçilir
const PICK = p => Array.isArray(p) ? p[lang() === 'en' ? 1 : 0] : LT(p);
function drawStory() {
  const S = game.story; hiDraw(() => AT.chapter(ctx, S.pages[S.i], S.t, realmShot(), S.i, S.pages.length));
}
// ---------- dövüş öncesi: iki savaşçının sayfası, sonra yüz yüze ----------
function realmShot() { const L = LV; return L.shot ||= (() => { const [c, g] = mkCanvas(W, H); g.imageSmoothingEnabled = false; for (const q of [LSKY, LFAR, LSTAND, LARENA]) g.drawImage(q.c, -R((WW - W) / 2 * q.p), 0, q.w, q.h); return c; })(); }
// dövüşçünün idle pozu küçük çizilir, atölye büyütüp ışıkla yontar; nefes için dört kare
function portrait(F, k = 0) {
  const st = game.portraits ||= new Map(), key = F.face + F.name + F.weapon + LV.id; let e = st.get(key); if (!e) { if (st.size > 5) st.clear(); st.set(key, e = []); }
  if (!e[k]) { const P = 8, w = 940, h = 600, ax = F.face > 0 ? 330 : 610, [c, g] = mkCanvas(w, h), sv = [F.x, game.tick, F.flash, F.wounds, F.gore, F.jx]; F.x = 0; F.flash = 0; F.jx = 0; F.wounds = []; F.gore = []; game.tick = R(k * 24);
    try { g.setTransform(P, 0, 0, P, ax, h - 20 - GROUND * P); F.draw(g, P); } finally { [F.x, game.tick, F.flash, F.wounds, F.gore, F.jx] = sv; }
    e[k] = { c, cx: ax, fy: h - 20 }; }
  return e[k];
}
const breathe = (F, t) => bigBust(F, t) || portrait(F, [0, 1, 2, 3, 2, 1][Math.floor(t / 16) % 6]);
function bioPage(F, label) {
  const b = F.bio || {}; return { label, name: F.name, title: F.title, born: b.born, died: b.died, cause: b.cause, quote: b.quote, by: b.by, src: b.src, disputed: b.disputed, body: F.why || '' };
}
function prefightPages() {
  const g = game, vs = g.mode === 'versus', f = g.cfight || {};
  let me;
  if (g.mode === 'career') { const c = g.career, it = c.inv.weapons[c.eq.weapon], mo = CAR.MOTIVES.find(m => m.id === c.motive);
    me = { label: LT('BÖLÜM ' + (c.chapter + 1)) + '   ' + LT(LV.def.name) + '   ' + LT('DÖVÜŞ') + ' ' + (c.step + 1) + ' / 3', name: c.name, title: c.nickname, body: mo ? mo.text : '', stats: [LT('SEVİYE ' + c.level) + '   ' + c.record.w + ' ' + LT('ZAFER') + '  ' + c.record.l + ' ' + LT('YENİLGİ'), f.realm === 'alley' || f.realm === 'boxing' ? 'SİLAHSIZ' : CAR.weaponName(it.w, it.tier), [...player.perks].slice(0, 3).map(x => LT(x)).join('   ')].filter(Boolean) };
  } else me = bioPage(player, vs ? 'OYUNCU 1' : 'BU DÜELLODA RUHUN BU BEDENDE');
  const foe = bioPage(enemy, vs ? 'OYUNCU 2' : f.sev && g.mode === 'career' ? 'EZELİ RAKİP' : g.mode === 'career' && f.boss || g.match?.boss ? 'DİYAR EFENDİSİ' : 'RAKİP');
  if (g.mode === 'career' && f.sev) foe.body = CAR.CH_TEXT.rivalLines[g.career.chapter === 3 ? 0 : 1];
  if (!foe.body) foe.body = LV.def.intro || '';
  if (g.mode === 'career' && enemy.mastery?.length) foe.mastery = LT('USTALIĞI') + ': ' + enemy.mastery.map(LT).join(', ');
  return [me, foe];
}
// tur 1'de iki sayfa ve yüz yüze; sonraki turlarda beden değiştiyse yalnız yüz yüze
function startPrefight() {
  const g = game; g.pre = null; if (g.cine || g.mode === 'practice' || !player.name) return;
  const fresh = g.mode === 'quick' || g.mode === 'versus'; if (g.round > 1 && !fresh) return;
  g.pre = { i: g.round > 1 || RUN.on() ? 2 : 0, t: 0, pages: prefightPages(), full: 1e9 };
}
function stepPrefight() {
  const P = game.pre; P.t++; const go = tap('Enter', 'KeyJ', 'Space');
  if (P.i < 2) { if (go) { if (P.t < P.full) P.t = Math.ceil(P.full) + 20; else { P.i++; P.t = 0; SFX.play(P.i === 2 ? 'draw' : 'blade', { vol: .6 }); } } return; }
  if (P.t === 20) { SFX.clang(true); SFX.crowd(1); }
  if (P.t > 170 || (go && P.t > 24)) { game.pre = null; game.ready = true; game.timer = 24; }
}
function drawPrefight() {
  const P = game.pre, [a, b] = P.pages, bg = realmShot();
  hiDraw(() => { if (P.i === 2) AT.faceoff(ctx, a, b, P.t, bg, breathe(player, P.t), breathe(enemy, P.t + 30)); else P.full = AT.page(ctx, P.pages[P.i], P.t, bg, breathe(P.i ? enemy : player, P.t), !!P.i, [P.i, 2]); });
}
// bedenin hayat kartı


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
    game.lock = null; w.set('idle'); l.set('stagger'); l.t = 0; l.vx = w.face * 4.5; spend(l, 30); w.st = Math.min(100, w.st + 15); RUN.lock(w, l);
    l.hp = Math.max(0.5, l.hp - (game.bushido ? 999 : 7 * w.stats.dmg * w.damageScale)); l.flash = 3;
    const J = l.joints(); bloodSpray(J.neck.x, J.neck.y, w.face, -.3, true); SFX.flesh(true); SFX.crack(); game.feedback(.8, 8, w.face, [w, l]); game.flash = .3;
    popup(w === player ? 'KİLİDİ KIRDIN!' : 'KİLİT KIRILDI', w.x, GROUND - 92, '#ffd34d'); game.excite = 1; SFX.crowd(1);
    rumble(l, 1, .8, 300); rumble(w, .4, .6, 200);
    if (l.hp <= 0.5 && game.bushido) game.ko(w, l, J.neck);
  }
}
function drawLock() {
  const K = game.lock; if (!K) return;
  const x = W / 2 - 60, y = 62; panel(W / 2 - 128, y - 15, 256, 29);
  ctx.fillStyle = '#3a2e36'; ctx.fillRect(x, y, 120, 5);
  const m = x + 60 + clamp(K.p, -1, 1) * 58 * (K.a === player ? 1 : -1); ctx.fillStyle = '#62c598'; ctx.fillRect(x + 60, y, R(m - x - 60), 5); ctx.fillStyle = '#fff'; ctx.fillRect(R(m) - 1, y - 2, 2, 9);
  center(game.mode === 'versus' ? 'KİLİTLENME  -  SALDIRI TUŞUNA HIZLI BAS' : 'KİLİTLENME  -  J TUŞUNA HIZLI BAS', y - 9, 1, (game.tick >> 3) & 1 ? '#ffd34d' : '#fff2c8');
}
function throwWeapon(F) {
  if (F.noWeapon || F.weaponHand === 'none' || F.weapon === 'fist' || WEAPONS[F.weapon].free) return;
  const J = F.joints(); F.noWeapon = true; F.pickupT = 0; F.reach = 24;
  props.push({ kind: 'sword', w: F.weapon, owner: F, fly: true, x: F.x + F.face * 8, y: J.neck.y + 8, vx: F.face * 6.2, vy: -0.5, a: 0, va: F.face * .55, floor: GROUND + rnd(2, 8), face: F.face, life: 0 });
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
  GR.pick(F);
  if (GR.dirty(F, i, opp)) return;
  if (i.throw && F.canAct() && !F.noWeapon) F.set('throw');
  if (i.taunt && F.canAct()) { F.set('taunt'); F.tauntPose = Math.random() < .5 ? 1 : 0; popup(pick(['GEL!', 'HADİ!', 'BU MU?', 'KORKTUN MU?']), F.x, GROUND - 82, '#ffcf73'); SFX.crowd(.7); game.excite = Math.min(1, game.excite + .25); if (F === player) game.favor = Math.min(100, (game.favor || 0) + 20); F.st = Math.min(100, F.st + 12); }
}
// AI: silahını fırlattıysa geri gider, bazen fırlatır, bazen meydan okur
function aiExtras(inp, me, pl) {
  if (!inp) return inp;
  if (me.noWeapon && me.weaponHand !== 'none') { const sw = props.find(p => p.kind === 'sword' && p.owner === me && !p.fly); if (sw) { const d = sw.x - me.x; inp.left = d < -3; inp.right = d > 3; inp.light = inp.heavy = false; } }
  else if (me.canAct() && Math.abs(me.x - pl.x) > 110 && Math.random() < .004 && !WEAPONS[me.weapon].free && me.weapon !== 'fist') inp.throw = true;
  else if (me.canAct() && Math.abs(me.x - pl.x) > 140 && pl.state === 'down' && Math.random() < .02) inp.taunt = true;
  return ME.ai(GR.ai(inp, me, pl), me, pl);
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
const MENU_STATES = ['hall', 'oaths', 'runhome', 'runbody', 'draft', 'fork', 'daily', 'grudge', 'runend', 'title', 'duels', 'settings', 'controls', 'create', 'camp', 'skills', 'shop', 'record', 'event'];
const CAMP_STATES = ['create', 'camp', 'skills', 'shop', 'record', 'event'];
function stepDifficulty(d) {
  const n = difficulties.length;
  game.difficulty = difficulties[(difficulties.indexOf(game.difficulty) + d + n) % n];
  try { localStorage.setItem(difficultyKey, game.difficulty.id); } catch {}
  SFX.blip();
}
// rows: {label, value?, change?(d), act?(), color?, dim?, hint?}; opts: {back, max, small}
const menuSparks = [];
let uiTick = 0;                                         // duraklatınca da akan arayüz saati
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
  if (st.seen !== game.state + game.paused) { st.seen = game.state + game.paused; st.open = uiTick; st.hy = null; }
  const prevSel = st.sel;
  st.sel = clamp(st.sel, 0, n - 1);
  const max = opts.max || n;
  if (ui.nav) {
    const [dx, dy] = ui.nav;
    if (dy) { st.sel = (st.sel + dy + n) % n; SFX.blip(); }
    else if (dx && rows[st.sel].change) { rows[st.sel].change(dx); st.kick = uiTick; }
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
      m.click = false; st.sel = i; st.kick = uiTick;
      if (r.change && m.x < x + 22) r.change(-1);
      else if (r.change && m.x > x + w - 22) r.change(1);
      else if (r.act) { SFX.ok(); r.act(); } else if (r.change) r.change(1);
    }
  }
  if (ui.enter) { ui.enter = false; const r = rows[st.sel]; st.kick = uiTick; if (r.act) { SFX.ok(); r.act(); } else if (r.change) r.change(1); }
  if (ui.back && opts.back) { ui.back = false; SFX.back(); opts.back(); }
  if (st.sel !== prevSel && !opts.hidden) { st.flash = uiTick; for (let k = 0; k < 6; k++) menuSparks.push({ x: x + 4, y: y + (st.sel - st.top) * rh + rh / 2 - 1, vx: rnd(-1.6, -.2), vy: rnd(-1.2, 1.2), life: R(rnd(8, 16)) }); }
  const ty0 = y + (st.sel - st.top) * rh; st.hy = st.hy == null ? ty0 : st.hy + (ty0 - st.hy) * .35;
  if (opts.hidden) return st;
  const age = uiTick - (st.open || 0);
  // seçili satır: fırçayla sürülmüş varak altın, soldan sağa açılır
  { const hy = R(st.hy), k = Math.min(1, (uiTick - Math.max(st.flash || 0, st.open || 0) + 3) / 12), kick = Math.max(0, 1 - (uiTick - (st.kick || -99)) / 10);
    hiDraw(() => { AT.goldBand(ctx, R((x + 1 - kick * 2) * SS), R(hy * SS), R((w - 2) * SS), R((rh - 2) * SS), k); ctx.fillStyle = '#5a4028'; for (let q = 1; q < Math.min(max, n); q++) ctx.fillRect((x + 8) * SS, R((y + q * rh - 1) * SS), (w - 16) * SS, 1); });
    menuSparks.length = 0; }
  for (let k = 0; k < Math.min(max, n); k++) {
    const i = st.top + k, r = rows[i], on = i === st.sel, off = on ? 0 : Math.max(0, 14 - (age - k) * 2), ry = y + k * rh, xo = x0menu;
    x = xo + off;
    const tc = on ? '#1c0a06' : r.dim ? '#6a5a50' : (r.color || '#d8c4a8'), ty = ry + (rh - 2) / 2 - 2.5, so = on ? null : OUT;
    const v = r.value ? r.value() : null;
    if (v != null) {
      text(r.label, x + 6, ty, 1, tc, so);
      if (r.change) { text('<', x + w - 112, ty, 1, tc, so); text('>', x + w - 9, ty, 1, tc, so); }
      text(v, x + w - (r.change ? 57 : 6), ty, 1, on ? '#4a140a' : (r.vcolor || '#e0b070'), so, r.change ? 'c' : 'r');
    } else { const big = opts.big && rh >= 20 && textW(LT(r.label), 2) < w - 8; text(r.label, x + w / 2, big ? ty - 2 : ty, big ? 2 : 1, tc, so, 'c'); }
  }
  x = x0menu;
  if (n > max) { ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x + w + 2, y, 2, max * rh); ctx.fillStyle = '#e8b65a'; ctx.fillRect(x + w + 2, y + R(st.top / n * max * rh), 2, R(max / n * max * rh)); }
  return st;
}
// ---------- ana menü (js/stage.js): arkada canlı dövüş, önde dev logo ve satırlar ----------
const GAME_TITLE = 'LAST GRAIN';                       // oyun adı tek yerden değişir
const MENU_INFO = {
  career: 'Kendi savaşçını yarat, ARES şampiyonuna kadar yüksel.', quick: 'Rastgele iki savaşçı, tek düello.',
  duels: 'Gerçekten yaşanmış ya da anlatılmış düellolar. Tarafını seç.', versus: 'Aynı ekranda iki oyuncu.', practice: 'Hamleleri ve zincirleri rahatça dene.', settings: 'Zorluk, dil, titreşim ve Bushido.', controls: 'Klavye ve kol tuşları.',
};
// yarım piksel çizim: koordinatlar 960x540 tuval pikseli
function hiDraw(fn) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); try { fn(); } finally { ctx.restore(); } }
const AT = makeStage({ LT, up: upTr });
const ROUND_TR = { 'ILK KAN': 'İLK KAN', 'IKINCI TUR': 'İKİNCİ TUR', 'BUZ VE DEMIR': 'BUZ VE DEMİR', 'CELIK VE INANC': 'ÇELİK VE İNANÇ', 'SON HACLI': 'SON HAÇLI' };   // diyar tanımlarındaki adlar dil anahtarıdır, ekranda doğru yazılır
const SHT = makeShout(ctx, W * SS), shoutT = {}, shout = (s, kind, t, y, sub) => { if (t >= 0) hiDraw(() => SHT.say(upTr(LT(s)), kind, Math.floor(t), y, sub && upTr(lang() === 'en' ? LT(sub) : ROUND_TR[sub] || LT(sub)))); },
  shoutWarm = () => { for (const [w, k, sub] of [['TUR 1', 'round', 1], ['TUR 2', 'round', 1], ['TUR 3', 'round', 1], ['DÖVÜŞ!', 'fight'], ['SON DARBE', 'last'], ['K.O.', 'ko']]) SHT.warm(upTr(LT(w)), k, sub); };   // büyük dövüş yazıları: js/shout.js
const NOTE = () => !SFX.ready() ? 'SES İÇİN EKRANA TIKLA YA DA BİR TUŞA BAS' : isDS() && !trig.dev ? (trig.status === 'blocked' ? 'PS5 KOLU: BU SAYFA TETİKLERE İZİN VERMİYOR   -   OYUNU BASLAT.BAT İLE AÇ' : trig.status === 'nohid' ? 'PS5 KOLU: TETİK İÇİN CHROME VEYA EDGE GEREKİR' : 'PS5 KOLU ALGILANDI   -   AYARLARDAN BAĞLA') : null;
// Menünün arkasında oyunun kendisi oynar: iki yapay zekâ gerçek kurallarla dövüşür, her ölümden sonra başka diyara geçilir.
const DEMO_STATES = ['hall', 'oaths', 'runhome', 'runbody', 'daily', 'grudge', 'title', 'settings', 'controls', 'duels'];
const demo = { on: false, cx: 0, state: 'fight', order: [], i: 0, cut: 0, t: 0, a: '', b: '' }, ai2 = new AI();
function demoClear() { game.excite = game.trauma = game.kick = game.hitstop = game.favor = 0; game.pools = []; game.dash = game.fallen = null; game.fin = game.lock = game.kc = null; game.frozen = game.flash = game.zoomPunch = game.lb = 0; game.zoom = game.timeScale = 1; game.ghosts.length = props.length = emitters.length = 0; dcx.clearRect(0, 0, WW, H); }
function demoNext() {
  if (demo.i >= demo.order.length) { demo.order = [...LEVEL_ORDER].filter(id => id !== 'tilt').sort(() => Math.random() - .5); if (!demo.t) demo.order = ['rome', ...demo.order.filter(id => id !== 'rome')]; demo.i = 0; }
  const id = demo.order[demo.i++], L = POOLS[id].list.filter(v => !v.final), a = pick(L), b = pick(L.filter(v => v !== a));
  demoClear(); useLevel(id);
  const A = incarnate(id, a), B = incarnate(id, b); player.configure(A); enemy.configure(B); player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1);
  ai.reset(3); ai2.reset(3); game.round = 1; game.wins = [0, 0]; Object.assign(demo, { on: true, state: 'fight', t: 1, a: A.name, b: B.name, cut: 1 });
}
function demoSwap(fn) { const k = [game.state, game.mode, game.cine]; game.state = demo.state; game.mode = 'demo'; game.cine = true; try { fn(); } finally { demo.state = game.state; [game.state, game.mode, game.cine] = k; } }
function demoStep() {
  if (!demo.on) demoNext(); if (demo.t++ % 30 === 1) SFX.hush(.3); demo.cut = Math.max(0, demo.cut - .04);
  demoSwap(() => game.bout());
  const over = demo.state === 'ko' && game.timer > 190 || demo.state === 'end' || demo.t > 60 * 75;
  if (over || demo.out) { demo.out = (demo.out || 0) + .04; demo.cut = demo.out; if (demo.out >= 1) { demo.out = 0; demoNext(); } }
}
function demoEnd() { if (!demo.on) return; demo.on = false; demo.out = 0; demoClear(); SFX.hush(1); }
// menü kamerası: aynı sahnenin tam 2 kat yakını (bir oyun pikseli dört ekran pikseli), dövüş sağ yarıda kalır
function drawDemo() {
  if (!demo.on) demoNext();
  const mid = clamp((player.x + enemy.x) / 2 - game.cam - 152, 0, W / 2); demo.cx += (mid - demo.cx) * (demo.t < 3 ? 1 : .08); const cx = R(demo.cx);
  // yalnız ekranda görünecek çeyrek çizilir, sonra 2 kat büyütülür
  ctx.save(); ctx.beginPath(); ctx.rect(cx, 128, W / 2, H / 2); ctx.clip(); demoSwap(renderScene); ctx.restore();
  hiDraw(() => { ctx.imageSmoothingEnabled = false; ctx.drawImage(ctx.canvas, cx * SS, 128 * SS, W, H, 0, 0, W * SS, H * SS); AT.blocks(ctx, demo.cut); });
}
function drawTitle() {
  const c = game.career || CAR.loadCareer();
  const en = lang() === 'en', run = RUN.titleRows(), R1 = id => run.find(r => r.id === id), G = (id, tr, eng, info, einfo, items) => ({ id, label: en ? eng : tr, info: en ? einfo : info, items });
  const TREE = [
    ...run.filter(r => r.id === 'grudge'), R1('runhome'),
    { id: 'career', p: 0, label: 'KARİYER', act: c ? () => { game.career = c; enterCamp(); } : () => startCreate() },
    G('g_duel', 'DÜELLO', 'DUEL', 'Hızlı maç, tarihi düellolar, iki kişilik ve antrenman.', 'Quick match, historic duels, two players and practice.', [
      { id: 'quick', p: 1, label: 'HIZLI MAÇ', act: () => { game.mode = 'quick'; game.state = 'select'; } },
      { id: 'duels', p: 1, label: 'TARİHİ DÜELLOLAR', act: () => openDuels() },
      { id: 'versus', p: 2, label: 'İKİ KİŞİLİK', act: () => { game.mode = 'versus'; game.state = 'select'; } },
      { id: 'practice', p: 3, label: 'ANTRENMAN', act: () => { game.mode = 'practice'; game.state = 'select'; } }]),
    G('g_day', 'BUGÜN', 'TODAY', 'Her gün yenilenen düello ve yeminler.', 'A duel and three oaths, new every day.', [R1('daily'), OATH.row()]),
    HALL.row(),
    G('g_opt', 'SEÇENEKLER', 'OPTIONS', 'Ses, görüntü ve tuşlar.', 'Sound, display and keys.', [
      { id: 'settings', p: 4, label: 'AYARLAR', act: () => { game.state = 'settings'; } },
      { id: 'controls', p: 5, label: 'KONTROLLER', act: () => { game.state = 'controls'; } }]),
  ];
  // kısa liste: DÜELLO, BUGÜN ve SEÇENEKLER kendi alt listesini açar. Yeni satırı uygun gruba koy, ana listeyi uzatma.
  const T0 = game.titleTree ||= { open: null, main: 0 }, enter = id => { if (!id) { game.menus.title.sel = T0.main; } else { T0.main = game.menus.title.sel; game.menus.title.sel = 0; } T0.open = id; AT.S.open = uiTick - 30; };
  const group = TREE.find(r => r.id === T0.open && r.items), list = group ? [...group.items, { id: 'back', label: 'GERİ', info: en ? 'Back to the main menu.' : 'Ana menüye dön.', act: () => enter(null) }] : TREE.map(r => r.items ? { ...r, act: () => enter(r.id) } : r);
  const rows = list.map(r => ({ ...r, info: r.info ? r.info : r.id === 'career' && c ? c.name + ', ' + LT('SEVİYE ' + c.level).toLocaleLowerCase(lang() === 'en' ? 'en' : 'tr') : MENU_INFO[r.id] })); rows.head = group && group.label;
  const m = ui.mouse; let go = false;
  if (m.click) { const h = AT.hit(m.x * SS, m.y * SS, rows.length); m.click = false; if (h) { if (h.i === game.menus.title?.sel) go = true; else { game.menus.title.sel = h.i; SFX.blip(); } } }
  if (ui.enter) { go = true; ui.enter = false; }
  const st = menu('title', rows, -99, -99, 1, 1, { hidden: true, back: group && (() => enter(null)) });
  hiDraw(() => {
    AT.title(ctx, rows, st.sel, uiTick, GAME_TITLE, demo.on && { place: LV.def.name, a: demo.a, b: demo.b });
    const note = NOTE();
    if (note) setType(ctx, upTr(LT(note)), W * SS - 28, 462, 'ui', (game.tick >> 5) & 1 ? '#ffd34d' : '#c8a878', { align: 'r', shadow: '#000000' });
  });
  if (go) { SFX.ok(); if (!['settings', 'controls', 'duels', 'runhome', 'daily', 'grudge', 'hall', 'oaths', 'back'].includes(rows[st.sel].id) && !rows[st.sel].items) { demoEnd(); goHome(); } rows[st.sel].act(); }
}
function drawSettings() {
  const back = () => { game.state = 'title'; };
  const rows = [
    { label: 'ZORLUK', value: () => LT(game.difficulty.name), vcolor: game.difficulty.color, change: d => stepDifficulty(d) },
    { label: lang() === 'en' ? 'LANGUAGE' : 'DİL', value: () => lang() === 'en' ? 'ENGLISH' : 'TÜRKÇE', change: () => { setLang(lang() === 'en' ? 'tr' : 'en'); shoutWarm(); updateHelp(); SFX.blip(); } },
    { label: 'BUSHIDO', value: () => game.bushido ? 'AÇIK' : 'KAPALI', vcolor: game.bushido ? '#ff7a6a' : null, change: () => { game.bushido = !game.bushido; SFX.blip(); } },
    { label: 'MÜZİK', value: () => SFX.musicVolume() ? '%' + Math.round(SFX.musicVolume() * 100) : 'KAPALI', change: d => { const n = Math.round(SFX.musicVolume() * 4) + (d < 0 ? 4 : 1); SFX.setMusicVolume(n % 5 / 4); SFX.blip(); } },
    { label: 'KOL TİTREŞİMİ', value: () => inp.rumbleOn ? 'AÇIK' : 'KAPALI', change: () => { inp.rumbleOn = !inp.rumbleOn; SFX.blip(); if (inp.rumbleOn) { if (!trig.rumble(.7, .7, 250)) inp.rumble(0, .7, .7, 250); } } },
    { label: 'PS5 TETİK', value: () => ({ on: 'BAĞLI', idle: 'BAĞLA', nohid: 'DESTEK YOK', blocked: 'ENGELLİ', error: 'HATA' })[trig.status], vcolor: trig.dev ? '#89ebbf' : null, act: () => { trig.connect().then(ok => { if (ok) trig.rumble(1, 1, 400); }); } },
    { label: 'GERİ', act: back },
  ];
  hiDraw(() => { AT.backdrop(ctx); AT.panel(ctx, 230, 70, 500, 400); AT.heading(ctx, 'AYARLAR', W * SS / 2, 98, { align: 'c' }); });
  const st = menu('settings', rows, 135, 80, 210, 19, { back });
  const info = ['RAKİBİN HASARI VE ZİNCİR PENCERESİ', 'OYUN DİLİ', 'BUSHIDO: HER TEMİZ VURUŞ ÖLDÜRÜR', 'DİYARIN EZGİSİ, CAN AZALDIKÇA SERTLEŞİR', 'VURUŞ, BLOK VE KO TİTREŞİMİ', 'DUALSENSE TETİK DİRENCİ (CHROME / EDGE)', 'ANA MENÜYE DÖN'][st.sel];
  center(st.sel === 0 ? LT('RAKİP HASARI') + ' %' + Math.round(game.difficulty.damage * 100) + '   ' + LT('KOMBO') + ' ' + TUNE.linkStartMs + ' - ' + linkEnd(player) + ' MS' : info || '', 217, 1, '#c8a878');
}
// ---------- kontroller ekranı: klavye, kol, zincir ipuçları ve emeği geçenler ----------
const CONTROLS_KEYS = [['A / D', 'HAREKET'], ['W / S', 'ZIPLA / EĞİL'], ['J', 'HAFİF SALDIRI'], ['K', 'AĞIR SALDIRI'], ['I', 'ÖZEL HAREKET'],
  ['L (BASILI)', 'KALKAN'], ['BOŞLUK', 'GERİ KAÇIŞ'], ['U', 'DİYAR TEKNİĞİ'], ['O', 'SİLAH FIRLAT'], ['L + O  /  S + O', 'TEKME  /  KUM AT'], ['T', 'MEYDAN OKU'],
  ['ESC', 'DURAKLAT'], ['H', 'HAMLE LİSTESİ'], ['M', 'SES'], ['F', 'TAM EKRAN'], ['G', 'DİL']];
const CONTROLS_PAD = [['SOL ÇUBUK', 'HAREKET'], ['ÇARPI', 'ZIPLA'], ['KARE', 'HAFİF SALDIRI'], ['R2', 'AĞIR SALDIRI'], ['ÜÇGEN', 'ÖZEL HAREKET'],
  ['L2', 'KALKAN'], ['DAİRE', 'GERİ KAÇIŞ'], ['L1', 'DİYAR TEKNİĞİ'], ['R1', 'SİLAH FIRLAT'], ['OPTIONS', 'DURAKLAT']];
function drawControls() {
  hiDraw(() => { AT.backdrop(ctx); AT.panel(ctx, 32, 14, 896, 512); AT.heading(ctx, 'KONTROLLER', W * SS / 2, 34, { align: 'c', f: 'h3' }); });
  text('KLAVYE', 34, 40, 1, '#d8583a'); text('KOL', 254, 40, 1, '#d8583a');
  const key = (k, a, x, y, w) => { hiDraw(() => { ctx.fillStyle = '#5a4028'; ctx.fillRect(x * SS, (y + 7.5) * SS, w * SS, 1); }); text(k, x, y, 1, '#ffd477'); text(a, x + w, y, 1, '#f4e4c4', OUT, 'r'); };
  CONTROLS_KEYS.forEach(([k, a], i) => key(k, a, 34, 53 + i * 10, 192));
  CONTROLS_PAD.forEach(([k, a], i) => key(k, a, 254, 53 + i * 10, 192));
  text('İKİ KİŞİLİK', 254, 163, 1, '#d8583a');
  text('1. OYUNCU: WASD, J K I L', 254, 175, 1, '#d8c4a8'); text('2. OYUNCU: YÖN TUŞLARI, NUMPAD 1-6', 254, 186, 1, '#d8c4a8');
  center('İSABETTEN SONRA ÇİZGİ YEŞİLKEN İKİNCİ TUŞA BAS: ZİNCİR KURULUR. ERKEN BASARSAN KOPAR.', 210, 1, '#ffcf78');
  center('AYNI HAMLEYİ TEKRARLAMAK ONU ZAYIFLATIR. AĞIR SALDIRI KALKANI YORAR.', 220, 1, '#ffcf78');
  menu('controls', [{ label: 'GERİ', act: () => { game.state = 'title'; } }], 180, 231, 120, 15, { back: () => { game.state = 'title'; } });
  center('EFEKTLER: PIXELFX   -   SESLER: EARSHOT VE SFXWRIGHT   -   OYUN HİSSİ: OPENGAME', 250, 1, '#7a6652');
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
  const school = DU.careerSchool(c, realm), moves = DU.applySchool(FS.flavor({ ...M, stats }, c.origin, FS.styleFor(weapon, shield)), school);
  moves.combos = makeCombos(base, moves, weapon);
  const L0 = c.look, perks = new Set([...CAR.perksOf(c), ...DU.schoolPerks(school)]);
  const pal = careerPal('career', base, { skin: L0.skin, cloth: L0.cloth, cape: L0.cloth, hair: L0.hairColor, beard: L0.hairColor, crest: L0.cloth, shield: L0.cloth });
  return { ...FIGHTERS[base], kind: base, name: c.name, title: c.nickname, weapon, shield, helm: helmT || 'bare', look: helmT ? null : 'custom', body, legs,
    cape: armor.id === 'plate' || armor.id === 'mail', capeCross: false, emblem: null, tattoo: false, manica: armor.id !== 'rags', fur: false,
    pal, moves, app: { hair: L0.hair, beard: L0.beard, scars: c.scars }, perks, techMs: sk.tech * 15,
    persona: { lean: 2, guard: 0, sguard: 0, grip: 0, crouch: 0.5, stride: 1, bob: 1 } };
}
function refreshPlayer(realm = 'camp') { const c = game.career; if (c) player.configure(careerSpec(c, realm)); }
function campRealm() { const c = game.career; if (!c) return 'rome'; const path = CAR.careerPath(c.origin, ROAD_ORDER); return path[Math.min(c.chapter, path.length - 1)]; }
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
  wrap(LT(info), 50).slice(0, 6).forEach((l, i) => text(l, 9, 78 + i * 10, 1, '#f4e4c4'));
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
  const need = CAR.xpFor(c.level); meter(238, 14, 76, 4, c.xp / need, '#4aa87c');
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
    { label: 'VARRO İLE KONUŞ', act: () => { const talk = CON.varroTalk(c); cp.talk = cp.talk == null ? 0 : cp.talk + 1; cp.say = talk[cp.talk] || null; cp.tip = cp.say ? 0 : (c.chapter + cp.talk - talk.length) % TIPS.length; enemy.set('win'); SFX.blip(); } },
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
    const st = Math.min(17, Math.floor(200 / nf.path.length)); // yol: her bölüm bir mühür, aradaki çizgi yürünen yol
    nf.path.forEach((id, i) => { const x = 16 + i * st, y = 82, on = i < c.chapter, now = i === c.chapter; if (i) { ctx.fillStyle = i <= c.chapter ? '#c89020' : '#3a2e36'; ctx.fillRect(x - st + 4, y, st - 7, 1); }
      for (let r = 3; r >= 0; r--) { ctx.fillStyle = r === 3 ? (now ? '#fff2a0' : on ? '#8a5a1c' : '#4a3c46') : r === 0 && now ? '#ffffff' : on ? '#e8b040' : now ? '#c4302a' : '#221a26'; for (let q = -r; q <= r; q++) ctx.fillRect(x + q, y - (r - Math.abs(q)), 1, (r - Math.abs(q)) * 2 + 1); } });
    for (let k = 0; k < 3; k++) { ctx.fillStyle = k < c.step ? '#e8b040' : k === c.step ? '#fff2a0' : '#4a3c46'; ctx.fillRect(196 + k * 7, 66, 4, 4); ctx.fillStyle = OUT; ctx.fillRect(196 + k * 7, 66, 1, 1); ctx.fillRect(199 + k * 7, 69, 1, 1); }
  }
  if (cp.tip != null) {
    panel(4, 96, 292, 66); text(CAR.MENTOR, 10, 101, 1, '#97dfd1');
    wrap(cp.say ? PICK(cp.say) : LT(TIPS[cp.tip]), 70).slice(0, 5).forEach((l, i) => text(l, 10, 112 + i * 10, 1, '#f4e4c4'));
  } else {
    panel(4, 96, 292, 52);
    const it = c.inv.weapons[c.eq.weapon];
    text(CAR.weaponName(it.w, it.tier), 10, 102, 1, '#ffd477');
    text(LT((CAR.ARMORS.find(a => a.id === c.eq.armor) || {}).name || '') + '  /  ' + LT((CAR.HELMS.find(a => a.id === c.eq.helm) || {}).name || ''), 10, 114, 1, '#f4e4c4');
    text(LT('ZIRH') + ' %' + R(player.stats.armor * 100) + '   ' + LT('HASAR') + ' x' + player.stats.dmg.toFixed(2) + '   ' + LT('HIZ') + ' x' + player.stats.speed.toFixed(2), 10, 126, 1, '#97dfd1');
    text([...player.perks].join('  ') || 'Henüz yetenek yok', 10, 137, 1, '#ffcf73');
    const ev = c.ev, L = ev ? CEV.fxLines({ next: ev.next, bounty: ev.bounty }, lang() === 'en') : [];
    if (L.length) { panel(4, 152, 292, 8 + L.length * 11); L.forEach((l, i) => text(l, 10, 157 + i * 11, 1, '#89ebbf')); }
  }
}
function drawSkills() {
  const c = game.career; drawCareerBar(c);
  panel(240, 30, 236, 120); text('YETENEKLER', 358, 36, 2, '#ffcf6d', OUT, 'c');
  text(c.sp + ' PUAN', 470, 38, 1, c.sp ? '#89ebbf' : '#8a7a68', OUT, 'r');
  const rows = CAR.SKILLS.map(sk => ({ label: sk.name, value: () => c.skills[sk.id] + ' / ' + CAR.MAX_SKILL, act: () => {
    if (c.sp > 0 && c.skills[sk.id] < CAR.MAX_SKILL) { c.sp--; c.skills[sk.id]++; CAR.saveCareer(c); refreshPlayer(); SFX.play('perfect'); enemy.set('win'); } else SFX.blip(); }, sk }));
  for (const fist of [false, true]) { const k = fist ? 'fistSchool' : 'school', turn = d => { DU.cycleSchool(c, fist, d); CAR.saveCareer(c); refreshPlayer(); SFX.blip(); }; rows.push({ label: fist ? 'YUMRUK OKULU' : 'DÖVÜŞ OKULU', value: () => DU.schoolName(c[k]), vcolor: '#7ad8ff', change: turn, school: c[k] || 'none' }); }
  rows.push({ label: 'GERİ', act: () => { game.state = 'camp'; } });
  const m = menu('skills', rows, 246, 52, 224, 13, { back: () => { game.state = 'camp'; } });
  const sk = rows[m.sel].sk;
  panel(4, 30, 232, 120);
  if (sk) {
    text(sk.name, 10, 36, 2, '#ffd477'); text(sk.desc, 10, 54, 1, '#c8b8a0');
    sk.perks.forEach(([lv, name, d], i) => { const on = c.skills[sk.id] >= lv; text(lv + '  ' + LT(name), 10, 70 + i * 26, 1, on ? '#89ebbf' : '#9a8e8a'); wrap(LT(d), 54).slice(0, 2).forEach((l, j) => text(l, 18, 80 + i * 26 + j * 9, 1, on ? '#f4e4c4' : '#7a6e6a')); });
    text('ENTER  +1 PUAN', 470, 140, 1, '#97dfd1', OUT, 'r');
  } else if (rows[m.sel].school) {
    const S = DU.SCHOOLS[rows[m.sel].school]; text(S ? S.name : 'OKUL', 10, 36, 2, '#7ad8ff');
    wrap(LT(S ? S.note[0] : 'Bir ustayı yenince onun okulunu öğrenirsin.'), 48).forEach((l, i) => text(l, 10, 58 + i * 11, 1, '#f4e4c4'));
    if (S?.perk) text(S.perk, 10, 96, 1, '#ffcf73'); if (S) text(S.who, 10, 110, 1, '#c8b8a0');
  } else text('Her seviyede 2 yetenek puanı kazanırsın.', 10, 40, 1, '#f4e4c4');
}
const SHOP_TABS = ['SİLAHLAR', 'ZIRH', 'MİĞFER', 'KALKAN'];
function shopRows(c) {
  const tab = game.shopTab, buy = (price, fn) => { if (c.gold < price) { SFX.blip(); popup('ALTIN YETMİYOR', player.x, GROUND - 80, '#ff7a6a'); return; } c.gold -= price; fn(); CAR.saveCareer(c); refreshPlayer(); SFX.play('coin'); enemy.set('win'); };
  const eq = (fn) => { fn(); CAR.saveCareer(c); refreshPlayer(); SFX.play('draw', { vol: .6 }); };
  if (tab === 0) {
    const rows = c.inv.weapons.map((it, i) => ({ label: CAR.weaponName(it.w, it.tier), value: () => i === c.eq.weapon ? 'KUŞANDIN' : 'KUŞAN', vcolor: i === c.eq.weapon ? '#89ebbf' : '#ffd477', act: () => eq(() => { c.eq.weapon = i; }), wear: { weapon: i }, id: it.w + it.tier }));
    const tier = clamp(1 + Math.floor(c.chapter / 3), 1, 4);
    for (const w of CAR.SHOP_WEAPONS) {
      if (!WEAPONS[w] || c.inv.weapons.some(x => x.w === w && x.tier >= tier)) continue;
      const price = R(CAR.TIERS[tier].price * (CAR.twoHanded(w) ? 1.2 : 1));
      rows.push({ label: CAR.weaponName(w, tier), value: () => price + ' A', vcolor: c.gold >= price ? '#ffd34d' : '#a05a4a', act: () => buy(price, () => { c.inv.weapons.push({ w, tier }); c.eq.weapon = c.inv.weapons.length - 1; }), add: { w, tier }, id: w + tier });
    }
    return rows;
  }
  const [list, key, inv] = [[CAR.ARMORS, 'armor', 'armors'], [CAR.HELMS, 'helm', 'helms'], [CAR.SHIELDS, 'shield', 'shields']][tab - 1];
  return list.map(a => { const own = c.inv[inv].includes(a.id), on = c.eq[key] === a.id;
    return { label: a.name, value: () => on ? 'KUŞANDIN' : own ? 'KUŞAN' : a.price + ' A', vcolor: on ? '#89ebbf' : own || c.gold >= a.price ? '#ffd34d' : '#a05a4a',
      act: () => own ? eq(() => { c.eq[key] = a.id; }) : buy(a.price, () => { c.inv[inv].push(a.id); c.eq[key] = a.id; }), wear: { [key]: a.id }, id: key + a.id }; });
}
// prova: seçilen eşyayı kuşanmış hâlin, 2 kat büyük. Yalnız seçim değişince çizilir
function tryOn(c, row) {
  const key = 't' + (row?.id || '') + JSON.stringify([c.eq, c.inv.weapons[c.eq.weapon], c.chapter]); let q = busts.get(key); if (q) return q; if (busts.size > 90) busts.clear();
  const k = row?.add ? { ...c, inv: { ...c.inv, weapons: [...c.inv.weapons, row.add] }, eq: { ...c.eq, weapon: c.inv.weapons.length } } : { ...c, eq: { ...c.eq, ...(row?.wear || {}) } };
  const F = new Fighter('X', 'murmillo', 'gladius', 'scutum'); F.configure(careerSpec(k, 'camp')); F.reset(0, 1); F.spose = { ...F.moves.idle };
  let g; [q, g] = mkCanvas(110, 82); g.setTransform(1, 0, 0, 1, 40, 76 - GROUND); F.draw(g, 1); busts.set(key, q); return q;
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
  panel(4, 90, 228, 176); const row = rows[m.sel], pic = tryOn(c, row);
  for (let y = 0; y < 82; y++) for (let x = (y & 1); x < 110; x += 2) { const d = Math.hypot((x - 46) / 1.15, y - 42); if (d < 34 + (y % 3) * 2) { ctx.fillStyle = d < 18 ? '#5a3320' : d < 27 ? '#40241c' : '#2a1a1a'; ctx.fillRect(8 + x * 2, 96 + y * 2, 2, 2); } }
  ctx.fillStyle = '#5a4030'; ctx.fillRect(14, 249, 208, 2); ctx.fillStyle = '#2c1c18'; ctx.fillRect(14, 251, 208, 6); ctx.fillStyle = '#17101a'; for (let x = 30; x < 222; x += 26) ctx.fillRect(x, 251, 2, 6);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(pic, 0, 0, 110, 82, 8, 97, 220, 164); ctx.restore();
}
// ---------- diz çökenin sözü: karar beklerken altta, harf harf ----------
function drawLastWords(fn) {
  if (fn.phase !== 'kneel' || fn.w !== player || fn.l.headless || fn.t < 58 || ['practice', 'versus', 'watch'].includes(game.mode)) return;
  const w = fn.words ??= lastWords(LV.id, enemy.title, game.mode === 'career' && game.cfight?.sev) || 0; if (!w) return;
  const full = wrap((w.say ? '"' : '') + PICK(w.t) + (w.say ? '"' : ''), 78), n = (fn.t - 58) * 1.1, h = 14 + full.length * 11 + (w.src ? 11 : 0), y = H - h - 3; let k = n;
  panel(56, y, W - 112, h);
  full.forEach((l, i) => { if (k > 0) text(l.slice(0, Math.ceil(k)), W / 2 - textW(l, 1) / 2, y + 7 + i * 11, 1, w.say ? '#ffffff' : '#f4e4c4'); k -= l.length; });
  if (w.src && k > 0) text((w.d ? LT('RİVAYET') + '  /  ' : '') + PICK(w.src), W / 2, y + 7 + full.length * 11, 1, '#a8967c', OUT, 'c');
}
// ---------- kamp olayı: metin, iki seçenek, seçilenin sonucu ----------
function openCampEvent(e) { enterCamp(); game.event = { e, n: LT(CON.fateOf(game.career).last?.n || ''), pick: null }; game.menus.event = { sel: 0, top: 0 }; game.state = 'event'; SFX.play('gongswell', { vol: .25 }); }
function drawEvent() {
  const c = game.career, E = game.event, e = E.e, en = lang() === 'en', say = p => PICK(p).replaceAll('{n}', E.n), X = 62, x = X + 12, o = E.pick;
  drawCareerBar(c); panel(X, 27, 356, 152); // altta kamp, ateş ve Varro görünür kalsın
  text(PICK(e.title), W / 2, 33, 2, '#ffcf6d', OUT, 'c');
  wrap(say(o ? o.res : e.text), 74).forEach((l, i) => text(l, x, 52 + i * 11, 1, '#f4e4c4'));
  const rows = o ? [{ label: 'DEVAM', act: () => { game.event = null; game.state = 'camp'; SFX.blip(); } }]
    : e.opts.map(q => { const ok = CEV.canTake(c, q); return { label: PICK(q.label) + (q.cost ? '   -' + q.cost + (en ? ' GOLD' : ' ALTIN') : ''), dim: !ok, act: () => { if (!CEV.takeOption(c, e, q)) return SFX.blip(); E.pick = q; game.menus.event = { sel: 0, top: 0 }; CAR.saveCareer(c); SFX.play('coin', { vol: .4 }); } }; });
  const M = menu('event', rows, x, 100, 332, 17), f = (o || e.opts[M.sel] || e.opts[0]).fx;
  CEV.fxLines(f, en).forEach((l, i) => text(l, W / 2, 139 + i * 11, 1, '#89ebbf', OUT, 'c'));
  if (e.src) { text((e.legend ? (en ? 'LEGEND' : 'RİVAYET') : (en ? 'SOURCE' : 'KAYNAK')) + ': ' + PICK(e.src), W / 2, 166, 1, '#a8967c', OUT, 'c'); }
}
function drawRecord() {
  const c = game.career; drawCareerBar(c);
  panel(240, 30, 236, 236);
  text('KAYIT', 358, 36, 2, '#ffcf6d', OUT, 'c');
  const lines = [['ZAFER', c.record.w], ['YENİLGİ', c.record.l], ['KOPAN UZUV', c.deeds.severs], ['UÇAN KAFA', c.deeds.heads], ['KIRILAN KALKAN', c.deeds.shields], ['KUSURSUZ VURUŞ', c.deeds.perfects], ['SERİ', c.deeds.streak], ['BAĞIŞLANAN', c.fate?.spared || 0], ['ÖLDÜRÜLEN', c.fate?.killed || 0]];
  lines.forEach(([k, v], i) => { text(k, 250, 55 + i * 11, 1, '#f4e4c4'); text(String(v), 466, 55 + i * 11, 1, '#ffd477', OUT, 'r'); });
  text('YARALAR', 250, 156, 1, '#ff9a7a'); text(c.scars.length ? c.scars.map(x => LT(x)).join('  ') : 'YOK', 250, 168, 1, '#f4e4c4');
  text('LAKAPLAR', 250, 186, 1, '#ffcf73'); wrap(CAR.earnedNicknames(c).map(x => LT(x)).join('  '), 54).forEach((l, i) => text(l, 250, 198 + i * 10, 1, '#f4e4c4'));
  menu('record', [{ label: 'GERİ', act: () => { game.state = 'camp'; } }], 250, 244, 216, 16, { back: () => { game.state = 'camp'; } });
}
// ---------- Ölüm Yolu, günün düellosu, hasımlar (js/gauntlet.js) ----------
// kart figürü: savaşçı, nimetin duruşunda. Mağazadaki prova gibi 1 kat çizilir, 2 kat basılır
function figurine(realm, v, pose) {
  const key = 'g' + realm + v.title + pose; let q = busts.get(key); if (q) return q; if (busts.size > 90) busts.clear();
  const F = new Fighter('X', 'murmillo', 'gladius', 'scutum'); F.configure(incarnate(realm, v)); F.reset(0, 1); const M = F.moves, low = M.combos.find(c => c.input === 'vJ')?.move;
  F.spose = { ...({ idle: M.idle, block: M.block, dodge: POSES.dodge, win: POSES.win, kneel: FP.kneel, lightW: M.light[0].w, lightA: M.light[0].a, heavyW: M.heavy.w, heavyA: M.heavy.a, special: M.special.w, low: low?.a }[pose] || M.idle) };
  const [s, g] = mkCanvas(110, 80); g.setTransform(1, 0, 0, 1, 50, 78 - GROUND); F.draw(g, 1); busts.set(key, s); return s;
}
const RUN = makeRun({ game, player, enemy, ai, POOLS, popup, SFX, GROUND, props, W, OUT, LEVEL_ORDER, incarnate, useLevel, demoEnd, goHome, menu, panel, text, center, wrap, LT, ui, meter, hiDraw, AT, ctx, figurine, level: () => LV.id, levelName: id => LEVELS[id].name });
// yaralar, silah özellikleri, tekme/kum/yerden silah, bağışla ya da infaz et (js/grit.js)
// savaşçı sesleri, kanlı ayak izi, silahsız bitiriciler, bağışlama sahnesi (js/feel.js)
const EN = makeEntry({ game, player, enemy, P, SFX, GROUND, WW, WEAPONS, dust, sparks, props, realm: () => LV.id, rides: () => !!LV.def.ride });
const FE = makeFeel({ game, player, SFX, P, rnd, clamp, GROUND, WW, stamp, dust, sparks, popup, props, fin: FINISHERS, get RUN() { return RUN; }, familyOf: F => BR.familyOf(F),
  shaft: w => !!WEAPONS[w]?.shaft, noBlood: () => !!LV?.def.burnCut, noSever: () => !!LV?.def.noSever || LV?.id === 'alley', free: w => !!WEAPONS[w]?.free || ['fist', 'glove'].includes(w), blood: (x, y, dx, dy, big) => bloodSpray(x, y, dx, dy, big), slash: (x, y, dx, dy) => slashMark(x, y, dx, dy, true) });
const ME = makeMeasure({ game, player, enemy, WEAPONS, GROUND, WW, ctx, popup, center, SFX, dust, clamp, WT, realm: () => LV.id });
const GR = makeGrit({ kickAt, game, player, enemy, props, parts, hazards: () => game.hazards, WEAPONS, POSES, P, GROUND, WW, W, SFX, popup, text, center, panel, ctx, feedback: (...a) => game.feedback(...a), rnd, clamp, dust, sparks, rumble, BD, RUN, TUNE, OUT, realm: () => LV.id, input: () => inp.fighter(0) });
// yenilen savaşçıların salonu ve Ölüm Yolu yoldaşı (js/hall.js)
const HALL = makeHall({ still: bustStill, game, player, enemy, POOLS, popup, SFX, GROUND, W, ctx, SS, hiDraw, portrait: facePortrait, PW, PH, incarnate, LT, wrap, ui, menu, panel, text, center, meter, OUT, RUN, GR, LEVEL_ORDER, levelName: id => LEVELS[id].name, newFighter: () => new Fighter('X', 'murmillo', 'gladius', 'scutum') });
RUN.hall = HALL; RUN.SCREENS.hall = HALL.draw;
// günün üç yemini ve kan mühürleri (js/oath.js)
const OATH = makeOaths({ game, SFX, W, ctx, panel, text, center, menu, OUT, RUN, HALL, day: RUN.dayId, dayNo: RUN.dayNo, place: id => LT(LEVELS[id].name) });
RUN.oath = OATH; RUN.SCREENS.oaths = OATH.draw;
const CAREER_DRAW = { create: drawCreate, camp: drawCamp, skills: drawSkills, shop: drawShop, record: drawRecord, event: drawEvent };

// ---------- kariyer dövüşü ----------
// gerçek rakibin sayfaları: önce hayatı, sonra kaynağıyla birlikte sözü
function heroPages(F) {
  const b = F.bio; if (!b?.real) return [];
  const out = [{ title: F.name, sub: LT(b.born) + '  /  ' + LT(b.died), text: F.why, hero: F }];
  if (b.quote) out.push({ title: F.name, sub: (b.disputed ? LT('RİVAYET') + '  /  ' : '') + LT(b.by) + '  /  ' + LT(b.src), text: b.quote, hero: F, quote: true });
  return out;
}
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
  const k = c.chapter, mul = (nf.boss ? 1.06 : 1) * (nf.sev ? 1.06 : 1);
  enemy.stats = { ...enemy.moves.stats, speed: enemy.moves.stats.speed * Math.min(1.04, 0.86 + k * 0.018) * (nf.sev ? 1.02 : 1), dmg: enemy.moves.stats.dmg * Math.min(1.08, 0.66 + k * 0.042) * mul };
  { const e = CAR.lateEdge(k, game.difficulty.id); enemy.stats.dmg *= e.dmg; enemy.stats.armor = (enemy.stats.armor || 0) + e.armor; enemy.mastery = CAR.rivalMastery(game.difficulty.id === 'hard' ? k - 4 : k, enemy.title, nf.boss, player.shieldType !== 'none'); enemy.perks = new Set([...(enemy.perks || []), ...enemy.mastery]); }
  const bake = (F, stats) => { F.moves = F.baseMoves = { ...F.moves, stats }; }; bake(enemy, enemy.stats); bake(player, CEV.prepStats(c, player.moves.stats)); // reset() her turda moves.stats okur
  game.cfight = { realm, boss: nf.boss, sev: nf.sev, rival: enemy.name };
  game.newMatch();
  const pages = [];
  if (c.step === 0 && nf.ch) pages.push({ title: LEVELS[realm].name, sub: nf.ch.era, text: nf.ch.intro });
  if (nf.sev) pages.push({ title: CAR.RIVAL, sub: realm === 'olympus' ? 'SON DÜELLO' : 'EZELİ RAKİP', text: realm === 'olympus' ? nf.ch.intro : PICK(c.chapter !== 3 && CON.severusLine(c) || CAR.CH_TEXT.rivalLines[c.chapter === 3 ? 0 : 1]) });
  if (nf.sev && realm === 'olympus') { pages.push({ title: CAR.RIVAL, sub: 'SON DÜELLO', text: PICK(CON.finalLine(c)) }); enemy.stats.dmg *= CON.finalEdge(c); enemy.stats.speed *= 1 + (CON.finalEdge(c) - 1) * .5; }
  if (pages.length) startStory(pages, () => { game.state = 'intro'; game.timer = 0; });
}
function finishCareer(won) {
  const c = game.career, f = game.cfight || {};
  const sc = score(player);
  const r = { ...sc, won, boss: f.boss, finished: !won, rivalWeapon: enemy.baseWeapon, severs: game.deeds.severs, heads: game.deeds.heads, shields: game.deeds.shields, perfects: player.precise, finisher: won };
  const mercy = game.fin?.type === 'mercy'; if (won) CON.recordFate(c, enemy.name, mercy, f.sev); const deal = CEV.settleEvent(c, won, mercy);
  const out = CAR.settle(c, r);
  const school = won && !f.sev ? DU.learnSchool(c, f.realm, enemy.title) : null;
  let chapterDone = false;
  if (won) { c.step++; if (c.step >= 3) { c.step = 0; c.chapter++; chapterDone = true; if (f.realm === 'olympus') c.done = true; } }
  CAR.saveCareer(c);
  game.cres = { r, out, mercy, deal, school, chapterDone, realm: f.realm, sev: f.sev };
  game.menus.cres = { sel: 0, top: 0 };
}
function campNext() { const c = game.career, e = CEV.rollEvent(c, campRealm()); CAR.saveCareer(c); if (e) openCampEvent(e); else enterCamp(); }
function afterCareer() {
  const c = game.career, R0 = game.cres, pages = [];
  if (R0.chapterDone && CAR.CH_TEXT.chapters[R0.realm]) pages.push({ title: LEVELS[R0.realm].name, sub: 'BÖLÜM TAMAMLANDI', text: PICK(CON.lastSpared(c) && CON.SPARED_OUTRO[R0.realm] || CAR.CH_TEXT.chapters[R0.realm].outro) });
  { const p = R0.chapterDone && !R0.sev && CON.chapterPage(c, R0.realm); if (p) pages.push({ title: p.title, sub: PICK(p.sub), text: PICK(p.text).replaceAll('{n}', LT(p.n)) }); }
  if (R0.r.won && R0.sev && R0.realm !== 'olympus') pages.push({ title: CAR.RIVAL, sub: 'EZELİ RAKİP', text: PICK(CON.severusAfter(c) || CAR.CH_TEXT.rivalLines[2]) });
  if (c.done && R0.chapterDone) { const e = CON.endPage(c); pages.push({ title: PICK(e.title), sub: PICK(e.sub), text: PICK(e.text) }); }
  if (c.done && R0.chapterDone) pages.push({ title: 'EFSANE', sub: c.name + '  "' + LT(c.nickname) + '"', text: CAR.CH_TEXT.motive[c.motive].end });
  props.length = 0; emitters.length = 0;
  if (pages.length) { placeCamp(campRealm()); startStory(pages, campNext); } else campNext();
}
// ---------- dövüş sonu ekranı: kazanan kanıyla kalır, kendi sözüyle konuşur ----------
let endT = 0, endTick = -9, foePic = null;
const hurt = F => F.hp < 25 ? 3 : F.hp < 55 ? 2 : F.hp < 90 ? 1 : 0;
function afterClock() { if (game.tick - endTick > 2 || game.tick < endTick) { endT = 0; foePic = null; } else endT += game.tick - endTick; endTick = game.tick; return endT; }
function ashen(F) { const c = bustClip(F, 3); if (!c) return null; const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,22,30,.5)'; g.fillRect(0, 0, c.width, c.height); return c; }
function drawAfter() {
  const t = afterClock(), won = game.wins[0] > game.wins[1], w = won ? player : enemy, l = won ? enemy : player, D = game.mode === 'duel' && game.duel, vs = game.mode === 'versus', b = w.bio || {}, en = lang() === 'en', q = !won && !vs && RUN.S.why;
  foePic ||= ashen(l); w.face = won ? 1 : -1;
  const E = { right: !won, won: won || vs, head: vs ? LT(won ? 'OYUNCU 1' : 'OYUNCU 2') : LT(won ? 'ZAFER!' : 'YENİLDİN'), name: w.name, line: D ? (D.d.won && (D.d.won === D.side) === won ? 'TARİH TEKRARLANDI' : 'TARİHİ DEĞİŞTİRDİN') : won ? LV.def.winMsg : w.title, port: bigBust(w, t, hurt(w)), foe: foePic, foeName: l.name, score: game.wins[won ? 0 : 1] + ' - ' + game.wins[won ? 1 : 0],
    quote: q ? null : b.quote, by: b.by, why: q ? [[LT(q.head), '#ffdf90'], [LT(q.fact), '#f4e4c4'], [LT(q.tip), '#89ebbf']] : null, enter: LT(D ? 'ENTER - TARİHTE NE OLDU' : 'ENTER - BÖLÜM SEÇ'), alt: q && !D ? (en ? 'R - REMATCH' : 'R - RÖVANŞ') : '' };
  hiDraw(() => AT.after(ctx, E, t));
}
function drawCareerResult() {
  const R0 = game.cres; if (!R0) return;
  const { r, out } = R0, c = game.career, t = afterClock(), won = r.won, w = won ? player : enemy, q = !won && RUN.S.why, X = won ? 237 : 22, X2 = X + 219; w.face = won ? 1 : -1;
  hiDraw(() => AT.after(ctx, { right: !won, won, head: LT(won ? 'ZAFER!' : 'YENİLDİN'), port: bigBust(w, t, hurt(w)), compact: true }, t));
  wrap(LT(r.grade) + '   /   ' + LT('Zamanlama') + ' %' + r.timing + '   /   ' + LT('Çeşitlilik') + ' ' + r.styles, 46).forEach((l, i) => text(l, X, 50 + i * 11, 1, '#f4e4c4'));
  const lines = [['DENEYİM', '+' + out.xp, '#62c598'], ['ALTIN', '+' + out.gold, '#ffd34d'], ['ÜN', '+' + out.fame, '#ff9a7a']];
  if (out.levels) lines.push(['SEVİYE ATLADIN', 'SV ' + c.level + '  +' + out.levels * 2 + ' PUAN', '#89ebbf']);
  if (out.loot) lines.push(['GANİMET', CAR.weaponName(out.loot.w, out.loot.tier), '#ffcf73']);
  if (out.scar) lines.push(['YARA İZİ', out.scar, '#ff7a6a']);
  if (R0.school) lines.push(['YENİ OKUL', DU.schoolName(R0.school), '#7ad8ff']);
  if (r.won) lines.push([R0.mercy ? 'BAĞIŞLADIN' : 'ÖLDÜRDÜN', enemy.name, R0.mercy ? '#89ebbf' : '#d22a24']);
  if (R0.deal) { const D = R0.deal; lines.push([D.want === 'kill' ? 'SÖZLEŞME' : 'İDDİA', LT(D.ok ? 'TUTULDU' : 'BOZULDU') + (D.ok ? '  ' + CEV.fxLines({ gold: D.gold, sp: D.sp }, lang() === 'en').join('') : ''), D.ok ? '#89ebbf' : '#ff7a6a']); }
  for (const n of out.nick) lines.push(['YENİ LAKAP', n, '#ffcf73']);
  if (game.deeds.severs || game.deeds.heads) lines.push(['KOPARDIĞIN', game.deeds.severs + ' ' + LT('UZUV') + '  ' + game.deeds.heads + ' ' + LT('KAFA'), '#d22a24']);
  lines.slice(0, q ? 7 : 9).forEach(([k, v, col], i) => { if (t < 16 + i * 6) return; const y = 74 + i * 14; text(k, X, y, 1, '#c8b8a0'); text(v, X2, y, 1, col, OUT, 'r'); ctx.fillStyle = '#3a2618'; ctx.fillRect(X, y + 10, 219, 1); });
  if (q) { let y = 78 + Math.min(7, lines.length) * 14; for (const [s, col, m] of [[q.head, '#ffdf90', 1], [q.fact, '#f4e4c4', lines.length > 5 ? 2 : 3], [q.tip, '#89ebbf', 2]]) for (const l of wrap(LT(s), 42).slice(0, m)) { text(l, X, y, 1, col); y += 11; } }
  menu('cres', [{ label: 'DEVAM', act: () => afterCareer() }], X + 50, 238, 120, 18);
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
const WXFX = { rain: FX.rain, fog: FX.fog, leaves: FX.leaves };   // kar ve tipi: js/snow.js
function setWeather(id, announce) {
  const d = LV.def, w = WX[id] || WX.default, plain = id === 'default' || (!w.fx && !w.clear);
  SNOW.set(w.fx === 'snow' || w.fx === 'blizzard' ? w.fx : plain && d.weather?.mod === FX.snow ? 'snow' : null);
  game.wx = id; game.wxDef = w;
  fxWeather.clear();
  if (id === 'default' || (!w.fx && !w.clear)) { if (d.weather && d.weather.mod !== FX.snow) for (const [x, s] of [[160, 11], [400, 23]]) fxWeather.spawn(d.weather.mod, { x, y: 262, seed: s, ...(d.weather.palette ? { palette: d.weather.palette } : {}) }); }
  else if (WXFX[w.fx]) for (const [x, s] of [[160, 11], [400, 23]]) fxWeather.spawn(WXFX[w.fx], { x, y: 262, seed: s, ...(w.palette ? { palette: w.palette } : {}) });
  if (d.weather2 && id !== 'blizzard' && id !== 'sand') for (const [x, s] of [[160, 5], [400, 9]]) fxWeather.spawn(d.weather2.mod, { x, y: 262, seed: s });
  for (const c of LIFE[LV.id]?.fx || []) for (const [x, s] of c.at) fxWeather.spawn(FX[c.mod], { x, y: c.y, seed: s });
  SFX.weather(w.loops || {});
  if (announce && w.name) { game.wxNote = { s: w.name, tip: w.tip || '', t: 150 }; if (w.lightning) game.strike(); }
}
function rollWeather(first) {
  if (game.mode === 'practice') return setWeather('default');
  if (game.mode === 'duel') { if (first) setWeather(game.duel.d.wx || 'default', true); return; }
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
// dünya koordinatında yarım piksel çizim (hayvanlar, objeler): Z(x, y) dünya noktasını yarım piksele çevirir
function hiWorld(fn) {
  const g = ctx; g.save(); g.scale(1 / SS, 1 / SS); HS = SS;
  g.fillRect = (x, y, w, h) => rawRect.call(g, x, y, w * SS, h * SS);
  try { fn(g, (x, y) => ({ x: x * SS, y: y * SS })); } finally { HS = 1; delete g.fillRect; g.restore(); }
}
function drawLife() {
  const G = game.life; if (!G) return;
  for (const c of G.cages) {
    const x0 = c.x - 30, y0 = 186, y1 = 214;
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(x0, y0, 60, y1 - y0);
    ctx.fillStyle = '#4a3628'; ctx.fillRect(x0, y0 + 10, 60, y1 - y0 - 10);
    ctx.fillStyle = '#7a6040'; for (let i = 0; i < 14; i++) ctx.fillRect(x0 + ((i * 37) % 58), y1 - 3 + (i % 2), 2, 1);
    for (const b of c.beasts) lion(ctx, c.x + b.x, y1 - 1, b.v >= 0 ? 1 : -1, b);
    for (let i = 0; i <= 10; i++) { ctx.fillStyle = '#1a1416'; ctx.fillRect(x0 + i * 6, y0, 1, y1 - y0); ctx.fillStyle = '#7a7078'; ctx.fillRect(x0 + i * 6 + 1, y0, 1, y1 - y0); }
    ctx.fillStyle = '#6a6068'; ctx.fillRect(x0 - 1, y0 - 2, 62, 2); ctx.fillRect(x0 - 1, y1 - 1, 62, 2);
    ctx.fillStyle = '#8a7a60'; ctx.fillRect(x0 + 2, y0 - 2, 56, 1);
  }
  const d = G.dog;
  if (d && d.wait <= 0) dog(ctx, d, game.tick);

}

for (const id of LEVEL_ORDER) buildLevel(id);
useLevel('rome');
player.reset(WW / 2 - 60, 1); enemy.reset(WW / 2 + 60, -1);
addEventListener('keydown', e => { if (e.code === 'KeyM') SFX.toggle(); });
// ağır çekimde adımlar seyrekleşir: aradaki kareler iki adım arasında yumuşatılır, görüntü 60 fps kalır
const TWEEN = ['x', 'jy', 'rot', 'jx', 'cr', 'air'];
function keepPose() { for (const F of [player, enemy]) F.was = { st: F.state, dead: F.dead, spose: F.spose && { ...F.spose }, mv: F.mo?.v && { ...F.mo.v }, v: TWEEN.map(k => F[k] || 0) }; }
function tween(k) {
  const undo = [];
  for (const F of [player, enemy]) {
    const A = F.was; if (!A || Math.abs(A.v[0] - F.x) > 30) continue;
    const now = TWEEN.map(q => F[q]), sp = F.spose; undo.push(() => { TWEEN.forEach((q, i) => F[q] = now[i]); F.spose = sp; });
    TWEEN.forEach((q, i) => F[q] = A.v[i] + ((now[i] || 0) - A.v[i]) * k);
    BD.tween(F, k); undo.push(() => BD.tween(F, 1));
    if (sp && A.spose) { F.spose = { ...sp }; for (const q in sp) F.spose[q] = A.spose[q] + (sp[q] - A.spose[q]) * k;
      const m = F.mo, mv = m?.v; if (mv && A.mv && m.ref === sp) { m.v = {}; for (const q in mv) m.v[q] = A.mv[q] + (mv[q] - A.mv[q]) * k; m.ref = F.spose; undo.push(() => { m.v = mv; m.ref = sp; }); } }
  }
  return () => undo.forEach(f => f());
}
let last = performance.now(), acc = 0;
// Sabit 60 adım/sn. 1,5 ms pay: 60 Hz ekranda rAF titremesi yüzünden bir kare 0, sonraki 2 adım atılmasın.
// Yükleme veya takılma sonrası saat geriye düşmez, en çok 3 adım telafi edilir (oyun hızlı sarmaz).
const STEP = 1000 / 60; let drawn = 0;
function frame(now) {
  acc = Math.min(acc + clamp(now - last, 0, 100) * game.timeScale, STEP * 3.2); last = now; let ran = 0;
  while (acc >= STEP - 1.5) { ran++; if (game.timeScale < 1) keepPose(); game.step(); if (!game.paused) { SNOW.step(game.cam); fxWeather.update(1 / 60); fxWorld.update(1 / 60 * (game.state === 'ko' ? game.timeScale : 1)); } for (const k in pressed) delete pressed[k]; acc -= STEP; }
  if (ran || now - drawn > STEP - 1.5) { drawn = now; const t0 = performance.now(), back = game.timeScale < 1 && tween(clamp(acc / STEP, 0, 1)); render(); if (back) back(); LoopStrip.idle([raysLoop, skyLoop], performance.now() - t0); }
  requestAnimationFrame(frame);
}
// ısınma: menü ekranları yükleme bitmeden bir kez çizilir; pencere, harf ve figür önbellekleri dolar, oyuncu ilk açılışta takılma görmez
{ const s0 = game.state, all = { settings: drawSettings, controls: drawControls, duels: drawDuels, title: drawTitle, ...RUN.SCREENS };
  for (const s of ['settings', 'controls', 'duels', 'runhome', 'daily', 'hall', 'oaths', 'title']) { game.state = s; try { all[s](); } catch (e) { console.warn('ısınma', s, e); } }
  shoutWarm();   // büyük yazıların ilk boyanması 30-80 ms sürer, K.O. anına kalmasın
  game.state = s0; AT.S.open = 0;
  // hava dokuları (sis, kum, tipi, yağmur, kutup ışığı) da burada kurulur: yoksa o havayla başlayan ilk dövüş 50-200 ms takılıyordu
  const S = fxWeather.surface(), wx = game.wx;
  for (const [mod, seeds] of [...Object.values(WXFX).map(m => [m, [11, 23]]), [FX.aurora, [5]]]) for (const seed of seeds) {
    fxWeather.clear(); fxWeather.spawn(mod, { x: 160, y: 262, seed }); fxWeather.paint(S, 0, 'back'); fxWeather.paint(S, 0, 'front'); }
  fxWeather.clear(); if (LV) setWeather(wx || 'default'); }
requestAnimationFrame(frame);
// ---------- opengame test sözleşmesi: window.__omGame (getState / runSelfTests / sendAction / tuning) ----------
const PHASE = { hall: 'menu', oaths: 'menu', runhome: 'menu', runbody: 'menu', draft: 'menu', fork: 'menu', daily: 'menu', grudge: 'menu', runend: 'over', story: 'menu', duels: 'menu', title: 'menu', settings: 'menu', controls: 'menu', select: 'menu', class:'menu', complete:'over', tilt:'playing', finish: 'playing', intro: 'playing', fight: 'playing', ko: 'playing', killcam: 'playing', end: 'over' };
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
    r.difficulty = {pass:difficulties.includes(game.difficulty) && linkEnd(player)+(enemy.perks?.has('USTA ZİNCİR')?120:0)+(enemy.techMs||0)>=linkEnd(enemy),detail:game.difficulty.name};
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
      const d=LEVELS[id];return !!BUILT[id]?.live && d.fin.length>=3 && d.fin.every(k=>FINISHERS[k]) && d.teaches && d.unlock && d.hazards && d.aiProfile && !!d.intro;
    }),detail:LEVEL_ORDER.join(', ')};
    r.legends = { pass: LEVEL_ORDER.every(id => POOLS[id] && POOLS[id].list.length >= 5 && POOLS[id].list.every(v => WEAPONS[v.spec.weapon] && PALS[v.spec.pal] && MOVES[v.spec.kind] && (!v.look || LOOKS[v.look])) && STORY.chapters[id]?.rivals.length === 4 && bioFor(id, POOLS[id].list[0])),
      detail: LEVEL_ORDER.map(id => id + ':' + (POOLS[id]?.list.length || 0)).join(' ') };
    r.portraits = { pass: Object.entries(POOLS).every(([id, P]) => [...P.list, ...P.duel].every(v => FACES.includes(faceId({ name: heroFor(id, v.title)?.name || v.title, title: v.title, kind: '' })))), detail: FACES.length + ' yüz' };
    r.heroes = { pass: Object.entries(HEROES).every(([id, s]) => Object.keys(s).every(t => fighterOf(id, t))), detail: Object.values(HEROES).reduce((n, s) => n + Object.keys(s).length, 0) + ' gerçek kişi' };
    r.mastery = { pass: !CAR.rivalMastery(0, 'X', true).length && CAR.rivalMastery(15, 'X', true).length === 4 && new Set(CAR.rivalMastery(15, 'X', true)).size === 4 };
    r.score = { pass: SFX.scored(LEVEL_ORDER), detail: 'diyar ezgileri' };
    r.ground = { pass: floorTest(LEVEL_ORDER, k => SFX.has(k)), detail: 'zemin sesleri' };
    r.lastwords = { pass: wordsTest(LEVEL_ORDER) };
    r.events = { pass: CEV.selfTest(), detail: CEV.EVENTS.length + ' kamp olayı' };
    r.conscience = { pass: Object.keys(CAR.CH_TEXT.chapters).every(id => id === 'olympus' || CON.TEXTS.chapters[id]?.mercy && CON.TEXTS.chapters[id].blood) && CON.TEXTS.all.every(p => p.length === 2 && p[0] && p[1]) && [[9, 0, 'mercy'], [0, 9, 'blood'], [5, 5, 'mixed'], [0, 0, 'mixed']].every(([spared, killed, p]) => CON.pathOf({ fate: { spared, killed, ch: [], sev: [] } }) === p) && CON.pathOf({}) === 'mixed', detail: CON.TEXTS.all.length + ' metin' };
    r.duels = { pass: DU.DUELS.every(d => ['a', 'b'].every(s => fighterOf(d.realm, d[s]))) && Object.values(POOLS).every(P => P.list.every(v => !v.spec.moves.school || DU.SCHOOLS[v.spec.moves.school])), detail: DU.DUELS.length + ' düello, ' + Object.keys(DU.SCHOOLS).length + ' okul' };
    r.story = { pass: ROAD_ORDER[ROAD_ORDER.length - 1] === 'olympus' && !!POOLS.olympus.list.find(v => v.final) && [0,1,2,3].every(k => rivalFor('rome', POOLS.rome.list, k, false)) && new Set([0,1,2].map(k => rivalFor('rome', POOLS.rome.list, k, false))).size === 3, detail: ROAD_ORDER.length + ' diyar, final Zeus' };
    r.ready = { pass: !!LSTAND.atlas && Object.keys(BUILT).length === LEVEL_ORDER.length, detail: `${LV.id}: ${crowd.length} seyirci, ${Object.keys(BUILT).length} bölüm` };
    r.pixelfx = { pass: fxWorld.list.filter(fx => fx.meta.loop).length >= LV.fires.length, detail: `${fxWorld.list.length} efekt, hava: ${fxWeather.list.length + (SNOW.on ? 1 : 0)}, gök: ${fxSky.list.length}` };
    r.fighters = { pass: !!(player.helm && enemy.helm && WEAPONS[player.weapon] && PALS[enemy.kind]), detail: `${player.name} vs ${enemy.name}` };
    r.finiteState = { pass: finite(player) && finite(enemy) && finite(game.pose || {}), detail: 'NaN yok' };
    r.hpRange = { pass: [player, enemy].every(F => F.hp >= 0 && F.hp <= 100 && F.st >= 0 && F.st <= 100), detail: `${player.hp | 0}/${enemy.hp | 0}` };
    r.arenaBounds = { pass: [player, enemy].every(F => F.dead || (F.x >= 16 && F.x <= WW - 16)), detail: `${player.x | 0}, ${enemy.x | 0}` };
    r.camera = { pass: game.cam >= -1 && game.cam <= WW - W + 1, detail: `${game.cam | 0}` };
    r.run = RUN.test(); r.hall = HALL.test(); r.oath = OATH.test(); r.measure = ME.test();
    r.phase = { pass: !!PHASE[game.state], detail: game.state };
    return r;
  }
};
window.__game = { BD, RUN, GR, ME, FE, WEAPONS, props, demoEnd, beginDuel, openDuels, DU, dcx, game, player, enemy, ai, keys, pressed, fxWorld, TUNE, MOVES, FIGHTERS, ROAD_ORDER, FINISHERS, useLevel, LEVELS, road, POOLS, beginRoad, afterRoad, setWeather, startLock, LEVEL_ORDER, CAR, beginCareerFight, finishCareer, openCampEvent, CEV, afterCareer, enterCamp, get LV() { return LV; } };

