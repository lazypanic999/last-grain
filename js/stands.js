// Tribün hayatı: seyircilerin salladığı sancaklar ve kazanana attıkları şeyler. Her diyarın kendi bezi ve kendi armağanı var.
// Hepsi mantık pikselinde haritalardan boyanır, bir kez tuvale alınır; karede yalnız drawImage çalışır.
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const mixc = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// ---------- bezler: harita (0 zemin, diğer rakamlar renk sırası), kenar biçimi, renkler ----------
const CRES = ['0000000000000', '0000111000000', '0001100000000', '0011000002000', '0011000022200', '0011000002000', '0001100000000', '0000111000000', '0000000000000'];
const SKULL = ['0000000000000', '0000011100000', '0000111110000', '0000101010000', '0000111110000', '0010011100100', '0001100011000', '0000011100000', '0011100011100'];
const CROSS = ['0000011000000', '0000011000000', '0000011000000', '1111111111111', '1111111111111', '0000011000000', '0000011000000', '0000011000000', '0000011000000'];
const RAVEN = ['0000000000000', '0000000011000', '0011000111200', '0111101111100', '0011111111000', '0001111110000', '0000111100000', '0000010100000', '0000000000000'];
const EAGLE = ['1111111111111', '1000001000001', '1010011100101', '1011011101101', '1011111111101', '1001111111001', '1000111110001', '1000010100001', '1111111111111'];
const LAMBDA = ['0000000000000', '0000001000000', '0000011100000', '0000011100000', '0000110110000', '0000110110000', '0001100011000', '0001100011000', '0000000000000'];
const BOLT = ['0000000000000', '0000001110000', '0000011100000', '0000111000000', '0001111110000', '0000001100000', '0000011000000', '0000010000000', '0000000000000'];
const SUN = ['1111111111111', '0000022200000', '0000222220000', '0000222220000', '0000222220000', '0000022200000', '0000000000000', '1111111111111', '2222222222222'];
const HALF = ['1111110000000', '1111110000000', '1121110000200', '1222110002220', '1121110000200', '1111110000000', '1111110000000', '1111110000000', '1111110000000'];
const MON = ['00000', '01110', '11011', '10101', '11011', '01110', '00000', '00100', '01110', '00100', '00000', '01110', '00100', '01110', '00000', '11111'];
const KO = ['1111111111111', '1020202220201', '1020202020201', '1022002020201', '1020202020001', '1020202220201', '1111111111111'], ONE = ['1111111111111', '1000000000001', '1020200220001', '1222200020001', '1020200020201', '1222200222001', '1020200000001', '1111111111111'];
const FLAGS = {
  rome: [{ m: EAGLE, c: ['#a82420', '#f0c050'] }, { m: EAGLE, c: ['#6a2a7c', '#f0d890'] }], north: [{ m: RAVEN, c: ['#d8d0bc', '#1c1a22', '#c03020'], cut: 'tri' }, { m: RAVEN, c: ['#8a2420', '#141218', '#f0c050'], cut: 'tri' }],
  japan: [{ m: MON, c: ['#a8242a', '#f4ecdc'], k: 'nobori' }, { m: MON, c: ['#e8e0cc', '#1c1c2c'], k: 'nobori' }, { m: MON, c: ['#24406a', '#f4ecdc'], k: 'nobori' }], teuton: [{ m: CROSS, c: ['#ece8dc', '#1c1a20'], cut: 'swallow' }, { m: EAGLE, c: ['#a8242a', '#f0ece0'] }],
  hellas: [{ m: LAMBDA, c: ['#a02a20', '#f0d8a0'] }, { m: LAMBDA, c: ['#f0ead8', '#2a5a94'] }], egypt: [{ m: SUN, c: ['#1f6a80', '#e8c050', '#f0a030'] }, { m: SUN, c: ['#a8402a', '#e8c050', '#f4e8c0'] }],
  steppe: [{ k: 'tug', c: ['#2a1c18'] }, { k: 'tug', c: ['#e8e0d0'] }], ottoman: [{ m: CRES, c: ['#b01e24', '#f4ecdc', '#f4ecdc'], cut: 'swallow' }, { m: CRES, c: ['#1f6a3c', '#f0d070', '#f0d070'], cut: 'swallow' }, { k: 'tug', c: ['#7a1c1c'] }], alley: [{ m: CRES, c: ['#b01e24', '#f4ecdc', '#f4ecdc'] }],
  tilt: [{ m: HALF, c: ['#f0ece0', '#2a4a9a', '#e8c050'], cut: 'swallow' }, { m: HALF, c: ['#e8c050', '#a02430', '#f0ece0'], cut: 'swallow' }, { m: HALF, c: ['#2f6a3c', '#f0ece0', '#c8a030'], cut: 'tri' }], boxing: [{ m: KO, c: ['#f0ead8', '#8a3040', '#c01c30'], k: 'sign' }, { m: ONE, c: ['#ffe03a', '#2a2a30', '#2a2a90'], k: 'sign' }],
  olympus: [{ m: BOLT, c: ['#f4f0e6', '#e0a020'] }, { m: BOLT, c: ['#3a5aa8', '#ffe070'] }], pirate: [{ m: SKULL, c: ['#16141c', '#e8e0d0'] }, { m: SKULL, c: ['#8a1c20', '#f0e4c8'] }], ninja: [{ m: MON, c: ['#2c2440', '#b8a8d8'], k: 'nobori' }],
  cyber: [{ m: KO, c: ['#1c1030', '#ff3a9c', '#5ae0ff'], k: 'sign' }, { m: ONE, c: ['#0c1c30', '#5ae0ff', '#ffd83a'], k: 'sign' }], plasma: [{ k: 'stick', c: ['#5ae0ff'] }, { k: 'stick', c: ['#ff5ad0'] }, { k: 'stick', c: ['#7dff8a'] }],
};
// ---------- atılanlar ----------
const ITEMS = {
  gul: [['.ab..', 'aabb.', '.ba..', '..c..', '..cd.', '..c..'], ['#f0485a', '#a81430', '#3a7a34', '#6aae48']], defne: [['.a.a.', 'a...a', 'b...b', 'b...b', '.bab.'], ['#c8d860', '#6a9a38']], zeytin: [['a..b..', '.ab.a.', 'cccccc', '.a.ab.'], ['#9ab868', '#5a7a40', '#6a4a30']],
  altin: [['.aa.', 'abba', 'abbc', '.cc.'], ['#ffe890', '#f0b830', '#a86c18']], kese: [['.cc.', '.aa.', 'aabb', 'aabb', '.bb.'], ['#b07840', '#7a4a24', '#f0c050']], boynuz: [['....cc', '...aab', '..aab.', 'aaab..', '.bb...'], ['#e8dcc0', '#a88c64', '#f0c050']],
  yelpaze: [['.a.b.a.', 'abababa', '.babab.', '..bab..', '...c...'], ['#f4ecdc', '#d03038', '#3a2418']], lale: [['a.a.a', 'aabaa', '.aba.', '..c..', '.dc..', '..c..'], ['#e8303c', '#ffb050', '#3a7a34', '#6aae48']], fes: [['..c..', '.aab.', 'aaab.', 'aaabd', 'aaabd'], ['#c82a28', '#821418', '#3a0c10', '#1a1218']],
  mendil: [['aab..', '.aabb', '..aab', '.aa.a'], ['#f4f0e8', '#b8c0d8']], kusak: [['a....aa', '.ab.ab.', '..aab..', '.a..b..'], ['#e8c050', '#a86c18']], kasket: [['.aaa..', 'aabbb.', 'bbbbbcc'], ['#7a6a58', '#4a3e38', '#241c1c']], bardak: [['aaaa', 'bbbb', 'abba', '.aa.'], ['#f4f0e8', '#d02838']],
  kalpak: [['.aba.', 'ababa', 'babab', 'ccccc'], ['#8a6a48', '#5a4028', '#c03028']], lotus: [['..a..', 'a.b.a', 'babab', '.bbb.', '..c..'], ['#f8f0ff', '#d890c8', '#4a8a5a']], simsek: [['..ab', '.ab.', 'aabb', '.ab.', 'ab..'], ['#fffbe0', '#ffc838']], kadeh: [['abbc', 'abbc', '.bc.', '..c.', '.bbc'], ['#fff0b0', '#e8b030', '#94601c']],
  cubuk: [['a', 'b', 'b', 'b', 'a'], ['#f0ffff', '#5ae0ff']], cubuk2: [['a', 'b', 'b', 'b', 'a'], ['#fff0ff', '#ff3a9c']], bandana: [['aaaaa', '.abab', '..aa.', '..b..'], ['#c83030', '#f0e4c8']], tug: [['aaa.', '.bbb', 'bb.b', '.b..'], ['#e8c050', '#2a1c18']], sake: [['.a.', '.b.', 'aab', 'acb', 'aab'], ['#f4ecdc', '#a8a0a0', '#c03030']],
};
const GIFT = { rome: ['gul', 'gul', 'defne', 'altin'], north: ['boynuz', 'altin', 'kalpak'], japan: ['yelpaze', 'sake', 'altin'], teuton: ['kese', 'mendil', 'altin'], alley: ['kasket', 'fes', 'altin', 'kasket'], hellas: ['zeytin', 'defne', 'zeytin'], egypt: ['lotus', 'lotus', 'altin'], steppe: ['kalpak', 'tug', 'kalpak'], ottoman: ['lale', 'lale', 'fes', 'kese'],
  tilt: ['gul', 'mendil', 'kusak', 'mendil'], boxing: ['bardak', 'kasket', 'gul'], olympus: ['defne', 'kadeh', 'simsek'], pirate: ['altin', 'bandana', 'altin', 'kese'], ninja: ['altin', 'yelpaze'], cyber: ['cubuk', 'cubuk2', 'bardak'], plasma: ['cubuk', 'cubuk2'] };
