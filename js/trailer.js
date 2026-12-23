// Fragman modu (index.html?trailer): her isabette diyar değişir, dövüş aynı konumdan sürer; sonda kazanan meydan okur.
// Oyun koduna tek kanca: game.cine iken arayüz çizilmez. Kayıt: tools/trailer/record.py (sanal saat, 60 fps, olay günlüğü ses için).
const G = window.__game;
const { game, player, enemy, keys, pressed, useLevel, POOLS, TUNE } = G;
const cv = document.getElementById('c'), cx = cv.getContext('2d');

// diyar sırası: [id, başlık, alt yazı]
const ROUTE = [
  ['rome', 'ROME', 'THE COLOSSEUM · 80 AD'],
  ['north', 'THE NORTH', 'VIKING FJORDS · 793 AD'],
  ['japan', 'JAPAN', 'SENGOKU · 1560'],
  ['hellas', 'HELLAS', 'THERMOPYLAE · 480 BC'],
  ['egypt', 'EGYPT', 'THE NILE · 1274 BC'],
  ['ottoman', 'OTTOMAN EMPIRE', 'CONSTANTINOPLE · 1453'],
  ['teuton', 'TEUTONIC ORDER', 'GRUNWALD · 1410'],
  ['steppe', 'THE STEPPE', 'THE GREAT KHAN · 1206'],
  ['pirate', 'THE HIGH SEAS', 'GOLDEN AGE OF PIRACY · 1715'],
  ['ninja', 'SHADOWS', 'IGA PROVINCE · 1581'],
  ['boxing', 'LAS VEGAS', 'TITLE FIGHT · 1985'],
  ['alley', 'THE STREETS', 'BACK ALLEY · 1994'],
  ['cyber', 'NEON CITY', 'SECTOR 9 · 2077'],
  ['plasma', 'PLASMA DOJO', 'ARES STATION · 3077'],
  ['olympus', 'OLYMPUS', 'THE LAST ARENA'],
];
const OPEN = 200;                       // açılış: kolezyum, yazılar, sonra dövüş
const GAP = 104;
const END_X = 360;                     // kapanış pozunun yeri (meşalelerden uzak)                        // iki diyar değişimi arasında en az kare
const T = window.__trailer = { ready: false, done: false, log: [], f: 0, i: 0, lastSwitch: 0, fx: null, end: null, route: ROUTE };
const log = (type, o = {}) => T.log.push({ f: T.f, type, ...o });
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const P = (lean, su, sf, wu, wf, sw, bt, bs, ft, fs, hy = 0) => ({ lean, su, sf, wu, wf, sw, bt, bs, ft, fs, hy });

function pickSpec(id, side) {
  const P = POOLS[id]; if (!P) return null;
  const L = P.list.filter(v => !v.final && (!v.side || v.side === side));
  const v = L[(side === 'p' ? 0 : 1 + T.i) % L.length] || L[0];
  return { ...v.spec, name: v.title };
}
function enterRealm(id) {
  const keep = [player, enemy].map(F => ({ x: F.x, face: F.face, hp: F.hp }));
  useLevel(id);
  const final = id === ROUTE[ROUTE.length - 1][0];
  if (!('_ns' in G.LV.def)) G.LV.def._ns = G.LV.def.noSever;
  G.LV.def.noSever = final ? G.LV.def._ns : true;
  game.events = []; game.hazards = [];
  const a = pickSpec(id, 'p'), b = pickSpec(id, 'e');
  if (a) player.configure(a); if (b) enemy.configure(b);
  [player, enemy].forEach((F, k) => Object.assign(F, keep[k]));
  for (const F of [player, enemy]) { F.weapon = F.baseWeapon; F.shieldType = F.baseShield; F.noWeapon = false; F.noShield = false; F.ammo = 0; }
}

