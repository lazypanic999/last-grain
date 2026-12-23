// ============================================================
//  Sahne: ana menü (arkada oyunun kendisi oynar), pencereler, dövüş öncesi portre ve hikâye sayfaları.
//  Koordinatlar 960x540 tuval pikselidir; bütün çizim 2x2 oyun pikseli ızgarasına oturur. Oyun mantığına dokunmaz.
// ============================================================
import { type, typeW, wrapType, capH } from './lettering.js';
import { MAT, rampOf, bay, hash, noise } from './tiles.js';
const VW = 960, VH = 540, W = 480, H = 270;
const GOLD = ['#fff0b8', '#ffd878', '#e8b048', '#b87828', '#e0a848'], GOLDTXT = '#e8b85a', DARK = '#0a0610';
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = t => { t = cl(t); return t * t * (3 - 2 * t); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const css = u => '#' + [u & 255, u >> 8 & 255, u >> 16 & 255].map(v => v.toString(16).padStart(2, '0')).join('');
const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * 2, y * 2, w * 2, h * 2); };
const stamp = (g, m, x, y, pal) => m.forEach((L, j) => { for (let i = 0; i < L.length; i++) { const c = pal[L[i]]; if (c) box(g, x + i, y + j, 1, 1, c); } });
// karanlık perde: saydam geçiş yerine dama yoğunluğu. f(x, y) → 0..1
const veils = new Map();
function veil(g, key, f) {
  let c = veils.get(key);
  if (!c) { let q; [c, q] = mk(W, H); const im = q.createImageData(W, H), u = new Uint32Array(im.data.buffer); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = f(x, y); u[y * W + x] = k > .97 || bay(x, y) < k ? 0xff100608 : bay(x + 1, y + 2) < k * 3.2 ? 0x55100608 : 0; } q.putImageData(im, 0, 0); veils.set(key, c); }
  g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, VW, VH);
}

