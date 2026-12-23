// Hayvanlar ve yerdeki eşyalar: elle dizilmiş piksel haritaları, eklemli piksel bacaklar. Hepsi mantık pikseli ızgarasında çizilir.
import { PB2, bone, onBuf } from './sprite.js';
import { Surf, PROP, rampOf } from './tiles.js';
const R = Math.round, rows = s => s.trim().split('\n').map(l => l.trim());
const css = u => '#' + [u & 255, u >> 8 & 255, u >> 16 & 255].map(v => v.toString(16).padStart(2, '0')).join('');
const tones = new Map(), ramp = c => { let r = tones.get(c); if (!r) tones.set(c, r = rampOf(c, { dark: '#140a18', light: '#ffe8c0' }).map(css)); return r; };

// ---------- savaş atı ----------
const WARHORSE = rows(`
.......................................44..............
......................................m554.............
.....................................mm55444...........
....................................mnm55e444..........
...................................mnmm5544b4443.......
..................................mnmm55544b444443.....
.................................mnmm5554443b4444443...
................................mnmm555443322b4444b4431
...............................mnmm55544332..2b333b3321
..............................mnmm555443322...2222b22..
.............................mnmm5555443322.......b....
............SssssS..........mnmm55554433322............
......555.sSSSSSSss......ssmmm555554443322.............
....55555ggggggggggggggggg5555555544443322.............
..5555544gCCCcccCCCcccCCcg55555555444433222............
.55555444gCCccccCCccccCCcg5555555544443332.............
.555554444gccgccccccgccccg5555554444433322.............
.555544444gcgGgccccgGgccvg5555544444433322.............
.555444443gccgccccccgcccvg5555444444333222.............
3444444433gccccgccccccvvvg4444444443333222.............
3444444333gcccgGgcccccvvvg444444433333222..............
33444433333gcccgcccccvvvg334444433333222...............
.334443333.gvcccccvvvvvg.33344433333322................
..3333333322gvvvvvvvvvg2222333333333222................
..33333322...ggggggggg...22223333332222................
...333322..................222333333222................`);
// biçim: { map, ax, ay } ; dönme noktası arka ayaklar. rot radyan (şaha kalkma, devrilme)
export function warHorse(g, X, Y, f, o) {
  const c = ramp(o.color), k = ramp(o.cloth), dark = ramp('#2c2028'), P = o.phase, rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot), bob = o.bob || 0;
  PB2.reset(X, Y); const T = (x, y) => { const a = x + 15, b = y; return { x: R(X) + f * (a * cs + b * sn - 15), y: Y + b * cs - a * sn }; };
  const leg = (front, far) => {
    const ph = P + (far ? 2.2 : 0) + (front ? 1.7 : 0), s = Math.sin(ph) * (o.run ? 1 : .25), l = Math.max(0, Math.cos(ph)) * (o.run ? 1 : .15) + (front ? o.rear || 0 : 0), hx = front ? 14 : -15;
    const hip = T(hx, -27 + bob), knee = T(hx + s * 8 + (front ? 2 + l * 5 : -2 - l), -14 + bob * .5 - l * 4), hock = T(hx + s * 13 + (front ? l * 1 : -3 - l * 6), -5 - l * 8), hoof = T(hx + s * 14 + (front ? 2 - l * 2 : -1 - l * 8), -1 - l * 9);
    const t = far ? [c[2], c[1], c[0]] : [c[4], c[3], c[2]]; bone(PB2, hip, knee, front ? [7, 5, 4] : [9, 6, 4], t); bone(PB2, knee, hock, [4, 3, 3], t); bone(PB2, hock, hoof, [3, 3, 3], far ? [dark[4], dark[3], dark[2]] : ['#e8dcc8', '#c8b8a0', '#948470']);
    const q = T(hx + s * 14 + (front ? 4 - l * 2 : 1 - l * 8), -l * 9); PB2.fillStyle = dark[1]; PB2.fillRect(R(Math.min(hoof.x, q.x)) - 1, R(q.y) - 1, 5, 2); PB2.flat();
  };
  leg(true, true); leg(false, true);
  const w = Math.sin(P * .9) * 3, t0 = T(-26, -36 + bob), t1 = T(-34, -33 + w * .5 + bob), t2 = T(-40, -22 + w + bob); bone(PB2, t0, t1, [3, 5], [dark[4], dark[3], dark[1]]); bone(PB2, t1, t2, [5, 4, 1], [dark[4], dark[3], dark[1]]); PB2.flat();
  leg(false, false); leg(true, false);
  const pal = { m: dark[2], n: dark[4], e: '#0c0810', b: '#e8b850', c: k[3], C: k[4], v: k[2], g: '#e8b850', G: '#ffe8a0', s: '#6a3a22', S: '#9a5c34' };
  for (let y = rot ? -84 : -52; y <= (rot ? 8 : 0); y++) for (let x = rot ? -60 : -30; x <= (rot ? 60 : 30); x++) { const a = x + 15, q = R(a * cs - y * sn) - 15 + 28, r = R(y * cs + a * sn - bob) + 50; const ch = WARHORSE[r]?.[q]; if (!ch || ch === '.') continue; PB2.fillStyle = pal[ch] || c[+ch]; PB2.fillRect(R(X) + f * x, Y + y, 1, 1); }
  PB2.flat(); const O = PB2.out(tmp), B = O.B; if (B[2] > B[0]) g.drawImage(O.c, B[0], B[1], B[2] - B[0], B[3] - B[1], O.x + B[0], O.y + B[1], B[2] - B[0], B[3] - B[1]);
}
const tmp = {};