// sol dövüşçü için saldırgan bir dövüş zekâsı
let cool = 20, plan = null;
function drive() {
  for (const k of ['KeyA', 'KeyD', 'KeyL']) keys[k] = false;
  if (game.state !== 'fight' || player.dead || T.end) return;
  const d = enemy.x - player.x, dist = Math.abs(d), reach = (player.reach || 36);
  const tow = d > 0 ? 'KeyD' : 'KeyA';
  if (enemy.state === 'windup' && dist < reach + 14 && Math.random() < .05) plan = { k: 'KeyL', n: 12 };
  if (plan) { keys[plan.k] = true; if (--plan.n <= 0) plan = null; return; }
  if (dist > reach - 4) { keys[tow] = true; return; }
  if (--cool <= 0 && player.canAct?.()) {
    const r = Math.random();
    pressed[r < .45 ? 'KeyJ' : r < .85 ? 'KeyK' : 'KeyI'] = true;
    cool = 8 + (Math.random() * 16 | 0);
  }
}

function start() {
  game.cine = true; game.mode = 'quick';
  TUNE.blood = .35;
  useLevel('rome');
  game.newMatch();
  enterRealm('rome');
  player.x = 300; enemy.x = 420;
  game.cam = 120; game.wins = [1, 0];
  T.ready = true; log('realm', { id: 'rome', title: ROUTE[0][1] });
}

// kamera: her yeni diyar geniş açıyla açılır, sonra dövüşçülere yaklaşır
let zoomBase = 1;
function camera() {
  const since = T.f - T.lastSwitch;
  let z;
  if (T.f < OPEN) z = 1 + .12 * ease((T.f - 40) / 160);
  else if (T.end) z = T.end.zoom;
  else z = 1.06 + .34 * ease((since - 8) / 90);
  zoomBase = z;
  if (game.state === 'fight' || game.state === 'intro') game.zoomPunch = Math.max(game.zoomPunch * .9, z - 1);
}

let hp0 = [100, 100];
function tick() {
  T.f++;
  if (T.f < OPEN) { game.state = 'intro'; game.timer = 100; }
  if (T.f === OPEN) { game.state = 'fight'; game.timer = 0; log('fight'); }
  drive();
  const final = T.i >= ROUTE.length - 1;
  for (const F of [player, enemy]) { F.st = Math.max(F.st, 60); F.tired = false; }
  if (!final) { TUNE.dmgScale = .3; for (const F of [player, enemy]) { F.lastBreath = true; if (F.hp < 60) F.hp = 62 + Math.random() * 25; } }
  else if (!T.fin0) { T.fin0 = 1; TUNE.dmgScale = 1; player.lastBreath = enemy.lastBreath = false; }
  else if (!T.end) { player.hp = Math.max(player.hp, 40); }
  const hp = [player.hp, enemy.hp];
  if (game.state === 'fight' && !T.end) {
    for (let k = 0; k < 2; k++) if (hp0[k] - hp[k] >= 1.2) {
      const who = k ? player : enemy;
      log('hit', { by: k ? 'p' : 'e', weapon: who.weapon, dmg: +(hp0[k] - hp[k]).toFixed(1), realm: ROUTE[T.i][0], heavy: who.atk?.k === 'heavy' });
      if (!final && T.f - T.lastSwitch > GAP && T.pending == null) T.pending = 4;
    }
    // uzun süre isabet yoksa rakibin savunmasını kır
    if (T.f - T.lastSwitch > GAP + 16) enemy.guardBroken = Math.max(enemy.guardBroken, 20);
  }
  hp0 = hp;
  if (T.pending != null && --T.pending <= 0) {
    T.pending = null; T.i++; T.lastSwitch = T.f;
    G.dcx?.clearRect(0, 0, 720, 270);
    enterRealm(ROUTE[T.i][0]); hp0 = [player.hp, enemy.hp];
    if (T.i === ROUTE.length - 1) { enemy.hp = 24; hp0[1] = 24; }
    T.fx = { t: 0 }; log('realm', { id: ROUTE[T.i][0], title: ROUTE[T.i][1] });
  }
  if (['killcam', 'finish', 'ko', 'end'].includes(game.state) && !T.ko) { T.ko = T.f; log('ko'); }
  if (!T.end && game.timeScale < .5) game.timeScale = .5;   // ağır çekim akıcı kalsın
  ending();
  if (T.f > 60 * 120) T.done = true;
}