// ---------- logo: piksel piksel dövülmüş altın harfler ----------
const LR = ['#fffbe0', '#fff0a8', '#ffdc70', '#f8bc48', '#e89a30', '#c87424', '#a0521c', '#c87424', '#f0b850'];
let logoC = null;
function logo(s) {
  if (logoC?.s === s) return logoC; const w0 = typeW(s, 'title', 5), [a, ag] = mk(Math.ceil(w0) + 8, 70); type(ag, s, 4, 6, 'title', '#ffffff', { track: 5 });
  const w = a.width, d = ag.getImageData(0, 0, w, 70).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < 70 && d[(y * w + x) * 4 + 3] > 110; let y0 = 70, y1 = 0; for (let y = 0; y < 70; y++) for (let x = 0; x < w; x++) if (on(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const [c, g] = mk(w + 12, y1 - y0 + 14), X = x => x + 5, Y = y => y - y0 + 4, put = (x, y, q) => { g.fillStyle = q; g.fillRect(X(x), Y(y), 1, 1); };
  for (let y = y0; y <= y1; y++) for (let x = 0; x < w; x++) if (on(x, y)) for (let j = -1; j <= 6; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, '#140810');
  for (let y = y0; y <= y1; y++) for (let x = 0; x < w; x++) if (on(x, y)) for (let j = 1; j <= 4; j++) put(x, y + j, j > 2 ? '#4a1418' : '#7a2820');
  for (let y = y0; y <= y1; y++) for (let x = 0; x < w; x++) if (on(x, y)) { const t = (y - y0) / (y1 - y0) * 8, i = Math.floor(t), q = bay(x, y) < (t - i - .7) / .3 ? 1 : 0; let k = Math.min(8, i + q); put(x, y, !on(x, y - 1) || !on(x - 1, y) ? '#fffbe0' : !on(x, y + 1) || !on(x + 1, y) ? '#8a4018' : hash(x, y, 3) < .05 ? LR[Math.min(8, k + 1)] : LR[k]); }
  return logoC = { s, c, w: c.width, h: c.height };
}
const HILT = ['............33......', '...22......3553.....', '..2442.....2442.....', '.245542222224422....', '2455435a4a5a4442....', '2445334a4a5a4442....', '.24432222222442.....', '..2332.....2332.....', '...22......2332.....', '............22......'];
const HP = { 2: '#4a2018', 3: '#b87828', 4: '#e8b048', 5: '#fff0b8', a: '#8a2a26' };
function sword(g, cx, y, len, t) { // yatay kılıç: başlığın altındaki çizgi
  const x = Math.round(cx - len / 2); for (let i = 0; i < len - 17; i++) { const e = len - 17 - i, h = e < 9 ? Math.ceil(e / 3) : 3, X = x + 16 + i, sh = (i - t * 1.6) % 300; const hot = sh > -300 && sh < -286; box(g, X, y + 4 - h, 1, h * 2 + 1, '#1a1420'); if (e > 1) { box(g, X, y + 5 - h, 1, h, hot ? '#ffffff' : hash(i >> 1, 1) < .12 ? '#c8d4e0' : '#e8f0f4'); box(g, X, y + 5, 1, h - 1, hot ? '#e8f0f4' : hash(i >> 1, 2) < .15 ? '#7a8498' : '#94a0b4'); if (e > 12) box(g, X, y + 5 - 1, 1, 1, '#b4c0d0'); } }
  stamp(g, HILT, x, y, HP);
}
const CUR = ['55........2.', '4555......42', '.34555....54', '..23445555544', '...2233333342', '........2432', '.......24.42', '.........2..'], CP = { 2: '#6a3818', 3: '#94a0b4', 4: '#d8a040', 5: '#ffffff' };
const embers = Array.from({ length: 46 }, (_, i) => ({ x: hash(i, 1) * W, y: hash(i, 2) * H, s: .25 + hash(i, 3) * .6, p: hash(i, 4) * 6 }));

export function makeStage({ LT, up }) {
  const S = { open: 0, seen: false };
  const U = s => up(LT(String(s ?? '')));
  const rowH = n => Math.min(38, Math.floor(272 / n)), Y0 = 196;
  // rows: {id,label,info,act}; demo: { place, a, b, age } arkada oynayan dövüş
  function title(g, rows, sel, t, name, demo) {
    if (!S.open) S.open = t; const age = t - S.open, n = rows.length, rh = rowH(n);
    veil(g, 'title', (x, y) => Math.max(cl(1.08 - x / 225) * 1.05, cl(1 - y / 96) * .92, cl((y - 232) / 32) * .9));
    for (let i = 0; i < 46; i++) { const e = embers[i], y = (e.y - t * e.s + 9e5) % H, x = (e.x + Math.sin(t * .02 + e.p) * 9 + t * .12) % W, k = y / H; if (hash(i, t >> 4) < .25) continue; box(g, Math.round(x), Math.round(y), i % 7 ? 1 : 2, 1, k > .7 ? '#fff0a8' : k > .4 ? '#ffa838' : '#b8401c'); }
    // logo yukarıdan iner, kılıç soldan saplanır
    const L = logo(up(name)), drop = age < 26 ? Math.round((1 - sm(age / 26)) * -70) : age < 34 ? [2, 3, 2, 1, 0, -1, 0, 0][age - 26] : 0, lx = Math.round((W - L.w) / 2), ly = 13 + drop;
    g.imageSmoothingEnabled = false; g.drawImage(L.c, lx * 2, ly * 2, L.w * 2, L.h * 2);
    if (age > 30) { const sx = (age * 3) % 520; g.save(); g.beginPath(); for (let j = 0; j < L.h; j += 2) g.rect((lx + sx - j / 2 | 0) * 2, (ly + j) * 2, 16, 4); g.clip(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .55; g.filter = 'none'; const B = L.b ||= (() => { const [c, q] = mk(L.w, L.h); q.drawImage(L.c, 0, 0); const im = q.getImageData(0, 0, L.w, L.h), d = im.data; for (let i = 0; i < d.length; i += 4) { if (d[i] > 150) { d[i] = d[i + 1] = 255; d[i + 2] = 240; } else d[i + 3] = 0; } q.putImageData(im, 0, 0); return c; })(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(B, lx * 2, ly * 2, L.w * 2, L.h * 2); g.restore(); }
    if (age > 22) { const k = sm((age - 22) / 14); sword(g, W / 2 - Math.round((1 - k) * 420), ly + L.h - 3 - drop, Math.min(430, L.w + 30), t); if (age > 34 && age < 44) for (let i = 0; i < 14; i++) box(g, W / 2 + Math.round((hash(i, age) - .5) * 300), ly + L.h + Math.round(hash(i, age, 2) * 12) - 4, 2, 1, '#fff0a8'); }
    // satırlar
    if (rows.head && age > 34) { const h = U(rows.head); type(g, h, 46, Y0 - 26, 'cap', '#f0683c', { shadow: '#000000', track: 2 }); g.fillStyle = '#d8583a'; g.fillRect(46 + Math.round(typeW(h, 'cap', 2)) + 12, Y0 - 17, 70, 2); }
    rows.forEach((r, i) => { const on = i === sel, a = age - 34 - i * 4; if (a < 0) return; const X = 44 - Math.round((1 - sm(a / 12)) * 160) + (on ? 26 : 0), y = Y0 + i * rh; if (on) { const w = X + typeW(U(r.label), rh > 30 ? 'h3' : 'h2', 1) + 44; for (let j = 0; j < (rh - 4) / 2; j++) { const e = w / 2 - j * 2 - (hash(j, 5) * 12 | 0); box(g, 4, y / 2 - 3 + j, e, 1, j === 0 ? '#ffdc70' : j > (rh - 4) / 2 - 2 ? '#5a1c14' : j < 4 ? '#b83424' : '#962820'); } stamp(g, CUR, 8 + ((t >> 3) & 1), y / 2 + 1, CP); }
      type(g, U(r.label), X, y + 1, rh > 30 ? 'h3' : 'h2', on ? ['#ffffff', '#fff6d0', '#ffe490', '#ffd060', '#ffe490'] : ['#e8d8c0', '#d0b894', '#b89c78', '#94785c', '#b89c78'], { track: 1, shadow: '#000000', sd: 2 }); });
    if (age > 60) { type(g, LT(rows[sel].info), 46, 502, 'small', '#e8d0a8', { shadow: '#000000' }); if (demo?.a) { type(g, U(demo.place), VW - 28, 484, 'ui', '#ffd878', { align: 'r', shadow: '#000000' }); type(g, LT(demo.a) + '  -  ' + LT(demo.b), VW - 28, 502, 'small', '#d8c4a8', { align: 'r', shadow: '#000000' }); } }
  }
  function hit(mx, my, n) { const rh = rowH(n), i = Math.floor((my - Y0 + 4) / rh); return mx < 400 && i >= 0 && i < n ? { i } : null; }
  // diyar değişimi: 8x8 kareler hâlinde kararıp açılır (k: 0 açık, 1 kapalı)
  function blocks(g, k) { if (k <= 0) return; g.fillStyle = DARK; for (let y = 0; y < 34; y++) for (let x = 0; x < 60; x++) { const d = Math.hypot(x - 30, (y - 17) * 1.4) / 38; if (k * 1.5 > d * .6 + hash(x, y, 7) * .7) g.fillRect(x * 16, y * 16, 16, 16); } }
  const backdrop = g => veil(g, 'back', (x, y) => .62 + Math.hypot((x - 240) / 240, (y - 135) / 135) * .3);

  // ---------- pencere: çivili koyu ahşap, demir ve altın kenar ----------
  const panels = new Map(), WR = rampOf('#241420', { dark: '#080410', light: '#a86848' });
  function panel(g, x, y, w, h, tight) {
    x = Math.round(x / 2); y = Math.round(y / 2); w = Math.round(w / 2); h = Math.round(h / 2); const k = w + 'x' + h + (tight || ''); let c = panels.get(k);
    if (!c) { if (panels.size > 60) panels.clear(); let q; [c, q] = mk(w, h); const m = MAT.planksH(13, 96), put = (a, b, p, r, z) => { q.fillStyle = z; q.fillRect(a, b, p, r); }; const im = q.createImageData(w, h), u = new Uint32Array(im.data.buffer); // tek tek fillRect ilk açılışta 30-60 ms takılıyordu
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) u[j * w + i] = WR[Math.max(0, Math.min(3, 2 + (m(i + 31, j + 5) >> 1)))]; q.putImageData(im, 0, 0);
      put(0, 0, w, 1, '#08040c'); put(0, h - 1, w, 1, '#08040c'); put(0, 0, 1, h, '#08040c'); put(w - 1, 0, 1, h, '#08040c'); put(1, 1, w - 2, 1, '#ffd878'); put(1, 1, 1, h - 2, '#e8b048'); put(1, h - 2, w - 2, 1, '#8a4c1c'); put(w - 2, 1, 1, h - 2, '#a86428'); put(2, 2, w - 4, 1, '#5a2c18'); put(2, 2, 1, h - 4, '#5a2c18'); put(2, h - 3, w - 4, 1, '#3a1c14'); put(w - 3, 2, 1, h - 4, '#3a1c14');
      if (h > 20 && w > 30) for (const [X, Y, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) { q.save(); q.translate(X, Y); q.scale(sx, sy); (tight ? ['3332', '3542', '342.', '22..'] : ['3333333332', '3555555442', '3544444432', '3543222222', '354255....', '354254....', '35422.....', '34422.....', '34322.....', '2222......']).forEach((L, j) => [...L].forEach((z, i) => { if (z !== '.') put(i, j, 1, 1, { 2: '#3a1c14', 3: '#8a4c1c', 4: '#d89838', 5: '#ffe490' }[z]); })); q.restore(); }
      panels.set(k, c); }
    g.fillStyle = 'rgba(4,2,8,.5)'; g.fillRect(x * 2 + 6, y * 2 + 6, w * 2, h * 2); g.imageSmoothingEnabled = false; g.drawImage(c, x * 2, y * 2, w * 2, h * 2);
  }
  // seçili satır: kızıl sancak şeridi, altın kenar
  function goldBand(g, x, y, w, h, k = 0) { const X = Math.round(x / 2), Y = Math.round(y / 2), Wd = Math.max(1, Math.round(w / 2 * cl(k))), Hd = Math.round(h / 2); for (let j = 0; j < Hd; j++) box(g, X, Y + j, Math.max(1, Wd - (j < 2 || j > Hd - 3 ? 2 : 0) - (hash(j, 5) * 4 | 0)), 1, j === 0 ? '#ffdc70' : j === Hd - 1 ? '#5a1c14' : j < 3 ? '#d08a30' : j < Hd / 2 ? '#c07828' : '#a45c20'); }
  function heading(g, s, x, y, o = {}) { const f = o.f || 'h4', w = type(g, U(s), x, y, f, GOLD, { track: 2, shadow: '#000000', sd: 3, align: o.align }), c = capH(f), X = Math.round((o.align === 'c' ? x - w / 2 : x) / 2), Y = Math.round((y + c + 10) / 2); box(g, X, Y, Math.round(w / 2), 1, GOLDTXT); box(g, X, Y + 1, Math.round(w / 2), 1, '#5a2c18'); const d = o.align === 'c' ? X + Math.round(w / 4) - 3 : X; stamp(g, ['..5..', '.545.', '54345', '.434.', '..3..'], d, Y - 2, { 3: '#8a4c1c', 4: '#e8b048', 5: '#ffe490' }); return w; }

  // ---------- dövüş öncesi sayfa: dev piksel portre, büyük söz, hayat hikâyesi ----------
  const rimlight = (g, cx, cy, r, c) => { g.fillStyle = c; for (let y = -r; y <= r; y += 1) for (let x = -r; x <= r; x += 1) { const d = Math.hypot(x, y) / r; if (d < 1 && bay(cx + x, cy + y) < (1 - d) * .55) g.fillRect((cx + x) * 2, (cy + y) * 2, 2, 2); } };
  const lights = new Map(); function light(g, key, cx, cy, r, c) { let L = lights.get(key); if (!L) { let q; [L, q] = mk(VW, VH); rimlight(q, cx, cy, r, c); lights.set(key, L); } g.drawImage(L, 0, 0); }
  // P: {label,name,title,born,died,cause,quote,by,src,disputed,body,stats}
  function page(g, P, t, bg, port, right, count) {
    const slide = (1 - sm(t / 26)) * 90, X = right ? 44 : 474, Wd = 442, fade = (a, f) => { const k = Math.round(cl((t - a) / 14) * 7) / 7; if (k <= 0) return; g.globalAlpha = k; f(); g.globalAlpha = 1; };
    g.imageSmoothingEnabled = false; g.drawImage(bg, 0, 0, VW, VH); light(g, 'p' + right, right ? 355 : 125, 125, 130, '#ffc878');
    if (port) g.drawImage(port.c, Math.round(((right ? 712 : 248) - port.cx + (right ? slide : -slide)) / 2) * 2, Math.round((532 - port.fy) / 2) * 2);
    veil(g, 's' + right, (x, y) => { const u = right ? x : W - x; return Math.max(u < 236 ? 1 : cl(1 - (u - 236) / 44), cl((y - 236) / 34) * .8); });
    let y = 34;
    fade(4, () => { type(g, U(P.label), X, y, 'ui', '#f0683c', { shadow: '#000000', track: 2 }); g.fillStyle = '#d8583a'; g.fillRect(X + Math.round(typeW(U(P.label), 'ui', 2)) + 12, y + 5, 60, 2); }); y += 24;
    const nm = U(P.name); let f = 'h4'; if (typeW(nm, f, 1) > Wd) f = 'h3'; const nl = wrapType(nm, f, Wd), lh = f === 'h4' ? 40 : 31;
    fade(8, () => nl.forEach((l, i) => type(g, l, X, y + i * lh, f, GOLD, { track: 1, shadow: '#000000', sd: 3 }))); y += nl.length * lh + 2;
    const life = [P.born, P.died].filter(Boolean).map(q => LT(q)).join('  –  ');
    fade(14, () => { if (P.title) type(g, LT(P.title), X, y, 'cap', '#e8c890', { shadow: '#000000' }); if (life) type(g, life, X, y + 19, 'small', '#b8a288', { shadow: '#000000' }); }); y += life ? 46 : 30;
    const quote = P.quote && LT(P.quote), base = y;
    if (quote) {
      const ql = wrapType('“' + quote + '”', 'quote', Wd - 22); fade(22, () => { g.fillStyle = GOLDTXT; g.fillRect(X, base - 4, 2, ql.length * 30 + 26); g.fillStyle = '#6a4420'; g.fillRect(X + 2, base - 4, 2, ql.length * 30 + 26); });
      let n = Math.max(0, (t - 26) * .95); ql.forEach((l, i) => { if (n > 0) type(g, l, X + 18, y + 2 + i * 30, 'quote', '#fff4dc', { shadow: '#000000', sd: 2, n: Math.floor(n) }); n -= l.length; }); y += ql.length * 30 + 5;
      const done = 26 + quote.length / .95, by = '— ' + LT(P.by || P.name), w = typeW(by + '  ', 'small'), fits = !P.src || w + typeW(LT(P.src), 'small') < Wd - 20;
      fade(done, () => { type(g, by, X + 18, y, 'small', '#ffcf78', { shadow: '#000000' }); if (P.src) type(g, LT(P.src), X + 18 + (fits ? w : 0), y + (fits ? 0 : 15), 'small', '#a08a70', { shadow: '#000000' }); });
      y += 34 + (fits ? 0 : 15); if (P.disputed) { fade(done, () => type(g, U('RİVAYET'), X + 18, y - 14, 'ui', '#c87850', { shadow: '#000000' })); y += 8; }
    }
    const bl = wrapType(LT(P.body || ''), 'body', Wd), room = Math.max(1, Math.floor(((P.mastery ? 446 : 472) - y) / 20));
    fade(quote ? 40 : 22, () => bl.slice(0, room).forEach((l, i) => type(g, l, X, y + i * 20, 'body', '#e4d6c0', { shadow: '#000000' }))); y += Math.min(bl.length, room) * 20 + 6;
    if (P.cause) fade(46, () => { wrapType(LT(P.cause), 'small', Wd - 16).slice(0, 2).forEach((l, i) => type(g, l, X + 14, y + i * 15, 'small', '#e07858', { shadow: '#000000' })); g.fillStyle = '#c03820'; g.fillRect(X, y + 2, 6, 6); g.fillRect(X + 2, y - 2, 2, 12); });
    if (P.stats) fade(46, () => P.stats.forEach((l, i) => type(g, U(l), X, y + 6 + i * 18, 'ui', i ? '#d8c8a8' : '#ffcf78', { shadow: '#000000' })));
    if (P.mastery) fade(46, () => type(g, U(P.mastery), X, 490, 'small', '#7ad8ff', { shadow: '#000000' }));
    if (t > 40 && ((t >> 5) & 1 || t < 64)) type(g, 'ENTER', X + Wd, 510, 'cap', '#ffffff', { align: 'r', shadow: '#000000' }); for (let i = 0; i < count[1]; i++) { g.fillStyle = i === count[0] ? '#ffcf78' : '#5a4838'; g.fillRect(X + i * 18, 514, 12, 4); }
    return 26 + (quote ? quote.length / .95 : 20) + 14;                      // yazının tamamlandığı an
  }
  // ---------- yüz yüze: ekran çapraz kesilir, iki dövüşçü iki renk ışıkta ----------
  const tinted = new Map(); function tintBg(bg, c) { const k = c; let v = tinted.get(k); if (!v || v.src !== bg) { const [q, a] = mk(W, H); a.drawImage(bg, 0, 0, W, H); a.globalCompositeOperation = 'multiply'; a.fillStyle = c; a.fillRect(0, 0, W, H); v = { src: bg, c: q }; tinted.set(k, v); } return v.c; }
  function faceoff(g, A, B, t, bg, pa, pb) {
    const k = sm(t / 22), hit = t - 20, sh = hit > 0 && hit < 12 ? Math.round((12 - hit) * .4) * 2 * (t & 1 ? 1 : -1) : 0; g.imageSmoothingEnabled = false; g.fillStyle = '#050304'; g.fillRect(0, 0, VW, VH); g.save(); g.translate(sh, 0);
    const cut = y => 280 - Math.round(y * 80 / H);
    const half = (r, port) => { g.save(); g.beginPath(); for (let y = 0; y < H; y += 3) { const x = cut(y); if (r) g.rect(x * 2, y * 2, VW + 40, 6); else g.rect(-20, y * 2, x * 2 + 20, 6); } g.clip();
      g.drawImage(tintBg(bg, r ? '#7ab0f8' : '#ff9a70'), 0, 0, VW, VH); light(g, 'f' + r, r ? 368 : 112, 115, 125, r ? '#a8d8ff' : '#ffc070');
      if (port) g.drawImage(port.c, Math.round(((r ? 736 : 226) - port.cx + (r ? 1 : -1) * (1 - k) * 420) / 2) * 2, Math.round((500 - port.fy) / 2) * 2); g.restore(); };
    half(false, pa); half(true, pb); veil(g, 'face', (x, y) => cl((y - 190) / 42));
    if (hit > -4) { const L = cl((hit + 4) / 8) * H; for (let y = 0; y < L; y += 3) { const x = cut(y); box(g, x - 3, y, 7, 3, '#2a0c10'); box(g, x - 2, y, 5, 3, '#d89838'); box(g, x - 1, y, 2, 3, '#fffbe8'); } }
    for (const [P, x, al] of [[A, 40, 'l'], [B, VW - 40, 'r']]) { const s = U(P.name); let f = 'h4'; if (typeW(s, f, 1) > 370) f = 'h3'; if (typeW(s, f, 1) > 370) f = 'h2'; const o = Math.round((1 - k) * 100) * 2 * (al === 'l' ? -1 : 1); type(g, s, x + o, 452, f, GOLD, { align: al, track: 1, shadow: '#000000', sd: 3 }); if (P.title) type(g, LT(P.title), x + o, 497, 'cap', '#e8d0a8', { align: al, shadow: '#000000' }); }
    g.restore(); if (hit > 0 && hit < 9) { g.fillStyle = `rgba(255,246,220,${.8 - hit * .09})`; g.fillRect(0, 0, VW, VH); }
  }
  // ---------- dövüş sonu: kazananın kanlı büstü, arkada canlı arena, yanda sonuç ----------
  function after(g, E, t) {
    const right = E.right, X = right ? 44 : 474, Wd = 442, k = sm(t / 26), slide = (1 - k) * 160, port = E.port, col = E.won ? GOLD : '#e8402c';
    const fade = (a, f) => { const q = Math.round(cl((t - a) / 14) * 7) / 7; if (q <= 0) return; g.globalAlpha = q; f(); g.globalAlpha = 1; };
    g.imageSmoothingEnabled = false; if (port) g.drawImage(port.c, Math.round(((right ? 712 : 248) - port.cx + (right ? slide : -slide)) / 2) * 2, Math.round((532 - port.fy) / 2) * 2);
    veil(g, 's' + right, (x, y) => { const u = right ? x : W - x; return Math.max(u < 236 ? 1 : cl(1 - (u - 236) / 44), cl((y - 236) / 34) * .8); });
    const s = U(E.head), f = typeW(s, 'h5', 2) < Wd ? 'h5' : 'h4', drop = Math.round((1 - sm((t - 4) / 12)) * -30) * 2; fade(4, () => type(g, s, X, 30 + drop, f, col, { track: 2, shadow: '#000000', sd: 4 })); if (E.compact) return { X, Wd };
    let y = 100; fade(14, () => { const n = U(E.name); let q = 'h3'; if (typeW(n, q, 1) > Wd) q = 'h2'; type(g, n, X, y, q, '#fff0d0', { track: 1, shadow: '#000000', sd: 2 }); if (E.line) type(g, LT(E.line), X, y + 34, 'small', '#d8a878', { shadow: '#000000' }); }); y += 64;
    if (E.quote) { const ql = wrapType('“' + LT(E.quote) + '”', 'quote', Wd - 22).slice(0, 5), y0 = y; fade(20, () => { g.fillStyle = GOLDTXT; g.fillRect(X, y0 - 4, 2, ql.length * 30 + 26); }); let n = Math.max(0, (t - 26) * .95); ql.forEach((l, i) => { if (n > 0) type(g, l, X + 18, y0 + 2 + i * 30, 'quote', '#fff4dc', { shadow: '#000000', sd: 2, n: Math.floor(n) }); n -= l.length; }); y += ql.length * 30 + 5; fade(40, () => type(g, '— ' + LT(E.by || E.name), X + 18, y, 'small', '#ffcf78', { shadow: '#000000' })); y += 40; }
    for (const [q, c] of E.why || []) { const ls = wrapType(q, 'body', Wd).slice(0, 2), y0 = y; fade(30, () => ls.forEach((l, i) => type(g, l, X, y0 + i * 20, 'body', c, { shadow: '#000000' }))); y += ls.length * 20 + 3; }
    fade(34, () => { // yenilenin resmi: soluk, kanlı, üstünde çizik
      const px = right ? 44 : X, py = 392; g.fillStyle = '#050304'; g.fillRect(px - 2, py - 2, 84, 108); g.fillStyle = '#6a4420'; g.fillRect(px, py, 80, 104); g.fillStyle = '#1e1012'; g.fillRect(px + 2, py + 2, 76, 100); if (E.foe) g.drawImage(E.foe, px + 2, py + 2);
      const n = Math.round(cl((t - 48) / 7) * 46); for (let i = 0; i < n; i++) { g.fillStyle = '#5a0a0e'; g.fillRect(px + 2 + Math.min(72, i * 1.6 | 0), py + 4 + i * 2, 6, 3); g.fillStyle = '#d82a24'; g.fillRect(px + 3 + Math.min(72, i * 1.6 | 0), py + 4 + i * 2, 3, 2); }
      type(g, U(E.foeName), px + 96, py + 6, 'cap', '#c8b49c', { shadow: '#000000' }); type(g, E.score, px + 96, py + 30, 'h3', col, { track: 2, shadow: '#000000', sd: 2 }); });
    if (t > 40 && (t >> 5) & 1) type(g, U(E.enter), X + Wd, 510, 'cap', '#ffffff', { align: 'r', shadow: '#000000' }); if (E.alt) type(g, U(E.alt), X + 96 , 488 - 14, 'cap', '#ffdf90', { shadow: '#000000' });
    return { X, Wd };
  }
  // ---------- bölüm sayfası: büyük başlık, süslü ilk harf ----------
  function chapter(g, P, t, bg, i, n) {
    g.imageSmoothingEnabled = false; g.drawImage(bg, 0, 0, VW, VH); veil(g, 'chap', (x, y) => y < 24 || y > 246 ? 1 : Math.abs(x - 240) < 168 && y > 100 ? .94 : .72); box(g, 0, 24, W, 1, '#8a5818'); box(g, 0, 245, W, 1, '#8a5818');
    const s = U(P.title), f = typeW(s, 'h5', 4) < 860 ? 'h5' : typeW(s, 'h4', 3) < 860 ? 'h4' : 'h3', a = Math.round(cl(t / 24) * 8) / 8; g.globalAlpha = a; type(g, s, VW / 2, 92, f, GOLD, { align: 'c', track: 3, shadow: '#000000', sd: 4 }); type(g, LT(P.sub), VW / 2, 164, 'cap', '#d8a878', { align: 'c', shadow: '#000000', track: 1 }); box(g, W / 2 - 45, 95, 90, 1, GOLDTXT); stamp(g, ['..5..', '.545.', '54345', '.434.', '..3..'], W / 2 - 2, 93, { 3: '#8a4c1c', 4: '#e8b048', 5: '#ffe490' }); g.globalAlpha = 1;
    const txt = LT(P.text), first = up(txt[0]), rest = txt.slice(1), X = 190, Wd = 580, dw = typeW(first, 'h5') + 14, L = []; let l = ''; for (const w of rest.split(/\s+/)) { const max = Wd - (L.length < 2 ? dw : 0), tt = l ? l + ' ' + w : w; if (l && typeW(tt, 'quote') > max) { L.push(l); l = w; } else l = tt; } if (l) L.push(l);
    const y = 226; type(g, first, X, y, 'h5', GOLD, { shadow: '#000000', sd: 3 }); let k = Math.max(0, (t - 10) * .95); L.forEach((q, j) => { if (k > 0) type(g, q, X + (j < 2 ? dw : 0), y + 4 + j * 31, 'quote', '#f8ead0', { shadow: '#000000', sd: 2, n: Math.floor(k) }); k -= q.length; });
    if ((t >> 5) & 1) type(g, 'ENTER', VW / 2, VH - 28, 'cap', '#ffffff', { align: 'c' }); type(g, (i + 1) + ' / ' + n, VW - 30, VH - 28, 'ui', '#8a7462', { align: 'r' });
  }
  return { S, title, hit, blocks, page, faceoff, after, chapter, backdrop, panel, goldBand, heading };
}