// ---------- dört ayaklılar ----------
const LION = rows(`
................mmMMm.....
..............mmMnnMMm.44.
.............mMMnMMMMm4554
.............mMnMMMMMm45e44
............mMMnMMMMMm45544k
............mMMMMMnMMm3444kk
..44444444..mMnMMMMMMm34444.
.4555555554mMMMnMMMMMmm4443.
4555555555544mMMMMnMMMm.mm..
44555555554444mMMMMMMmm.....
344444444444443mMMMMm.......
.34444433444443.mmmm........
.3333333333333322...........
..22222..2222222............`);
const LION2 = [...LION.slice(0, 5), '............mMMMMMnMMm34rrkk', '..44444444..mMnMMMMMMm3rrww.', '.4555555554mMMMnMMMMMmm3rr..', '4555555555544mMMMMnMMMm344w.', ...LION.slice(9)];
const DOG = rows(`
............3.....
...........343....
..........34444...
..........344e444.
..........3344444k
.4444.....333443..
45555544444433....
4455555555443.....
34444444444332....
.33322223333322...`);
const DOG2 = [...DOG.slice(0, 4), '..........33444r.k', '.4444.....33344r..', '45555544444433.44.', ...DOG.slice(7)];
// yürüyüş 48 adıma bölünür, her adım bir kez çizilip saklanır
const STEPS = 48, FULL = Math.PI * 4, poses = new Map();
function beast(g, M, x, y, f, o) {
  const n = Math.floor(((o.ph % FULL) + FULL) % FULL / FULL * STEPS), key = (M === LION ? 0 : M === LION2 ? 1 : M === DOG ? 2 : 3) + '|' + f + '|' + (o.walk ? 1 : 0) + '|' + n;
  let c = poses.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = 72; c.height = 48; paintBeast(c.getContext('2d'), M, 36, 42, f, { ...o, ph: n / STEPS * FULL }); poses.set(key, c); }
  g.drawImage(c, R(x) - 36, R(y) - 42);
}
function paintBeast(g, M, x, y, f, o) {
  const c = ramp(o.color), pal = { m: o.mane?.[0], M: o.mane?.[1], n: o.mane?.[2], e: '#140a08', k: '#2a1410', r: '#8a1418', w: '#fff4e0' }, X = R(x), H = o.h;
  onBuf(g, { x: X, y: y - H }, q => {
    const leg = (lx, far, off) => { const s = o.walk ? Math.sin(o.ph + off) : 0, l = o.walk ? Math.max(0, Math.cos(o.ph + off)) : 0, t = far ? [c[2], c[2], c[1]] : [c[4], c[3], c[2]]; const k = { x: X + f * (lx + s * o.st * .5), y: y - H * .45 - l }, e = { x: X + f * (lx + s * o.st), y: y - 1 - R(l * 1.6) }; bone(q, { x: X + f * lx, y: y - H + 1 }, k, [o.w + 1, o.w], t); bone(q, k, e, [o.w, o.w - 1], t); q.fillStyle = t[0]; q.fillRect(e.x + (f > 0 ? 0 : -o.w + 1), e.y, o.w, 1); };
    leg(o.b, true, 3.1); leg(o.a, true, 0); q.flat();
    const tb = { x: X - f * o.tx, y: y - H - o.ty }, s = Math.sin(o.ph * .5), tm = { x: tb.x - f * o.tl, y: tb.y + 1 + s }, tt = { x: tm.x - f * o.tl * .7, y: tm.y - 3 + s * 2 }; bone(q, tb, tm, [2, 1], [c[4], c[3], c[2]]); bone(q, tm, tt, [1, 1], [c[3], c[3], c[2]]); if (o.mane) { q.fillStyle = o.mane[0]; q.fillRect(R(tt.x) - 1, R(tt.y) - 1, 3, 3); } q.flat();
    leg(o.b, false, 0); leg(o.a, false, 3.1);
    M.forEach((L, j) => { for (let i = 0; i < L.length; i++) { const ch = L[i]; if (ch === '.') continue; q.fillStyle = pal[ch] || c[+ch]; q.fillRect(X + f * (i - o.cx), y - H - M.length + 2 + j, 1, 1); } });
  });
}
export const lion = (g, x, y, f, b) => { const roar = b.roar > 0; beast(g, roar ? LION2 : LION, x, y, f, { color: '#c08a48', mane: roar ? ['#4a200c', '#8a4418', '#c87830'] : ['#542810', '#8c4c20', '#c07c3c'], h: 8, w: 3, a: -9, b: 5, st: 3, tx: 12, ty: 5, tl: 4, cx: 13, ph: b.ph * 2, walk: b.rest <= 0 && !roar }); };
export const dog = (g, d, t) => beast(g, d.bark > 0 ? DOG2 : DOG, d.x, 216, d.v >= 0 ? 1 : -1, { color: '#7a5638', h: 5, w: 2, a: -7, b: 3, st: 2, tx: 8, ty: 3, tl: 3, cx: 9, ph: t * .4, walk: !(d.bark > 0) });