const PETAL = { japan: ['#ffd0dc', '#f8a8c0', '#ffe8ee', '#e88aa8'], north: ['#e8f0ff', '#b8c8e4', '#d8b060'], hellas: ['#a8c070', '#e8e0a0', '#f4f0e0', '#6a8a48'], egypt: ['#f0c8e8', '#e8c050', '#f8f0ff', '#5aa8a0'], steppe: ['#e8c050', '#c84a2c', '#f0e8d0'], boxing: ['#ff3a8a', '#3ad0ff', '#ffe03a', '#f4f0e6', '#6aff8a'], cyber: ['#ff3a9c', '#5ae0ff', '#9c5aff', '#ffd83a'], plasma: ['#5ae0ff', '#c8f0ff', '#ff5ad0'], olympus: ['#ffe070', '#fff8e0', '#e8b030'], ninja: ['#9c90b8', '#c8405a', '#5a5078'], pirate: ['#ffd860', '#e0a830', '#f0e4c8'], teuton: ['#f0ece0', '#c02a30', '#e8c050'], tilt: ['#4a78c8', '#e8c050', '#f0ece0', '#c83a4a'], ottoman: ['#e8303c', '#ffb050', '#f4ecdc', '#3a8a5a'] };
export const petalColors = id => PETAL[id] || ['#c9302a', '#e0485a', '#f2e6d0', '#d94a3a', '#e8b84a'];