// son: kazanan rakibine sırtını döner, kılıcı omzunda "gel" der, sonra kükrer; ardından başlık
const EMOTE = [
  [0, P(-12, 30, 60, 40, 170, 228, -26, -8, 26, 8, 0), .14],                // kılıç omuzda, göğüs dışarı, geniş duruş
  [30, P(-12, 92, 160, 40, 170, 228, -26, -8, 26, 8, 0), .32],              // boş el: "gel"
  [42, P(-12, 92, 96, 40, 170, 228, -26, -8, 26, 8, 0), .32],
  [54, P(-12, 92, 160, 40, 170, 228, -26, -8, 26, 8, 0), .32],
  [66, P(-12, 92, 96, 40, 170, 228, -26, -8, 26, 8, 0), .32],
  [78, P(-14, 30, 60, 40, 170, 228, -26, -8, 26, 8, 1), .2],
  [100, P(-16, 160, 172, 168, 176, 180, -28, -9, 28, 9, 2), .26],           // iki kol yukarı, kükre
];
function ending() {
  if (!T.ko) return;
  const st = game.state;
  if (!T.end && (st === 'end' || T.f - T.ko > 190)) {
    // sert kesme: kazanan arenanın ortasında, ceset arkasında
    const w = enemy.hp <= 0 || enemy.dead ? player : player.hp <= 0 || player.dead ? enemy : player, l = w === player ? enemy : player;
    game.state = 'end'; game.timer = 0; game.fin = null; game.timeScale = 1; game.slowT = 0;
    w.face = w === player ? -1 : 1;                   // cesede sırtını döner
    w.x = END_X; l.x = END_X - 30 * w.face; l.dead = true; l.set('dead'); l.vx = 0; w.vx = 0; for (let i = 0; i < 90; i++) { l.update({}, w); l.x = END_X - 30 * w.face; }
    game.cam = Math.max(0, Math.min(240, END_X - 240));
    T.end = { t: 0, w, zoom: 1.9, k: 0 }; T.fx2 = 0; log('emote');
  }
  const E = T.end; if (!E) return;
  E.t++;
  const w = E.w;
  for (let i = EMOTE.length - 1; i >= 0; i--) if (E.t >= EMOTE[i][0]) { w.state = 'fin'; w.finPose = EMOTE[i][1]; w.finK = EMOTE[i][2]; if (E.k !== i) { E.k = i; if (i === 1 || i === 3) log('beckon'); if (i === EMOTE.length - 1) { log('roar'); game.flash = .25; game.zoomPunch = .1; } } break; }
  w.t = 0;
  E.zoom = 1.9 + .3 * ease(E.t / 190);
  game.zoom = E.zoom; game.cam = Math.max(0, Math.min(240, game.cam + ((w.x - 240) - game.cam) * .1));
  if (E.t === 200) log('title');
  if (E.t > 200 + 330) T.done = true;
}