// ---------- eşya: bir kez çizilip saklanan küçük resimler ----------
const things = new Map();
const BROKEN = ['.....5.........', '...5444....55..', '..544433..5443.', '.54443322.4432.', '5444433221.221.', '.2222222211111.'];
const TURNED = r => r[0].split('').map((_, i) => r.map(l => l[l.length - 1 - i] || '.').join(''));
const MAKE = {
  barrel: s => s.stamp(PROP.barrel, 0, 0, rampOf('#8a5230'), rampOf('#4a4a56')), crate: s => s.stamp(PROP.crate, 0, 0, rampOf('#a87840')),
  toro: s => s.stamp(PROP.toro, 0, 0, rampOf('#6c6a76'), null, null, { L: '#fff2b0', l: '#ffc04a' }), rubble: s => s.stamp(BROKEN, 0, 0, rampOf('#6c6a76')), fallen: s => s.stamp(TURNED(PROP.brazier), 0, 0, rampOf('#4a4450')),
  arrow: s => s.stamp(['ff............5..', '.ffwwwwwwwwwwwm5m', 'ff............5..'], 0, 0, null, null, null, { f: '#e8dcc8', w: '#9a6a38', m: '#a8b0bc', 5: '#e8f0f8' }),
};
const SIZE = { barrel: PROP.barrel, crate: PROP.crate, toro: PROP.toro, rubble: BROKEN, fallen: TURNED(PROP.brazier), arrow: ['.................', '', ''] };
// x orta, y taban
export function thing(g, id, x, y, f = 1) {
  let t = things.get(id); if (!t) { const m = SIZE[id], w = Math.max(...m.map(l => l.length)), h = m.length, s = new Surf(w, h); MAKE[id](s); const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w + 2; c.height = h + 2; const a = document.createElement('canvas'); a.width = w; a.height = h; s.to(a.getContext('2d'), 1); for (const [i, j] of [[0, 1], [2, 1], [1, 0], [1, 2]]) q.drawImage(a, i, j); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#140a10'; q.fillRect(0, 0, w + 2, h + 2); q.globalCompositeOperation = 'source-over'; q.drawImage(a, 1, 1); things.set(id, t = c); }
  if (f > 0) g.drawImage(t, R(x - t.width / 2), R(y) - t.height + 1); else { g.save(); g.translate(R(x), 0); g.scale(-1, 1); g.drawImage(t, -(t.width >> 1), R(y) - t.height + 1); g.restore(); }
}