// ---------- sancak kareleri: 8 kare dalga, her sütun kendi yüksekliğinde, dalganın sırtı açık karnı koyu ----------
const FN = 8, FW = 20, FH = 32, OUTC = '#120c16', cache = new Map();
function strip(d) {
  let e = cache.get(d); if (e) return e; const [c, g] = mk(FW * FN, FH); cache.set(d, e = c);
  const pole = d.k === 'sign' ? ['#c8a070', '#7a5638'] : ['#a87848', '#5c3c24'];
  for (let f = 0; f < FN; f++) {
    const P = new Map(), put = (x, y, col) => { if (x >= 0 && y >= 0 && x < FW && y < FH) P.set(x + y * FW, col); }, ph = f / FN * Math.PI * 2;
    const shade = (col, s) => s > .45 ? mixc(col, '#fff4d8', .28) : s < -.45 ? mixc(col, '#1a0c2c', .38) : col;
    if (d.k === 'stick') { for (let y = 20; y < 27; y++) { put(2, y, d.c[0]); put(3, y, mixc(d.c[0], '#ffffff', .7)); } }
    else if (d.k === 'tug') { // at kuyruklu tuğ: altın top, sarkan kıllar rüzgârda savrulur
      for (let y = 4; y < FH; y++) { put(3, y, pole[0]); put(4, y, pole[1]); } for (const [x, y, q] of [[3, 1, 1], [4, 1, 0], [2, 2, 1], [3, 2, 2], [4, 2, 1], [5, 2, 0], [3, 3, 1], [4, 3, 0]]) put(x, y, ['#a86c18', '#f0b830', '#ffe890'][q]);
      for (let k = 0; k < 7; k++) for (let i = 0; i < 12 - (k % 3); i++) { const sway = Math.sin(ph - i * .45 + k * .3) * i * .16 + i * .32; put(Math.round(1 + k * .8 + sway), 5 + i, k % 3 === 0 ? mixc(d.c[0], '#fff0d0', .3) : k % 3 === 1 ? d.c[0] : mixc(d.c[0], '#120814', .4)); }
    } else if (d.k === 'nobori') { // dikey uzun bez, üstten çıtaya bağlı
      for (let y = 2; y < FH; y++) { put(1, y, pole[0]); put(2, y, pole[1]); } for (let x = 1; x < 10; x++) put(x, 3, pole[1]);
      d.m.forEach((r, y) => { for (let x = 0; x < 5; x++) for (const w of [0]) { const s = Math.sin(ph - y * .55), ox = y > 2 ? Math.round(s * y * .09) : 0, col = d.c[+r[x]]; put(4 + x + ox, 4 + y, shade(col, Math.cos(ph - y * .55 + x * .3))); if (!x) put(3 + ox, 4 + y, shade(d.c[0], 1)); } });
    } else if (d.k === 'sign') { const t = f < 4 ? 0 : 1; for (let y = 10; y < FH; y++) { put(8, y, pole[0]); put(9, y, pole[1]); } d.m.forEach((r, y) => { for (let x = 0; x < r.length; x++) put(2 + x, 4 + y + (x > 6 ? t : 0), r[x] === '0' ? d.c[0] : d.c[+r[x]]); }); }
    else { for (let y = 2; y < FH; y++) { put(1, y, pole[0]); put(2, y, pole[1]); } put(1, 1, '#ffe890'); put(2, 1, '#c8902c');
      const w = 13, h = 9; for (let x = 0; x < w; x++) { const s = Math.sin(ph - x * .62), o = Math.round(s * Math.min(1, x / 4) * 1.6); for (let y = 0; y < h; y++) {
        if (d.cut === 'tri' && Math.abs(y - 4) > 4.6 - x * .34) continue; if (d.cut === 'swallow' && x > 8 && Math.abs(y - 4) < (x - 8) * .9) continue;
        put(3 + x, 4 + y + o, shade(d.c[+d.m[y][x]], Math.cos(ph - x * .62))); } } }
    g.fillStyle = OUTC; for (const k of P.keys()) { const x = k % FW, y = k / FW | 0; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!P.has(x + a + (y + b) * FW) && x + a >= 0 && x + a < FW) g.fillRect(f * FW + x + a, y + b, 1, 1); }
    for (const [k, col] of P) { g.fillStyle = col; g.fillRect(f * FW + k % FW, k / FW | 0, 1, 1); }
  }
  return e;
}
/** sancaktarları seç: aralıklı, en çok 12 kişi */
export function hoist(crowd, id) {
  const L = FLAGS[id]; for (const c of crowd) c.flag = null; if (!L) return;
  let last = -99, n = 0; const B = crowd.filter(c => c.big && !c.fix), M = B.length > 24 ? B : crowd.filter(c => !c.fix); for (const c of M.sort((a, b) => a.x - b.x)) { if (n >= 12 || c.x - last < 34 || Math.random() < (M.length > 90 ? .6 : .3)) continue; c.flag = L[n++ % L.length]; c.side = 1; c.rag = null; last = c.x + Math.random() * 26; strip(c.flag); }
}
/** seyircinin elindeki sancak; e: coşku 0..1. Coşunca kalkar ve hızlı dalgalanır */
export function drawFlag(g, c, x, y, t, e) {
  const f = (((t * (e > .38 ? .28 : .13)) + c.lag) | 0) % FN, up = e > .68 ? 4 + ((t + c.lag >> 3) & 1) * 2 : e > .38 ? 2 : 0, sw = e > .38 ? Math.round(Math.sin(t * .11 + c.ph) * 2) : 0;
  g.drawImage(strip(c.flag), f * FW, 0, FW, FH - 7, x + 3 + sw, y - 27 - up, FW, FH - 7);
}
// ---------- armağan ----------
const spins = new Map();
function spin(id) {
  let r = spins.get(id); if (r) return r; const [m, pal] = ITEMS[id], w = Math.max(...m.map(q => q.length)), n = Math.max(w, m.length) + 2; r = [];
  for (let q = 0; q < 4; q++) { const [c, g] = mk(n, n), P = []; m.forEach((s, y) => [...s].forEach((k, x) => { if (k === '.') return; let a = x - (w - 1) / 2, b = y - (m.length - 1) / 2; for (let i = 0; i < q; i++) [a, b] = [-b, a]; P.push([Math.round(a + (n - 1) / 2), Math.round(b + (n - 1) / 2), pal[k.charCodeAt(0) - 97]]); }));
    g.fillStyle = OUTC; for (const [x, y] of P) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillRect(x + a, y + b, 1, 1); for (const [x, y, c2] of P) { g.fillStyle = c2; g.fillRect(x, y, 1, 1); } r.push(c); }
  spins.set(id, r); return r;
}
/** tribünden sahaya n armağan; at: hedef dünya x'i, off: tribünün kaymasını dünyaya çeviren fark */
export function toss(parts, crowd, id, n, at, off, ground) {
  const from = crowd.filter(c => !c.fix && Math.abs(c.x + off - at) < 230), L = GIFT[id]; if (!from.length || !L) return;
  for (let i = 0; i < n; i++) { const c = from[Math.random() * from.length | 0], x = c.x + off, y = c.y - 10, fl = ground + 2 + Math.random() * 22, T = 48 + Math.random() * 26, tx = at + (Math.random() - .5) * 170;
    parts.push({ t: 'o', id: L[Math.random() * L.length | 0], x, y, vx: (tx - x) / T, vy: (fl - y) / T - .08 * T, floor: fl, rot: Math.random() * 4, vr: (Math.random() < .5 ? -1 : 1) * (.12 + Math.random() * .12), wait: Math.random() * n * 5 | 0, hops: 0, life: 1500 }); }
}
export function stepItem(p) {
  if (p.wait-- > 0) { p.life++; return; } if (p.hops > 2) return;
  p.vy += .16; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
  if (p.vy > 0 && p.y >= p.floor) { p.y = p.floor; p.hops++; p.vy *= -.34; p.vx *= .45; p.vr *= .5; if (p.hops > 2) p.rot = Math.round(p.rot); }
}
export function drawItem(g, p) {
  if (p.wait > 0 || p.life < 40 && p.life & 4) return; const c = spin(p.id)[((Math.round(p.rot) % 4) + 4) % 4], n = c.width, h = p.floor - p.y;
  if (h < 60) { g.fillStyle = 'rgba(16,8,20,.35)'; g.fillRect(Math.round(p.x) - 2, Math.round(p.floor) + 1, 5, 1); } g.drawImage(c, Math.round(p.x - n / 2), Math.round(p.y - n + 2));
}
export const sheet = () => ({ FLAGS, ITEMS, strip, spin });