// ---------- yazılar ----------
function txt(s, x, y, size, fill, opts = {}) {
  cx.font = `${opts.weight || 900} ${size}px ${opts.font || 'Georgia, "Times New Roman", serif'}`;
  cx.textAlign = opts.align || 'center'; cx.textBaseline = 'middle';
  if ('ls' in opts) cx.letterSpacing = opts.ls + 'px'; else cx.letterSpacing = '0px';
  cx.lineJoin = 'round';
  if (opts.stroke !== false) { cx.strokeStyle = opts.stroke || '#120805'; cx.lineWidth = opts.lw || size / 6; cx.strokeText(s, x, y); }
  cx.fillStyle = fill; cx.fillText(s, x, y);
}
function bars(h) { cx.fillStyle = '#000'; cx.fillRect(0, 0, 960, h); cx.fillRect(0, 540 - h, 960, h); }
function overlay() {
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0);
  const f = T.f;
  // açılış
  if (f < OPEN + 40) {
    const blk = 1 - ease((f - 20) / 50);
    if (blk > 0) { cx.fillStyle = `rgba(0,0,0,${blk})`; cx.fillRect(0, 0, 960, 540); }
    const line = (s, a, b, y, size, col) => { if (f < a || f > b) return; cx.globalAlpha = Math.min(1, (f - a) / 12, (b - f) / 12); txt(s, 480, y, size, col, { ls: 6 }); cx.globalAlpha = 1; };
    line('EVERY WAR EVER FOUGHT', 8, 95, 250, 34, '#f0dcb0');
    line('ONE DUEL', 95, 185, 250, 64, '#ffd27a');
    if (f >= OPEN - 10 && f < OPEN + 40) { const t = f - (OPEN - 10), a = Math.min(1, (50 - t) / 14); cx.globalAlpha = a; const s = 1 + .5 * (1 - ease(t / 8)); cx.save(); cx.translate(480, 230); cx.scale(s, s); txt('FIGHT!', 0, 0, 96, '#ffcf4d', { lw: 14, ls: 8 }); cx.restore(); cx.globalAlpha = 1; }
  }
  // diyar geçişi: beyaz patlama, şok halkası, başlık damgası
  if (T.fx) {
    const t = T.fx.t++, a = Math.max(0, 1 - t / 12);
    if (a > 0) { cx.fillStyle = `rgba(255,250,235,${a})`; cx.fillRect(0, 0, 960, 540); }
    if (t < 22) { const r = 40 + t * 46; cx.strokeStyle = `rgba(255,230,170,${1 - t / 22})`; cx.lineWidth = 18 * (1 - t / 22) + 2; cx.beginPath(); cx.arc(480, 380, r, 0, Math.PI * 2); cx.stroke(); }
    const [, name, sub] = ROUTE[T.i];
    if (t < 96) {
      const al = Math.min(1, t / 5, (96 - t) / 16), s = 1 + .35 * (1 - ease(t / 10));
      cx.globalAlpha = al; cx.save(); cx.translate(480, 92); cx.scale(s, s);
      txt(name, 0, 0, 58, '#fff0c8', { lw: 10, ls: 5 });
      txt(sub, 0, 44, 20, '#e9b765', { lw: 5, ls: 4 });
      cx.restore(); cx.globalAlpha = 1;
    }
  }
  // kapanış
  if (T.end && T.end.t > 200) {
    const t = T.end.t - 200;
    cx.fillStyle = `rgba(0,0,0,${.88 * ease(t / 40)})`; cx.fillRect(0, 0, 960, 540);
    if (t > 20) {
      const a = ease((t - 20) / 30), s = 1 + .25 * (1 - ease((t - 20) / 30));
      cx.globalAlpha = a; cx.save(); cx.translate(480, 236); cx.scale(s, s);
      txt('LAST GRAIN', 0, 0, 104, '#ffd27a', { lw: 16, ls: 10 }); cx.restore();
      if (t > 70) { cx.globalAlpha = ease((t - 70) / 30); txt('EVERY BLOW. A NEW AGE.', 480, 318, 26, '#f0dcb0', { ls: 8, lw: 5 }); }
      if (t > 130) { cx.globalAlpha = ease((t - 130) / 30); txt('16 REALMS  ·  ONE BLADE  ·  NO MERCY', 480, 372, 18, '#c9a46a', { ls: 6, lw: 4 }); }
      cx.globalAlpha = 1;
    }
    if (t > 290) { cx.fillStyle = `rgba(0,0,0,${ease((t - 290) / 40)})`; cx.fillRect(0, 0, 960, 540); }
  } else if (T.end) {
    const t = T.end.t;
    if (t < 10) { cx.fillStyle = `rgba(255,250,235,${1 - t / 10})`; cx.fillRect(0, 0, 960, 540); }
    if (t > 40 && t < 196) { cx.globalAlpha = Math.min(1, (t - 40) / 8, (196 - t) / 10); txt('NEXT.', 480, 110, 64, '#ffe9b8', { lw: 10, ls: 10 }); cx.globalAlpha = 1; }
  }
  bars(T.end ? 46 : 34);
  cx.restore();
}
function loop() { if (T.ready) { tick(); camera(); overlay(); } requestAnimationFrame(loop); }
start();
requestAnimationFrame(loop);
