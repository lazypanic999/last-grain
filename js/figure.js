// Dövüşçünün parçaları: hangi savaşçı hangi kafa, gövde, etek, bacak ve silah haritasını giyer. Haritalar js/sprite.js içinde.
// Bütün fonksiyonlar PixBuf'a (g) mantık pikseliyle çizer; g.flat() katmanı kenarıyla kapatır.
import * as FL from './flesh.js';
import { faceId } from './portrait.js';
import { bone, stampMap, drape, drawHead, headPal, HAT, TORSO, SKIRT } from './sprite.js';
const R = Math.round, V = (x, y) => ({ x, y }), at = (o, fw, u, a, b) => V(o.x + fw.x * a + u.x * b, o.y + fw.y * a + u.y * b);
const mid = (a, b, t) => V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
const M = (s, ax, ay) => ({ r: s.trim().split('\n').map(x => x.trim()), ax, ay });

// ---------- kafa seçimi ----------
const G = { hair: 'short' };
export const HEADS = {
  hair: C => ({ ...G, beard: C.beard ? 'short' : 0 }), boxer: () => ({ hair: 'crop' }), laurel: () => ({ hair: 'short', hat: 'laurel' }),
  pelt: () => ({ hair: 'short', beard: 'big', hat: 'lion', war: '#7a1210', pal: { f: '#c8944a', h: '#2a1a12' } }), corinth: () => ({ hat: 'corinth' }),
  athena: () => ({ hair: 'long', hat: 'corinth', pal: { m: '#e8c050', M: '#fff0a8', n: '#a87a24', N: '#6a4a14', c: '#2a5aa8', h: '#3a2414' } }),
  ares: () => ({ beard: 'big', hat: 'corinth', pal: { m: '#a8582a', M: '#e89a5a', n: '#6a3216', N: '#3a1a0c', c: '#d21e1a', h: '#2a1410' } }),
  hades: () => ({ face: false, hat: 'corinth', pal: { m: '#3a3048', M: '#7a6a98', n: '#221a2e', N: '#120c1a', c: '#17101f', q: '#a878ff' } }),
  zeus: () => ({ hair: 'long', beard: 'huge', hat: 'crown', pal: { h: '#e4e6f0', b: '#eef0f8', k: '#3aa0ff' } }),
  poseidon: () => ({ hair: 'long', beard: 'big', hat: 'crown', pal: { h: '#1e6a62', b: '#2a8a7a' } }),
  hephaistos: () => ({ beard: 'huge', hat: 'leather', pal: { a: '#7a4a28', A: '#b07a48', h: '#2a1a12' } }),
  nemes: () => ({ hat: 'nemes', pal: { t: '#2a4a9a', g: '#e8c050' } }), jingasa: () => ({ hair: 'short', hat: 'jingasa' }), hood: () => ({ hat: 'hood' }),
  turban: C => ({ beard: 'big', hat: 'turban', pal: { h: C.beard || '#2a1a12' } }), fur: C => ({ beard: 'short', hat: 'furhat', pal: { h: C.beard || '#5a3a22', f: '#cdb894' } }),
  braids: () => ({ hair: 'short', tail: 'braid' }), roberts: () => ({ hair: 'long', hat: 'tricorn', pal: { q: '#2a1c20', Q: '#54404a' }, plume: '#e02c20' }),
  bellamy: () => ({ hair: 'short', tail: 'pony', ribbon: '#b82a22' }), blackbeard: () => ({ hair: 'long', beard: 'huge', hat: 'tricorn', fuse: true }),
  tied: () => ({ hair: 'short', tail: 'pony', ribbon: '#b82a22' }), longhair: () => ({ hair: 'long', tail: 'mane', band: true }), blond: () => ({ hair: 'long', beard: 'short', pal: { k: '#2a6ab8' } }),
  shingen: C => ({ face: false, hat: 'kabuto', tail: 'mane', pal: { r: C.mask || '#8a1414', h: '#d8d4c8', H: '#f8f4e8', j: '#9c94a0' } }), queen: () => ({ hair: 'long', tail: 'braid', circlet: '#ffd050' }),
  antlers: () => ({ face: false, hat: 'antlers', pal: { a: '#c8a878' } }),
  sanada: () => ({ face: false, hat: 'antlers', pal: { a: '#e8c050', m: '#9a1c1c', M: '#d8483a', n: '#5a0e12', N: '#380a0e', r: '#2a2026', z: '#17101a' } }),
  kenshin: () => ({ beard: 'stache', hat: 'cowl', pal: { h: '#241a18' } }), atsumori: () => ({ hair: 'short', knot: true, tail: 'pony', ribbon: '#e8c050', pal: { h: '#140e12' } }),
  musashi: () => ({ hair: 'wild', beard: 'short', pal: { h: '#241812' } }), goemon: () => ({ hair: 'wild', band: true, pal: { h: '#17101a' } }),
  ryoma: () => ({ hair: 'short', tail: 'pony', ribbon: '#e4dcc8', pal: { h: '#1c1412' } }), hijikata: () => ({ hair: 'swept', pal: { h: '#17121a' } }), hanzo: () => ({ face: false, hat: 'ninja', pal: { r: '#5a4a7a' } }),
  munenori: () => ({ hat: 'topknot', beard: 'stache', pal: { h: '#8a8690', r: '#3a6a9a' } }), jubei: () => ({ hat: 'topknot', patch: true, pal: { h: '#17121a', r: '#17121a', e: '#5a4a3a' } }),
  tesshu: () => ({ hair: 'crop', beard: 'huge', pal: { h: '#1a1418' } }), bokuden: () => ({ hair: 'long', beard: 'huge', pal: { h: '#d8d6e0', b: '#eceaf2' } }), banded: () => ({ hair: 'tuft', tail: 'braid', band: true, pal: { h: '#6a4020' } }),
  redhood: () => ({ hat: 'hood', pal: { e: '#4a1620', E: '#8a2c34', L: '#240a12', k: '#ff4a4a' } }),
  shavenhead: () => ({ hair: 0, pal: { h: '#1a1210' } }), handlebar: () => ({ hair: 'crop', beard: 'stache', pal: { h: '#1a1210', b: '#1a1210' } }), pompadour: () => ({ hair: 'slick', pal: { h: '#3a2414' } }),
  sleek: () => ({ hair: 'slick', pal: { h: '#120c0c', H: '#4a4048' } }), wrestler: () => ({ hair: 0, beard: 'stache', pal: { h: '#17100e', b: '#17100e' } }), pehlivan: () => ({ hair: 'crop', beard: 'big', pal: { h: '#17100e', b: '#17100e' } }), butcher: () => ({ hair: 'slick', beard: 'stache', pal: { h: '#2a1a12', b: '#2a1a12' } }),
  darkbeard: () => ({ hair: 'short', beard: 'short', pal: { h: '#1a1210', b: '#1a1210' } }), bandit: () => ({ hair: 'long', beard: 'stache', hat: 'furhat', pal: { h: '#17100e', b: '#17100e', f: '#6a5038', t: '#8a2a22' } }),
  ramses: () => ({ hat: 'khepresh', pal: { t: '#2458b8', T: '#5a94ec', y: '#163470', g: '#e8c050' } }), piye: () => ({ hat: 'kushcap', pal: { a: '#7a2c1e', A: '#b8583a', g: '#e8c050' } }),
  wig: () => ({ hair: 'wig', pal: { h: '#1a1418' } }), wigband: () => ({ hair: 'wig', circlet: '#ffd050', pal: { h: '#1a1418' } }), shaven: () => ({ hair: 'crop', circlet: '#c8503a', pal: { h: '#2a1a14' } }),
  skanderbeg: () => ({ beard: 'big', hat: 'goat', pal: { h: '#5a4a40', b: '#8a7a6c', m: '#c8ccd4', M: '#f4f6fa', n: '#7a808c', g: '#d8a440' } }), vlad: () => ({ hair: 'long', beard: 'stache', hat: 'pearlcap', pal: { h: '#2a1a14', r: '#b01c24', R: '#e8504a', z: '#6a0e16' } }),
  custom: (C, F) => { const a = F?.app || {}; return { hair: { KEL: 0, 'İBİK': 'tuft', UZUN: 'long' }[a.hair] ?? 'short', tail: a.hair === 'ÖRGÜ' ? 'braid' : 0, knot: a.hair === 'TOPUZ', beard: { KISA: 'short', UZUN: 'huge', BIYIK: 'stache' }[a.beard] || 0, scars: a.scars }; },
};
const HELMS = {
  bare: C => ({ hair: 'short', beard: C.beard ? 'short' : 0 }), murmillo: () => ({ face: false, hat: 'murmillo' }), thraex: () => ({ face: false, hat: 'thraex' }),
  viking: () => ({ beard: 'big', hat: 'viking' }), wolf: () => ({ beard: 'big', hat: 'wolf', paint: '#8a1414' }), kabuto: C => ({ face: false, hat: 'kabuto', pal: { r: C.mask || '#8a1414' } }),
  topknot: C => ({ hat: 'topknot', beard: C.beard ? 'short' : 0 }), greathelm: () => ({ face: false, hat: 'greathelm' }), bascinet: () => ({ face: false, hat: 'bascinet' }),
  alley: () => ({ hair: 'short', hat: 'bandana' }), boxing: () => ({ hair: 'crop' }), egypt: () => ({ hat: 'nemes', pal: { t: '#2a4a9a' } }), hellas: () => ({ hat: 'corinth' }),
  olympus: () => ({ hair: 'short', hat: 'laurel', pal: { h: '#d8c090' } }), ottoman: (C, F) => F?.kind === 'janissary' || !F ? { beard: 'stache', hat: 'bork', pal: { h: '#241610' } } : { beard: 'short', hat: 'sipahi', pal: { h: '#241610' } },
  steppe: () => ({ beard: 'stache', hat: 'steppe', pal: { h: '#17100e', f: '#8a6a48' } }), tilt: () => ({ face: false, hat: 'joust' }),
  plasma: (C, F) => F?.kind === 'plasmarogue' ? { hat: 'hood', pal: { e: '#2e2430', E: '#5a4458', L: '#17101a', k: '#ff4a4a' } } : { hair: 'short' },
  cyber: (C, F) => F?.kind === 'cybersamurai' ? { face: false, hat: 'cybersam' } : { hat: 'netrun', pal: { y: '#ffd84a' } },
  ninja: (C, F) => F?.kind === 'shinobi' ? { face: false, hat: 'ninja', pal: { r: C.cloth2 || '#8a1a22' } } : { face: false, hat: 'kabuto', pal: { r: '#7a1616' } },
  pirate: (C, F) => F?.kind === 'navyman' ? { hat: 'tricorne', pal: { q: '#1a2238', Q: '#3a4870' } } : { beard: 'short', hat: 'bandana', pal: { t: '#a82020', h: '#2a1a12' } },
};
export function makeFigure({ mix: mixRaw, WEAPONS, tick }) {
  const mm = new Map(), mix = (a, b, k) => { const q = a + b + k; let v = mm.get(q); if (v === undefined) { if (mm.size > 6000) mm.clear(); mm.set(q, v = mixRaw(a, b, k)); } return v; }; // aynı renk karışımı her karede yeniden hesaplanmaz
  const dk = new Map(), same = c => c, dark = c => { let v = dk.get(c); if (!v) dk.set(c, v = mixRaw(c, '#1a1020', .22)); return v; }; // arkada kalan uzuv koyu
  const pals = new WeakMap(), inkOf = C => { let m = pals.get(C); if (!m) pals.set(C, m = {}); return m; };
  const headOf = (F, C) => { const k = (F.look && HEADS[F.look] ? 'L' + F.look : 'H' + F.helm) + F.kind + (F.look === 'custom' ? JSON.stringify(F.app || 0) : ''), c = inkOf(C); return c[k] ||= (() => { const s = (F.look && HEADS[F.look] || HELMS[F.helm] || HELMS.bare)(C, F); return { ...s, ink: headPal(C, { ...(s.pal || {}), mix }) }; })(); };
  const fresh = F => F.look === 'custom' || !!F.app, SB = F => Math.max(F.swordBlood || 0, F.lost?.w || fresh(F) ? 0 : 4); // kendi savaşçın temiz başlar, dövüştükçe kanlanır
  const OPEN = new Set(['lion', 'wolf', 'viking', 'bandana', 'crown', 'laurel', 'tricorne', 'furhat']);
  const strand = (g, pts, w, c, l) => { for (let i = 1; i < pts.length; i++) bone(g, pts[i - 1], pts[i], [w, w], [l, c, c]); };
  const METAL = new Set(['murmillo', 'thraex', 'viking', 'kabuto', 'antlers', 'greathelm', 'bascinet', 'corinth', 'joust', 'sipahi', 'steppe', 'bork', 'goat', 'helmcap']);
  const hatOf = F => F.pal && headOf(F, F.pal).hat || null, metalHat = F => METAL.has(hatOf(F));
  // dövülmüş miğfer: hafif darbe çizik, ağır darbe göçük bırakır (F.hmHit); vuruş olmadıkça hazır harita kullanılır
  function battered(F, m) {
    const H = F.hmHit; if (!H?.length) return m; const K = F.hmMap; if (K && K.m === m && K.n === H.length) return K.map;
    const G = m.r.map(r => [...r]), put = (r, q, c) => { if (G[r]?.[q] !== undefined && G[r][q] !== '.') G[r][q] = c; };
    for (const h of H) { const r = R(1 + h.v * G.length * .5), row = G[r], a = row.findIndex(c => c !== '.'), b = row.findLastIndex(c => c !== '.'), q = R(a + 1 + h.u * Math.max(0, b - a - 3));
      if (h.heavy) { put(r, q, '1'); put(r, q + 1, '1'); put(r + 1, q, '1'); put(r + 1, q + 1, '2'); put(r + 2, q, '2'); } else for (let i = 0; i < 2; i++) put(r + i, q + h.d * i, '1'); }
    const map = { ...m, r: G.map(x => x.join('')) }; F.hmMap = { m, n: H.length, map }; return map;
  }
  // bare: true çıplak baş, 'hat' yalnız miğfer (yere düşen parça)
  function head(g, F, p, fw, u, C, sway = 0, bare = false) {
    const loose = bare === 'hat'; if (loose) bare = false;
    const s = bare ? (inkOf(C).bare ||= { hair: 'short', beard: C.beard ? 'short' : 0, ink: headPal(C, { mix }) }) : headOf(F, C), A = (a, b) => at(p, fw, u, a, b), I = s.ink;
    if (s.tail && !loose) { const w = sway * .7, h = I('h'), H = I('H'), j = I('j');
      if (s.tail === 'pony') { strand(g, [A(-4, 2), A(-7 - w * .5, 0), A(-8 - w, -5), A(-7 - w * 1.4, -9)], 3, h, H); if (s.ribbon) { g.set(R(A(-5, 2).x), R(A(-5, 2).y), s.ribbon); bone(g, A(-6, 3), A(-6, 0), [2, 2], [s.ribbon, s.ribbon, s.ribbon]); } }
      if (s.tail === 'braid') { let q = A(-4, 0); for (let i = 1; i < 7; i++) { const n = A(-5 - i * .3 - w * i * .16, -i * 2); bone(g, q, n, [3, 3], i % 2 ? [H, h, h] : [h, j, j]); q = n; } g.set(R(q.x), R(q.y), '#e0b040'); }
      if (s.tail === 'mane') bone(g, A(-3, 0), A(-5 - w, -14), [5, 6, 4], [H, h, j]); g.flat(); }
    if (s.plume) { const w = sway * .4; for (let i = 0; i < 9; i++) { const t = i / 8, q = A(-1 - t * 9 + w * t, 7 + Math.sin(t * 2.6) * 5); g.fillStyle = i % 2 ? mix(s.plume, '#2a0408', .35) : s.plume; g.fillRect(R(q.x), R(q.y) - 1, 2, 3 - (i > 6)); } }
    const beat = s.hat && F.hmHit?.length && METAL.has(s.hat), I2 = beat ? ch => ch === '1' ? mix(I('m') || '#8a8c98', '#1c1822', .62) : ch === '2' ? mix(I('m') || '#8a8c98', '#ffffff', .45) : I(ch) : I, hs = beat ? { ...s, hatMap: battered(F, HAT[s.hat]) } : s;
    // portredeki kişinin kafası (js/flesh.js). Yüzü kapatan oyun miğferi, portre de miğferli değilse eski haritasıyla kalır; açık başlık yüzün üstüne oturur
    if (!loose && F.app && FL.hasOwn(F) && (bare || s.face !== false)) { FL.head(g, '', p, fw, u, !F.dead && (F.state === 'windup' || F.state === 'active' || F.state === 'hit'), F); if (!bare && s.hat) { g.flat(); drawHead(g, { ...hs, face: false, hair: 0, beard: 0 }, p, fw, u, I2); FL.shade(g, { dome: 1 }); } return; }
    if (!loose && !F.app) { const id = faceId(F), hb = FL.hatted(id), roar = !F.dead && (F.state === 'windup' || F.state === 'active' || F.state === 'hit');
      if (FL.hasHead(id) && (bare || hb || s.face !== false)) { FL.head(g, bare && FL.hasHead(id + '_b') ? id + '_b' : id, p, fw, u, roar); if (bare) for (const [a, b, c] of [[1, 5, '#b3201c'], [1, 4, '#7a0f0f'], [2, 3, '#b3201c'], [2, 2, '#7a0f0f'], [-1, 5, '#7a0f0f']]) { const q = A(a, b); g.dot(R(q.x * 2), R(q.y * 2), c); g.dot(R(q.x * 2), R(q.y * 2) + 1, c); }
        else if (s.hat && !hb) { g.flat(); drawHead(g, { ...hs, face: false, hair: 0, beard: 0 }, p, fw, u, I2); FL.shade(g, { dome: 1 }); } else if (F.hmHit) for (const h of F.hmHit) for (let i = 0; i < (h.heavy ? 5 : 3); i++) { const q = A(-3 + h.u * 6 + h.d * i * .5, 7 - h.v * 3 - i * .5); g.dot(R(q.x * 2), R(q.y * 2), '#17131c'); g.dot(R(q.x * 2) + 1, R(q.y * 2), '#8a8c98'); }
        return; } }
    if (loose) { if (s.hat) { drawHead(g, { ...hs, face: false, hair: 0, beard: 0 }, p, fw, u, I2); FL.shade(g, { dome: 1 }); } return; }
    drawHead(g, hs, p, fw, u, I2); if (s.face === false) FL.shade(g, { dome: 1, gloss: 1 }); const P = (a, b, c) => { const q = A(a, b); g.set(R(q.x), R(q.y), c); };
    if (s.knot) for (const [a, b, k] of [[-1, 6, 'h'], [0, 6, 'h'], [-1, 7, 'H'], [0, 7, 'h'], [1, 7, 'j'], [0, 8, 'h']]) P(a, b, I(k));
    if (s.band) { for (let a = -4; a <= 3; a++) P(a, 3, a === 2 ? '#c42a22' : '#f4efe4'); }
    const open = !F.dead && (F.state === 'windup' || F.state === 'active' || F.state === 'hit' || F.state === 'idle' && (tick() + (F.x | 0)) % 190 < 34);
    if (s.face !== false && (!s.hat || OPEN.has(s.hat)) && !bare) { // sıkılmış dişler; saldırırken ağız açılır, bağırır
      for (const a of [0, 1, 2, 3, 4]) P(a, 2, a > 3 ? I('d') : '#1a0e12'); P(2, 1, '#fff0c8'); P(3, 1, '#17101a'); P(1, 1, '#17101a');
      // köşeleri aşağı inen ağız: kapalıyken tek sıra sıkılı diş, açılınca kükreme
      P(0, -3, '#2a0a0e'); P(4, -3, '#2a0a0e'); for (const a of [1, 2, 3]) P(a, -2, open ? '#e6d4b0' : '#2a0a0e');
      if (open) for (const a of [1, 2, 3]) { P(a, -3, a === 2 ? '#8a2020' : '#2a0a0e'); P(a, -4, '#d8c4a0'); } else { P(2, -3, '#d8c4a0'); P(3, -3, '#d8c4a0'); P(1, -3, '#2a0a0e'); P(0, -4, I('D')); }
      if (!s.paint) for (const [a, b] of [[-1, 1], [0, 0], [0, -1], [-1, -2]]) P(a, b, a ? '#8a2c26' : '#d8907c');
    }
    if (s.war) for (const [a, b] of [[-1, 1], [0, 1], [1, 0], [2, 0], [3, 0], [-1, 0], [0, 0]]) P(a, b, s.war);
    if (s.paint) { for (const a of [0, 1, 3]) P(a, 1, '#17101a'); P(1, 0, s.paint); P(1, -1, s.paint); P(3, 0, s.paint); P(2, 1, '#f4e8c0'); }
    if (s.patch) { for (let a = -4; a <= 4; a++) P(a, a > 1 ? 1 : 2, '#17101a'); P(2, 2, '#17101a'); P(3, 2, '#17101a'); P(2, 0, '#17101a'); P(3, 0, '#17101a'); }
    if (s.circlet) for (let a = -4; a <= 4; a++) P(a, 3, a === 2 ? '#3ac0b0' : a & 1 ? s.circlet : '#b87828');
    if (s.fuse) for (const a of [-3, 4]) { P(a, 1, (tick() >> 3) + a & 1 ? '#ffd060' : '#ff6a20'); P(a, 0, '#6a4a30'); }
    for (const sc of s.scars || []) if (sc === 'GÖZ') { for (let a = -4; a <= 4; a++) P(a, 2, '#17101a'); P(1, 1, '#17101a'); P(2, 1, '#17101a'); } else for (const [a, b] of { YANAK: [[0, -1], [1, -2], [2, -3]], KAŞ: [[1, 3], [2, 2]], BURUN: [[3, 0], [4, -1]], ÇENE: [[1, -4], [2, -4]] }[sc] || []) P(a, b, '#c8584a');
    if (bare) for (const [a, b, c] of [[1, 3, '#b3201c'], [1, 2, '#7a0f0f'], [0, 1, '#b3201c'], [2, 0, '#b3201c'], [0, -1, '#7a0f0f'], [1, -2, '#b3201c']]) P(a, b, c);
    if (F.dent) for (let i = 0; i <= F.dent; i++) { P(1 - i, 3 - i, '#221c26'); P(2 - i, 3 - i, '#221c26'); P(3, -i, i % 2 ? '#7a0f0f' : '#b3201c'); }
  }

  // ---------- gövde ve kumaş ----------
  const BODY = { hellas: ['cuirass', 'pteruges'], tilt: ['plate', 'surcoat'], steppe: ['lamellar', 'tunic'], egypt: ['egypt', 'kilt'], ottoman: ['frog', 'coat'], alley: ['strap', 0], olympus: ['toga', 'kilt'], boxing: ['bare', 'shorts'] };
  const dress = F => BODY[F.helm] || (F.kind === 'navyman' ? ['coat', 'coat'] : F.helm === 'cyber' ? ['neon', F.legs === 'hakama' ? 'hakama' : 0] : ({ bare: ['bare', F.legs === 'greave' ? 'loin' : F.legs === 'hakama' ? 'hakama' : 0], tunic: ['tunic', 'tunic'], mail: ['mail', 'surcoat'], armor: ['lacquer', 'kusazuri'], gi: ['gi', F.legs === 'hakama' ? 'hakama' : 'tunic'] })[F.body] || ['bare', 0]);
  const ink = C => { const m = inkOf(C); if (m.body) return m.body; const x = (c, k = .38) => mix(c, '#100810', k), l = (c, k = .32) => mix(c, '#fff0d4', k), leg = C.leg || C.cloth || '#444a5a', lq = C.lacquer || C.cloth || '#a82020', cl = C.cloth || '#8a3a2a', mt = C.metal || '#a8b0bc', sk = C.skin;
    const k = { s: sk, S: C.skinL || l(sk), d: C.skinD || x(sk), t: cl, T: C.clothL || l(cl), y: C.clothD || x(cl), g: C.gold || C.belt || '#d9a441', m: mt, M: C.metalL || l(mt, .5), n: C.metalD || x(mt), N: x(C.metalD || x(mt)), l: C.mail && C.mail !== '#888' ? C.mail : l(mt, .1), L: '#b9b2a4', e: '#f0ebdf', E: '#ffffff', a: C.leather || '#6a4024', v: C.leatherD || '#3e2414', o: lq, O: C.lacquerL || l(lq), x: C.lacquerD || x(lq), i: C.lace || '#3a5aa8', q: '#1b1721', Q: '#413a4c', I: C.legL || l(leg, .22), j: leg, u: '#2a6ab8', p: C.blade, P: l(C.blade || '#fff', .5), Y: l(C.gold || '#e0b040', .5) };
    k.G = l(k.g, .5); k.A = l(k.a, .28); k.U = C.legD || x(leg); k.J = leg; const f = ch => k[ch]; f.k = k; return m.body = f; };
  const over = (f, o) => ch => o[ch] ?? f(ch);
  function torso(g, F, J, C) { const [t] = dress(F), I = ink(C), base = V(J.hip.x, J.hip.y), lit = FL.ready() && g.k === 2, set = F.build?.set || 'm', bw = F.build?.wide || 1; FL.light(F.face || 1);
    if (lit && !F.headless) { const h = at(J.head, J.fw, J.u, -1.5, -1.5), n = at(J.neck, J.fw, J.u, 0, -2.5); FL.cloth(g, n, h, (t === 'bare' ? 25 : 17) * bw, 12 * bw, I('s'), { flesh: 1, dark: .3, face: F.face || 1 }); if (t !== 'bare') g.flat(); } // boyun: omuzdan kafaya
    if (lit && t === 'bare') FL.part(g, 'torso', J.neck, J.hip, I('s'), { wide: 1.1 * bw, set, face: F.face || 1 }); else stampMap(g, TORSO[t], base, J.fw, J.u, t === 'gi' ? over(I, { o: C.obi || I('a'), O: mix(C.obi || I('a'), '#fff', .3), x: mix(C.obi || I('a'), '#100810', .35) }) : I);
    if (lit && t !== 'bare') FL.relight(g, 'torso', J.neck, J.hip, { set, face: F.face || 1 });
    if (F.helm !== 'boxing' && !fresh(F)) { const B = (a, b, c) => { const q = at(J.hip, J.fw, J.u, a, b); if (lit) { const X = R(q.x * 2), Y = R(q.y * 2); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (i || j || c !== '#1a0c10') g.dot(X + i, Y + j, c); } else g.set(R(q.x), R(q.y), c); }, L = (c, ...l) => l.forEach(([a, b]) => B(a, b, c));
      if (t === 'bare') { // pençe izi, derin göğüs kesiği, dikişli karın yarası, kurumuş kan
        L('#7a1c1a', [-5, 17], [-4, 16], [-3, 15], [-2, 14], [-1, 13], [0, 12], [1, 11]); L('#f0b89c', [-5, 16], [-4, 15], [-3, 14], [-2, 13], [-1, 12], [0, 11]);
        L('#8a2620', [4, 17], [4, 16], [3, 15], [3, 14], [6, 16], [6, 15], [5, 14], [5, 13]); L('#6a1614', [-2, 7], [-1, 7], [0, 6], [1, 6], [2, 6]); L('#f0c0a4', [-1, 8], [1, 7], [-1, 6], [1, 5]);
        L('#a01a18', [-2, 12], [-2, 11], [-2, 10], [1, 10], [1, 9], [1, 8]); }
      else if (t === 'plate' || t === 'cuirass' || t === 'mail') { // ezik, çizik, sıçramış kan
        L('#17131c', [-3, 15], [-2, 14], [-1, 13], [0, 12], [3, 9], [4, 8], [-4, 6], [-3, 5]); L('#f4f6fa', [-3, 14], [-2, 13], [-1, 12], [3, 8]); L('#8a1414', [2, 15], [3, 14], [3, 13], [3, 12], [4, 13], [-1, 8], [-1, 7], [0, 6], [2, 5]); L('#5a0c0e', [2, 14], [4, 12], [3, 11], [-2, 7]); }
      else if (t === 'gi' || t === 'tunic' || t === 'lacquer' || t === 'lamellar') { L('#1a0c10', [-4, 14], [-3, 13], [-2, 12], [-1, 11], [0, 10]); L('#a01818', [-3, 12], [-2, 11], [-2, 10], [-1, 10], [-1, 9], [3, 14], [4, 13], [3, 12], [3, 7]); L('#5a0c0e', [-2, 9], [-1, 8], [4, 12], [3, 11]); }
    }
    if (F.tattoo && F.body === 'bare') for (const [a, b] of [[-2, 13], [-1, 12], [0, 13], [1, 12], [-2, 10], [-3, 11], [1, 9], [0, 10]]) { const q = at(J.hip, J.fw, J.u, a, b); g.set(R(q.x), R(q.y), '#2f4a80'); }
    if (t === 'mail' && F.emblem) { const c = F.emblem === 'cross' ? '#17131b' : '#f4f0e8', E = F.emblem === 'cross' ? [[0, 13], [1, 13], [0, 12], [1, 12], [-1, 11], [0, 11], [1, 11], [2, 11], [-1, 10], [0, 10], [1, 10], [2, 10], [0, 9], [1, 9], [0, 8], [1, 8], [0, 7], [1, 7]] : [[-2, 12], [2, 12], [-1, 11], [0, 12], [1, 11], [-2, 11], [2, 11], [0, 11], [0, 10], [1, 10], [-1, 10], [0, 9], [-1, 8], [1, 8]]; for (const [a, b] of E) { const q = at(J.hip, J.fw, J.u, a, b); g.set(R(q.x), R(q.y), c); } } }
  // savaşçının üstündeki ganimet ve iz: post, diş kolye, saplanmış ok, kopuk zincir
  const TUFT = [3, 5, 4, 6, 4, 5, 3, 6, 4, 5, 3];
  function trophy(g, F, J, C) {
    const U = (a, b) => at(J.neck, J.fw, J.u, a, b), S = (a, b, c) => { const q = U(a, b); g.set(R(q.x), R(q.y), c); };
    const pelt = F.look === 'pelt' ? ['#e8b468', '#b87a34', '#6e4218'] : F.helm === 'wolf' ? ['#a89c8a', '#6a6054', '#38302a'] : F.helm === 'viking' && F.cape ? ['#8a6a48', '#5a4028', '#2e1e12'] : null;
    if (pelt) for (let i = 3; i < 20; i++) { const a = i - 11, h = TUFT[i >> 1] + (a < -7 ? -2 : a > 3 ? -1 : 0), top = 1 - Math.max(0, Math.abs(a) - 3) * .5 | 0; for (let j = 0; j < h; j++) S(a, top - j, j === 0 ? pelt[0] : j >= h - 2 || (i + j) % 4 === 0 ? pelt[2] : (i + j) % 3 ? pelt[1] : pelt[0]); }
    if (F.look === 'pelt') for (const [x, y] of [[1, -4], [2, -5], [2, -6], [3, -7], [5, -4], [5, -5], [4, -6]]) { S(x, y, pelt[1]); S(x + 1, y, pelt[2]); }
    if (F.helm === 'wolf') for (const [x, y, c] of [[-3, -5, 0], [-1, -6, 1], [1, -7, 0], [3, -6, 1], [5, -5, 0]]) { S(x, y, '#3a2418'); S(x, y - 1, '#f4ecd8'); if (c) S(x, y - 2, '#d8c8a4'); }
    if (F.look === 'sanada' || F.helm === 'tilt' && F.weapon === 'mace') { for (let i = 0; i < 9; i++) S(-6 - i * .8, -3 + i * .7, i % 2 ? '#8a5a30' : '#c08a4c'); for (const [x, y] of [[-12, 3], [-13, 2], [-12, 5], [-14, 4]]) S(x, y, '#e8e0d0'); S(-6, -4, '#8f1414'); S(-6, -5, '#c0241e'); S(-7, -6, '#8f1414'); }
    if (F.helm === 'thraex') { const w = J.wh; for (let i = 0; i < 8; i++) { const x = R(w.x - J.fw.x * (3 + Math.sin(tick() * .07 + i * .3) * i * .25)), y = R(w.y + 2 + i); g.set(x + (i & 1), y, i % 2 ? '#d8dce4' : '#5a6070'); } }
    g.flat(); }
  function skirt(g, F, J, C) { const s = dress(F)[1], I = ink(C); if (!s) { const q = I; stampMap(g, BELT, J.hip, J.fw, J.u, q); return; }
    const sw = F.sway * .09, u = J.u.y < -.8 ? V(sw * (J.fw.x > 0 ? 1 : -1) * -1 + J.u.x * .35, -1) : J.u;
    const pal = s === 'hakama' ? over(I, { o: C.obi || I('a'), O: mix(C.obi || I('a'), '#fff', .3), x: mix(C.obi || I('a'), '#100810', .35), i: I('J'), u: I('U') }) : I;
    if (g.k === 2 && J.fk) { // etek iki bacakla birlikte açılır
      const f = J.fw.x * -J.u.y + J.fw.y * J.u.x >= 0 ? 1 : -1, dn = V(-u.x, -u.y), dir = (h, k) => { const l = Math.hypot(k.x - h.x, k.y - h.y) || 1, x = (k.x - h.x) / l, y = (k.y - h.y) / l, a = Math.atan2(x * dn.y - y * dn.x, x * dn.x + y * dn.y), b = Math.max(-1.15, Math.min(1.15, a)) * .92, c = Math.cos(b), e = Math.sin(b); return V(dn.x * c + dn.y * e, dn.y * c - dn.x * e); };
      let d0 = dir(J.hb, J.bk), d1 = dir(J.hf, J.fk); if ((d0.x * dn.y - d0.y * dn.x) * f > (d1.x * dn.y - d1.y * dn.x) * f) [d0, d1] = [d1, d0]; drape(g, SKIRT[s], J.hip, J.fw, J.u, pal, d0, d1, dn);
    } else stampMap(g, SKIRT[s], J.hip, J.fw, u, pal);
    FL.shade(g, { fold: 1 }); }
  const BELT = M(`
    ..aaaaaaa..
    .aAaaaGGaa.
    ..vvvvvvv..`, 5, 2);
  function cape(g, F, J, C) {
    if (!F.cape) return; const I = ink(C), c = C.cape || C.cloth, cl = C.capeL || mix(c, '#fff0d4', .25), cd = C.capeD || mix(c, '#100810', .4), sw = F.dead ? 0 : F.sway, n = at(J.neck, J.fw, J.u, -3, -1), e = at(J.hip, J.fw, J.u, -10 - sw * 1.8, -20), k = 40;
    if (F.bd?.rag || F.bd?.wake) e.y += (J.gy - 3 - e.y) * Math.min(1, Math.abs(J.u.x) * 1.4) * (F.bd.rag ? 1 : .6);   // yerdeyken pelerin havada durmaz, yere serilir
    const ch = F.wt?.cape && Math.abs(F.wt.cape[0].x - n.x) < 12 ? F.wt.cape : null, ox = ch ? n.x - ch[0].x : 0, oy = ch ? n.y - ch[0].y : 0;                // kumaş zinciri js/weight.js'ten; portrede ve menüde düz pelerin
    for (let i = 0; i <= k; i++) { const t = i / k, wave = ch || F.dead ? 0 : Math.sin(tick() * .09 - t * 4) * t * 1.6, w = R(7 + t * 7); let x = n.x + (e.x - n.x) * t - J.fw.x * wave, y = n.y + (e.y - n.y) * t, hor = Math.abs(e.y - n.y) < Math.abs(e.x - n.x);
      if (ch) { const q = t * (ch.length - 1), a = Math.min(ch.length - 2, q | 0), A = ch[a], B = ch[a + 1], z = q - a; x = A.x + (B.x - A.x) * z + ox * (1 - t); y = Math.min(J.gy ?? 1e9, A.y + (B.y - A.y) * z + oy * (1 - t)); hor = Math.abs(B.y - A.y) < Math.abs(B.x - A.x); }
      for (let j = 0; j < w; j++) { if (t > .78 && (j * 7 + 3) % 5 / 5 < (t - .78) * 4.2) continue; g.fillStyle = j === 0 ? cl : j === w - 1 ? cd : (j === R(w * .38) || j === R(w * .72)) ? cd : t > .93 ? (C.trim || cl) : c; if (hor) g.fillRect(R(x), R(y) + j - 2, 1, 1); else g.fillRect(R(x) + (j - (w >> 1)), R(y), 1, 1); }
      if (F.capeCross && t > .35 && t < .8) { g.fillStyle = '#17131b'; const m = Math.abs(t - .5) < .06 ? 2 : 0; if (!hor) g.fillRect(R(x) - m, R(y), 2 + m * 2, 1); } }
    if (F.fur) for (let i = 0; i < 14; i++) { const q = at(J.neck, J.fw, J.u, -8 + i * 1.1, -2 - (i % 3) - Math.abs(i - 7) * .35); g.fillStyle = i % 3 === 0 ? C.furL || cl : i % 3 === 1 ? C.fur || c : cd; g.fillRect(R(q.x), R(q.y) - 2, 2, 5); }
    FL.shade(g, { fold: 1, phase: tick() * .05 });
  }

  // ---------- bacak, kol, el ----------
  const FEET = {
    boot: M(`
      .AAa...
      .Aaaaa.
      .aaaaaa
      .vvvvvv`, 3, 2),
    sandal: M(`
      ..ss...
      .asasS.
      .sasasS
      .vvvvvv`, 3, 2),
    tabi: M(`
      ..ee...
      .eEeee.
      .eeeeLe
      .vvvvvv`, 3, 2),
    sabaton: M(`
      ..Mm...
      .MmMmn.
      .mMmnmn
      .NNNNNN`, 3, 2),
    shoe: M(`
      ..qq...
      .Qqqqq.
      .qeeqqq
      .eeeeee`, 3, 2),
  };
  // uyluk gövdenin altından çıkar: kasık çizgisi gövde ile uyluğun açıortayıdır
  const hipSeam = (J, h, k, back, same) => { if (back || !J.u || !J.neck) return null; const l = Math.hypot(k.x - h.x, k.y - h.y) || 1, x = (k.x - h.x) / l - J.u.x, y = (k.y - h.y) / l - J.u.y, m = Math.hypot(x, y); return m < .3 ? null : { x: h.x, y: h.y, nx: x / m, ny: y / m, lo: -4, hi: 5, r: 26, same }; };
  // omuz: kol ile göğüs aynı malzemedeyse omuz başı göğse karışır
  const armSeam = (sh, el, back, same) => { if (back || !same) return null; const l = Math.hypot(el.x - sh.x, el.y - sh.y) || 1; return { x: sh.x, y: sh.y, nx: (el.x - sh.x) / l, ny: (el.y - sh.y) / l, lo: -9, hi: 9, r: 24, same }; };
  function leg(g, F, hip, knee, foot, back, C, J, cut, tilt = 0) {
    const I = ink(C), k = I.k, L = F.legs, dim = back ? dark : same, tone = (a, b, c) => [dim(a), dim(b), dim(c)], skin = tone(k.S, k.s, k.d), mt = tone(k.M, k.m, k.n), cl = tone(k.I, k.J, k.U), box = F.helm === 'boxing' || F.helm === 'egypt' || F.helm === 'olympus';
    const wrapC = dim(C.wrap || k.L), wrapD = dim(C.wrapD || k.a);
    let up, lo, wu = [5, 5, 4], wl = [4, 4, 3], pu, pl, ft = 'boot';
    if (box) { up = skin; lo = skin; ft = F.helm === 'boxing' ? 'shoe' : 'sandal'; if (F.helm === 'boxing') pl = (i, j, n) => i > n * .62 ? (j ? dim('#e8e4dc') : dim('#ffffff')) : null; }
    else if (L === 'greave') { up = skin; lo = mt; ft = 'sandal'; pl = (i, j, n, w) => i < 2 ? dim(k.G) : i === n - 2 ? dim(k.g) : j === 1 && i > 3 && i < 7 ? dim(k.M) : null; }
    else if (L === 'mail') { up = tone(k.l, k.n, k.N); lo = mt; ft = 'sabaton'; pu = (i, j) => (i + j) % 2 ? dim(k.l) : dim(k.n); pl = (i, j, n) => i < 3 ? dim(j ? k.m : k.M) : i === 3 ? dim(k.N) : null; }
    else if (L === 'hakama') { up = cl; lo = cl; wu = [6, 7, 7]; wl = [7, 8, 7]; ft = 'tabi'; pu = (i, j, n, w) => j === 3 && i > 2 ? dim(k.U) : null; pl = (i, j, n, w) => i > n - 3 ? dim(k.e === 1 ? 0 : '#e4dfd2') && (i > n - 2 ? dim('#e4dfd2') : null) : j === 3 || j === 6 ? dim(k.U) : null; }
    else { up = cl; lo = cl; if (F.helm !== 'cyber' && F.kind !== 'navyman') pl = (i, j) => i > 2 ? (i + (j >> 1)) % 3 === 0 ? wrapD : wrapC : null; if (F.helm === 'cyber') pl = (i, j, n) => i === 3 || i === 7 ? dim(k.p) : null; if (F.kind === 'navyman') pl = (i, j) => i > 1 ? dim(j ? '#e8e4da' : '#ffffff') : null; }
    const cloth = L === 'hakama' && !box, fd = J.fw.x * -J.u.y + J.fw.y * J.u.x >= 0 ? 1 : -1, bare = up === skin;
    const lit = FL.ready() && g.k === 2, ws = F.face || 1, set = F.build?.set || 'm', bw = F.build?.wide || 1, kind = bare ? {} : L === 'greave' || L === 'mail' ? { gloss: 1 } : { fold: 1 };
    if (!cloth && lit) {
      const memo = (inkOf(C).cells ||= {}), oa = { set, memo, key: back ? 'lb' : 'lf', face: fd, pat: bare ? null : pu, cells: 7, wide: (bare ? 1.18 : 1.2) * bw, ...kind }, ob = { set, memo, key: back ? 'mb' : 'mf', face: fd, pat: pl, cells: 5, wide: (lo === skin ? 1.2 : 1.22) * bw, ...(lo === skin ? {} : kind) };
      if (cut) { FL.part(g, 'th', hip, knee, up[1], oa); g.flat(true, hipSeam(J, hip, knee, back, bare && dress(F)[0] === 'bare')); return; }
      FL.limb(g, 'th', 'sh', hip, knee, foot, up[1], lo[1], oa, ob);
    } else if (!cloth) { // kalçada kalın, dizde ince uyluk; geriye çıkan baldır, ince bilek
      if (bare && !pu) pu = (i, j, n, w) => i > 2 && i < n - 3 && j === (w >> 1) + 1 ? skin[2] : i > 1 && i < n * .6 && j === 2 ? skin[0] : null;
      bone(g, hip, knee, [9, 8, 5], up, pu); if (cut) { g.flat(); return; }
      const lx = foot.x - knee.x, ly = foot.y - knee.y, ll = Math.hypot(lx, ly) || 1, cf = V(knee.x + lx * .4 - Math.abs(ly) / ll * 1.3 * fd, knee.y + ly * .4 + lx / ll * fd);
      bone(g, knee, cf, [5, 7], lo, pl && ((i, j, n, w) => pl(i, j, n * 2.4, w))); const n1 = Math.max(Math.abs(R(cf.x) - R(knee.x)), Math.abs(R(cf.y) - R(knee.y))); bone(g, cf, foot, [7, 5, 4], lo, pl && ((i, j, n, w) => pl(i + n1, j, n + n1, w)));
      // diz kapağı: önde parlak, altında gölge
      const kx = R(knee.x) + (fd > 0 ? 0 : -1), ky = R(knee.y), cap = L === 'greave' && !box || L === 'mail' ? [dim(k.E), dim(k.m), dim(k.n)] : bare ? skin : [dim(mix(k.J, '#fff0d4', .3)), cl[1], cl[2]];
      for (const [x, y, c] of [[0, -2, 0], [1, -2, 1], [0, -1, 0], [1, -1, 0], [2, -1, 1], [0, 0, 1], [1, 0, 0], [2, 0, 1], [0, 1, 2], [1, 1, 1], [2, 1, 2], [-1, 2, 2], [0, 2, 2], [1, 2, 2]]) g.set(kx + x * fd, ky + y, cap[c]);
    } else if (lit) {
      FL.cloth(g, hip, knee, 17, 19, up[1], { face: fd, pleat: 3 }); if (cut) { g.flat(); return; }
      FL.cloth(g, knee, foot, 19, 25, lo[1], { face: fd, pleat: 4, phase: 2, ...(foot.y - knee.y > 6 ? { floor: R(foot.y), hem: '#d8d2c4' } : { floor: J.gy ?? 1e4, flush: 1 }) });
    } else { // hakama: uyluktan dökülen kumaş, dizde kırılır, bilekte genişler
      bone(g, hip, knee, [9, 9, 8], up, pu); if (cut) { g.flat(); return; }
      const dy = R(foot.y) - R(knee.y), dx = foot.x - knee.x;
      if (dy < 6) bone(g, knee, foot, [8, 9, 9], lo, pl); else for (let i = 0; i <= dy; i++) { const t = i / dy, W = R(8 + 3 * t), x = R(knee.x + dx * t) - (W >> 1), y = R(knee.y) + i; // paça yere paralel biter
        for (let j = 0; j < W; j++) { g.fillStyle = i > dy - 2 ? dim('#e4dfd2') : j === 0 ? lo[0] : j >= W - 2 || j === 3 || j === 6 ? lo[2] : lo[1]; g.fillRect(x + j, y, 1, 1); } }
      const kx = R(knee.x), ky = R(knee.y);
      for (const [x, y, c] of [[3, -2, 0], [4, -1, 0], [4, 0, 0], [3, 1, 2], [2, 2, 2], [1, 2, 2], [0, 3, 2], [-1, 3, 2], [-2, 2, 2]]) g.set(kx + x * fd, ky + y, up[c]);
    }
    let sx = knee.x - foot.x, sy = knee.y - foot.y, sl = Math.hypot(sx, sy) || 1, lift = J.gy != null && foot.y < J.gy - 3, f = J.fw.x * -J.u.y + J.fw.y * J.u.x >= 0 ? 1 : -1, su = (sy / sl > -.75 && lift && !tilt) || J.u.y > -.6 ? V(sx / sl, sy / sl) : V(0, -1), sf = V(-su.y * f, su.x * f);
    if (tilt && !cloth && su.y === -1) { const a = tilt * Math.PI / 180; su = V(Math.sin(a) * f, -Math.cos(a)); sf = V(-su.y * f, su.x * f); }
    stampMap(g, FEET[ft], foot, sf, su, ch => dim(I(ch)), { shear: false }); g.flat(true, lit ? hipSeam(J, hip, knee, back, bare && dress(F)[0] === 'bare') : null, lit);
  }
  function arm(g, F, sh, el, hand, back, C, big = 0) {
    const I = ink(C), k = I.k, dim = back ? dark : same, tone = (a, b, c) => [dim(a), dim(b), dim(c)], skin = tone(k.S, k.s, k.d), cl = tone(k.T, k.t, k.y), mt = tone(k.M, k.m, k.n), B = dress(F)[0], n1 = big > .6 ? 1 : 0;
    let up = skin, lo = skin, wu = [4 + n1, 4 + n1, 3 + n1], wl = [3 + n1, 4 + n1, 3 + n1], pu, pl;
    if (B === 'tunic' || B === 'strap' || B === 'lamellar') { up = cl; pu = (i, j, n) => i === n ? dim(k.g) : null; wu = [5, 5, 4]; if (B === 'lamellar') { pl = (i, j) => i > 2 ? dim(j ? k.a : k.A) : null; pu = (i, j, n) => i < 5 ? dim((i + j) % 2 ? k.M : k.n) : null; } else pl = (i, j, n) => i === 5 || i === 6 ? dim(k.g) : null; if (B === 'strap') { lo = cl; pl = (i, j, n) => i > 3 ? skin[Math.min(2, j)] : null; } }
    else if (B === 'mail' || B === 'plate') { up = tone(k.l, k.n, k.N); lo = mt; wu = [5, 5, 4]; pu = (i, j) => B === 'plate' && i < 4 ? dim(j < 2 ? k.M : k.m) : (i + j) % 2 ? dim(k.l) : dim(k.n); pl = (i, j) => i < 2 ? dim(k.M) : i === 2 ? dim(k.N) : null; }
    else if (B === 'lacquer') { up = tone(k.O, k.o, k.x); wu = [6, 6, 5]; pu = (i, j) => i === 2 || i === 5 ? dim(k.i) : i > 7 ? dim(k.q) : null; lo = tone(k.Q, k.q, '#0c0a10'); pl = (i, j) => (i === 3 || i === 6) && j ? dim(k.g) : null; }
    else if (B === 'gi') { up = cl; lo = cl; wu = [5, 6, 6]; wl = [6, 5, 3]; pl = (i, j) => i > 4 ? skin[Math.min(2, j)] : null; }
    else if (B === 'frog' || B === 'coat') { up = cl; lo = cl; wu = [5, 5, 4]; wl = [4, 4, 4]; pl = (i, j, n) => i > n - 4 && i < n - 1 ? dim(k.g) : null; pu = (i, j) => i < 2 && B === 'coat' ? dim(k.g) : null; }
    else if (B === 'neon') { up = tone(k.Q, k.q, '#0c0a10'); lo = mt; pu = (i, j) => j === 1 ? dim(k.p) : null; pl = (i, j) => i === 2 || i === 5 ? dim(k.P) : null; }
    else if (B === 'cuirass' || B === 'egypt' || B === 'toga') { pu = (i, j) => i === 5 ? dim(k.g) : null; pl = (i, j, n) => i > n - 4 && i < n ? dim(j ? k.g : k.G) : null; if (B === 'cuirass') pu = (i, j) => i < 3 ? dim(k.e) : null; }
    else if (B === 'bare' && F.manica && !back) { lo = tone(k.E, C.manica || k.L, C.manicaD || k.a); pl = (i, j) => i % 3 === 0 ? dim(C.manicaD || k.a) : null; }
    else if (B === 'bare' && F.helm === 'boxing') pl = (i, j, n) => i > n - 3 ? dim('#f0ece2') : null;
    if (F.tattoo && B === 'bare') pu = (i, j) => i % 3 === 1 && j === 1 ? dim('#2f4a80') : null;
    if (up === skin && !pu) pu = (i, j, n, w) => i === R(n * .38) && j > 0 && j < w - 1 ? skin[2] : i > n * .5 && i < n * .8 && j === (w >> 1) ? skin[0] : null; // omuz ile pazı arası çizgi, pazı parlaması
    if (lo === skin && !pl) pl = (i, j, n, w) => i > 1 && i < n * .6 && j === (w >> 1) ? skin[2] : null;
    const cl0 = B === 'gi' ? 1 : 2; if (FL.ready() && g.k === 2 && B !== 'gi') { const c = (el.x - sh.x) * (hand.y - sh.y) - (el.y - sh.y) * (hand.x - sh.x), fd = F.face || 1, set = F.build?.set || 'm', bw = F.build?.wide || 1, bu = up === skin, bl = lo === skin, mk = B === 'mail' || B === 'plate' || B === 'lacquer' || B === 'neon' ? { gloss: 1 } : { fold: 1 };
      const memo = inkOf(C).cells ||= {};
      // omuz başı göğüsle aynı renkteyse karışır: altındaki pikselin sıcaklığı kolun rengine yakın olmalı
      const bp = g.base[(R(sh.y * 2) - g.oy * 2 + 3) * g.fw + R(sh.x * 2) - g.ox * 2] | 0, cu = parseInt(up[1].slice(1, 7), 16), hue = Math.abs((bp & 255) - (bp >> 16 & 255) - (cu >> 16) + (cu & 255));
      const seam = armSeam(sh, el, back, hue < 60 && !['cuirass', 'egypt', 'toga', 'strap', 'plate'].includes(B));
      FL.limb(g, 'up', 'fo', sh, el, hand, up[1], lo[1], { set, memo, key: back ? 'ub' : 'uf', face: fd, pat: bu && !F.tattoo ? null : pu, cells: 5, wide: (bu ? 1.12 : 1.2) * (1 + big * .12) * bw, ...(bu ? {} : mk) }, { set, memo, key: back ? 'fb' : 'ff', face: fd, pat: bl ? (F.helm === 'boxing' ? pl : null) : pl, cells: 4, wide: (bl ? 1.12 : 1.16) * (1 + big * .12) * bw, ...(bl ? {} : mk) }); g.flat(true, seam, true); return; }
    if (FL.ready() && g.k === 2) { // gi: kol kumaşın içinden çıkar
      const fd = F.face || 1, m = mid(el, hand, .46); FL.part(g, 'fo', el, hand, skin[1], { face: fd, wide: 1.15 }); g.flat(); FL.cloth(g, el, m, 15, 17, up[1], { face: fd, phase: 1, open: 1 }); FL.cloth(g, sh, el, 15, 15, up[1], { face: fd }); g.flat(true, armSeam(sh, el, back, true), true); return; }
    bone(g, sh, el, [wu[0] + 3, wu[1] + 3, wu[2] + 2], up, pu); bone(g, el, hand, [wl[0] + 3, wl[1] + 2, wl[2] + (cl0 > 1 ? 1 : 0)], lo, pl); g.flat();
  }
  function fist(g, F, p, C, back, to) {
    const k = ink(C).k, B = dress(F)[0], c = F.iron ? ['#d8e4f0', '#8a94a4', '#4a5464'] : B === 'lacquer' || B === 'neon' ? [k.Q, k.q, '#0c0a10'] : B === 'mail' || B === 'plate' ? [k.M, k.m, k.n] : [k.S, k.s, k.d], x = R(p.x), y = R(p.y);
    if (F.weapon === 'glove') { if (back) glove(g, F, p, C); return; }
    if (to) { let dx = to.x - p.x, dy = to.y - p.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const f = F.face || 1, nx = -dy * f, ny = dx * f; // n: elin sırtından parmak uçlarına
      if (FL.ready() && g.k === 2) { FL.grip(g, p, dx, dy, nx, ny, c[1]); g.flat(); return; }
      for (let i = -4; i <= 4; i++) for (let j = -5; j <= 5; j++) { const u = i / 2, v = j / 2, X = p.x + dx * u + nx * v, Y = p.y + dy * u + ny * v; const row = Math.min(3, Math.floor(u + 2)), q = v < -1.4 ? 1 : v > 1.6 ? 2 : (row & 1) ? 1 : 0; g.set(R(X), R(Y), c[q]); }
      for (const u of [-1, 1]) g.set(R(p.x + dx * u + nx * 1.6), R(p.y + dy * u + ny * 1.6), mix(c[2], '#17101a', .4));      // parmak araları
      for (let v = -1; v <= 1; v++) g.set(R(p.x + dx * 2.6 + nx * v), R(p.y + dy * 2.6 + ny * v), v ? c[1] : c[0]);           // başparmak kabzanın üstünde
      g.flat(); return; }
    for (const [a, b, q] of [[-1, -1, 0], [0, -1, 0], [1, -1, 1], [2, -1, 1], [-1, 0, 0], [0, 0, 1], [1, 0, 1], [2, 0, 2], [-1, 1, 1], [0, 1, 1], [1, 1, 2], [2, 1, 2]]) g.set(x + a, y + b, c[q]); g.flat();
  }
  const stump = (g, p) => { const x = R(p.x), y = R(p.y); for (const [a, b, c] of [[-1, -1, '#8f1414'], [0, -1, '#d22a24'], [1, -1, '#8f1414'], [-2, 0, '#7a0f0f'], [-1, 0, '#d22a24'], [0, 0, '#f0e8d8'], [1, 0, '#d8ceb4'], [2, 0, '#7a0f0f'], [-1, 1, '#8f1414'], [0, 1, '#d22a24'], [1, 1, '#7a0f0f']]) g.set(x + a, y + b, c); };

  // ---------- kalkanlar ----------
  const SH = {
    scutum: M(`
      gGGGGGGg
      gTttttyg
      gTtgttyg
      gTttttyg
      gTggtgyg
      gTtgtgyg
      gTttgtyg
      gtgtgtyg
      gTtgtgyg
      gTgmMtyg
      gtmMMmyg
      gTmMmnyg
      gtgmntyg
      gTtgtgyg
      gTgtgtyg
      gttgttyg
      gTtgtgyg
      gTggtgyg
      gtttttyg
      gTtgttyg
      gttttyyg
      gggggggg`, 3.5, 10.5),
    parma: M(`
      gGGGGGg
      gTtttyg
      gTgtgyg
      gTtgtyg
      gtmMmyg
      gtMMmyg
      gtmmnyg
      gTtgtyg
      gTgtgyg
      gttttyg
      ggggggg`, 3, 5),
    round: M(`
      ...rrr...
      ..rTTer..
      .rTTeeer.
      .rTTeeer.
      rTTTeeeLr
      rTTteeeLr
      rTTteeeLr
      rTTteeeLr
      rTtmMmeLr
      rttMMmnLr
      reemmnTtr
      reeEnttyr
      reeettttr
      reeetttyr
      reeetttyr
      .reettyr.
      .reLttyr.
      ..rLtyr..
      ...rrr...`, 4, 9),
    heater: M(`
      rrrrrrrrr
      rTTttttyr
      rTTttttyr
      rTtttttyr
      rTtttttyr
      rTtttttyr
      rTtttttyr
      rTtttttyr
      rttttttyr
      rtttttyyr
      .rttttyr.
      .rttttyr.
      ..rttyr..
      ..rttyr..
      ...ryr...
      ....r....`, 4, 7),
    aspis: M(`
      ...ggg...
      ..gGMgg..
      .gGTTtgg.
      gGTTtttgg
      gTTTttttg
      gTTttttyg
      gTttgtttg
      gTtgGgtyg
      gTgGGGgyg
      gtgtGtgyg
      gttgtgtyg
      gttttttyg
      gttttttyg
      ggttttygg
      .ggttygg.
      ..ggggg..
      ...ggg...`, 4, 8),
    kalkan: M(`
      ...ggg...
      ..gTtyg..
      .gTtgtyg.
      .gTgttyg.
      gTtttgtyg
      gTgtttgyg
      gttgmgtyg
      gTtmMmtyg
      ggtMMmtgg
      gTtmmntyg
      gttgmgtyg
      gTgtttgyg
      gTttgttyg
      .gTgtgyg.
      .gtttyyg.
      ..gtyyg..
      ...ggg...`, 4, 8),
    egypt: M(`
      ..ggggg..
      .gTttTyg.
      gTvtTvtyg
      gTttTttyg
      gtTvttvyg
      gTttTttyg
      gTvtTvtyg
      gTttTttyg
      gtTvttvyg
      gTttTttyg
      gggGGGggg
      gTvtTvtyg
      gTttTttyg
      gtTvttvyg
      gTttTttyg
      gTvtTvtyg
      gTttTttyg
      ggggggggg`, 4, 9),
  };
  // yıpranmış kalkan: her blok haritaya çizik (q koyu yarık, Q taze yüz) ya da kenardan kopan parça olarak işlenir; F.shHit değişmedikçe hazır harita kullanılır
  function worn(F, m) {
    const H = F.shHit; if (!H?.length) return m; const K = F.shMap; if (K && K.m === m && K.n === H.length) return K.map;
    const G = m.r.map(r => [...r]), on = (r, q) => G[r]?.[q] !== undefined && G[r][q] !== '.', put = (r, q, c) => { if (on(r, q)) G[r][q] = c; };
    const small = G.length < 13; for (const h of small ? H.slice(0, 7) : H) {      // küçük kalkanda az ve kısa iz: biçimi okunur kalsın
      const r = R(h.v * (G.length - 1)), a = G[r].findIndex(c => c !== '.'), b = G[r].findLastIndex(c => c !== '.'); if (a < 0) continue; const q = R(a + 1 + h.u * (b - a - 2));
      if (h.blunt) { put(r, q, 'q'); put(r, q + 1, 'q'); put(r + 1, q, 'q'); put(r + 1, q + 1, 'Q'); put(r - 1, q, 'Q'); }
      else for (let i = 0, n = (h.heavy ? 6 : 4) - (small ? 2 : 0); i < n; i++) { const y = r + i - (n >> 1), x = q + h.d * R((i - n / 2) * .7); put(y, x, 'q'); if (i % 3) put(y, x + 1, 'Q'); }
      if (h.heavy) for (let i = -1; i < 2; i++) {      // ağır darbe kenardan lokma koparır
        const row = G[r + i]; if (!row) continue; const left = h.u < .5; let e = left ? row.findIndex(c => c !== '.') : row.findLastIndex(c => c !== '.'); if (e < 0) continue; const s = left ? 1 : -1;
        for (let k = i || small ? 1 : 2; k--; e += s) row[e] = '.'; if (on(r + i, e)) row[e] = 'Q';
      }
    }
    const map = { r: G.map(x => x.join('')), ax: m.ax, ay: m.ay }; F.shMap = { m, n: H.length, map }; return map;
  }
  function shield(g, F, c0, sf, su, C, type) {
    const I = ink(C), k = I.k, lv = { hellas: 'aspis', olympus: 'aspis', ottoman: 'kalkan', steppe: 'kalkan', egypt: 'egypt' }[F.helm], m = SH[type === 'none' ? 'parma' : lv || (F.look && /athena|ares/.test(F.look) ? 'aspis' : type)] || SH.round;
    const f = C.shield && C.shield !== '#888' ? C.shield : C.cloth, r = F.guardFlash ? '#fff6c0' : C.rim && C.rim !== '#888' ? C.rim : k.g, two = C.shield2, o = { t: f, T: mix(f, '#fff0d4', .26), y: mix(f, '#100810', .36), g: F.guardFlash ? '#fff6c0' : lv || type !== 'heater' ? C.rim && C.rim !== '#888' ? C.rim : k.g : r, r }; o.G = mix(o.g, '#fffbe0', .5); if (two) { o.e = two; o.L = mix(two, '#100810', .22); }
    const metal = m === SH.aspis || m === SH.kalkan; o.q = metal ? '#3a2418' : '#1e120e'; o.Q = metal ? '#fff2c8' : '#d8ac74';
    stampMap(g, worn(F, m), c0, sf, su, over(I, o));
    const S = (a, b) => at(c0, sf, su, a, b), P = (a, b, c) => { const q = S(a, b); g.set(R(q.x), R(q.y), c); };
    if (type === 'heater' && !lv) { const e = F.emblem === 'eagle' ? '#f4f0e8' : F.emblem === 'cross' ? '#17131b' : k.g; if (F.emblem === 'eagle') for (const [a, b] of [[0, 5], [1, 5], [-2, 4], [-1, 3], [0, 4], [0, 3], [1, 3], [2, 4], [-2, 3], [2, 3], [-2, 2], [2, 2], [0, 2], [-1, 1], [0, 1], [1, 1], [0, 0], [-1, -1], [1, -1]]) P(a, b, e); else { for (let b = 6; b > -7; b--) { P(0, b, e); P(1, b, e); } for (let a = -3; a <= 3; a++) { P(a, 2, e); P(a, 1, e); } } }
  }

  // ---------- silahlar: ışıklı kenar, orta, gölge; kabza ve siper ayrı kareler ----------
  // [kabza boyu, siper yarı eni, namlu boyu, kalınlık dizisi, eğri, uç tipi]
  const BLADES = {
    gladius: { h: 4, g: 2, n: 16, w: [4, 4, 3], pom: 1 }, longsword: { h: 6, g: 4, n: 20, w: [4, 3, 2], pom: 1, full: 1 }, vsword: { h: 4, g: 3, n: 19, w: [4, 4, 3], pom: 1, full: 1 }, arming: { h: 5, g: 4, n: 21, w: [4, 3, 2], pom: 1, full: 1 },
    xiphos: { h: 3, g: 3, n: 15, w: [3, 5, 2], pom: 1 }, katana: { h: 7, g: 2, n: 22, w: [3, 3, 2], bend: 1.6, wrap: 1 }, nodachi: { h: 10, g: 2, n: 29, w: [3, 3, 2], bend: 2.4, wrap: 1 }, ninjato: { h: 6, g: 2, n: 18, w: [3, 3, 2], wrap: 1 },
    monokatana: { h: 7, g: 2, n: 22, w: [3, 3, 2], bend: 1.4, wrap: 1, neon: 1 }, cutlass: { h: 5, g: 3, n: 19, w: [3, 4, 3], bend: 3, bow: 1 }, sabre: { h: 4, g: 3, n: 21, w: [3, 3, 2], bend: 4.5 }, kilij: { h: 4, g: 3, n: 23, w: [3, 3, 4], bend: 5 }, falchion: { h: 4, g: 3, n: 19, w: [3, 4, 5], bend: 1.5 },
    tanto: { h: 3, g: 1, n: 8, w: [2, 2, 1], wrap: 1 }, dagger: { h: 3, g: 2, n: 9, w: [2, 2, 1] }, vibroknife: { h: 3, g: 1, n: 12, w: [2, 3, 2], neon: 1 },
  };
  for (const b of Object.values(BLADES)) { b.n = R(b.n * 1.25); b.h += 1; b.w = b.w.map(x => x + (b.n > 20 && !b.wrap ? 1 : 0)); }
  const ENERGY = { plasmablade: [30, 0], plasmastaff: [26, 24] };
  function weapon(g, F, wh, md, tip, C) {
    const W = F.weapon, f = F.face || 1; let dx = md.x - wh.x, dy = md.y - wh.y; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    const nx = -dy, ny = dx, A = (k, m = 0) => V(wh.x + dx * k + nx * m, wh.y + dy * k + ny * m), k = ink(C).k, bl = C.blade || '#d8dee3', B = BLADES[W];
    const steel = ['#ffffff', bl, mix(bl, '#2a2c44', .42)];
    if (ENERGY[W]) { const [n, back] = ENERGY[W]; bone(g, A(-5), A(3), [3, 3], ['#c8d0dc', '#5a6074', '#22242e'], (i, j) => i % 3 === 1 ? '#17171f' : null); bone(g, A(2, -2), A(2, 2), [2, 2], ['#e8eef8', '#8a92a4', '#8a92a4']); g.flat(); const ray = (a, b) => bone(g, A(a), A(b), [3, 3], [C.blade, '#ffffff', C.blade]); ray(4, n); if (back) ray(-6, -back); g.flat(false); return; }
    if (F.look === 'shingen' && W === 'katana') { // gunbai: demir savaş yelpazesi, altın kenar, kızıl güneş
      bone(g, A(-6), A(8), [2, 2], ['#e8e0d0', '#5a1a1c', '#2a0c10'], i => i % 3 ? null : '#e8b850'); g.flat();
      const FW = [3, 5, 6, 7, 7, 7, 6, 5, 5, 6, 7, 7, 7, 6, 5, 3]; for (let j = 0; j < 32; j++) { const v = FW[j >> 1]; for (let q = -v * 2; q <= v * 2; q++) { const a = j / 2, b = q / 2, edge = Math.abs(q) > v * 2 - 2 || j < 2 || j > 29, sun = Math.hypot(a - 11, b) < 3.4; const p = A(8 + a, b); g.set(R(p.x), R(p.y), edge ? (b * f < 0 ? '#ffe490' : '#c08a30') : Math.abs(b) < .6 && !sun ? '#8a92a4' : sun ? '#d83a2a' : b * f < -2 ? '#4a4656' : '#2a2632'); } }
      const k0 = A(8, 0); g.set(R(k0.x), R(k0.y), '#ffe490'); for (let i = 0; i < SB(F); i++) { const p = A(12 + i * 2, (i % 3 - 1) * 3); g.set(R(p.x), R(p.y), i % 2 ? '#7a0f0f' : '#c0241e'); } g.flat(); return;
    }
    if (B) {
      const hc = B.wrap ? ['#e8e0d0', '#1c1820', '#0c0a10'] : [mix(C.hilt || k.a, '#ffe0b0', .3), C.hilt || k.a, k.v];
      bone(g, A(-B.h), A(0), [2, 2], hc, B.wrap ? (i, j) => (i + j) % 3 === 0 ? '#e8e0d0' : '#221c28' : (i) => i % 2 ? hc[1] : hc[2]);
      if (B.pom) { const q = A(-B.h - 1), x = R(q.x), y = R(q.y); g.fillStyle = k.g; g.fillRect(x - 1, y - 1, 3, 3); g.set(x - 1, y - 1, k.G); }
      if (B.bow) { bone(g, A(-4, -3 * f), A(1, -3 * f), [1, 1], [k.g, k.g, k.g]); }
      const bend = t => (B.bend || 0) * t * t * f; let p = A(2); const N = 6; g.flat();
      if (!B.bend) { const wm = B.w[1]; bone(g, p, A(B.n - 3), W === 'xiphos' ? [3, 5, 3] : [wm, wm, wm], steel, B.full ? (a, j, n, w) => j === 1 && a < n * .7 ? steel[2] : null : B.neon ? (a, j, n, w) => j === w - 1 ? C.blade : null : null); bone(g, A(B.n - 3), A(B.n - 1), [Math.max(1, wm - 1), Math.max(1, wm - 2)], steel); } else
      for (let i = 1; i <= N; i++) { const t = i / N, q = A(2 + (B.n - 2) * t, bend(t)), w0 = (i - 1) / N, wt = s => s < .5 ? B.w[0] + (B.w[1] - B.w[0]) * s * 2 : B.w[1] + (B.w[2] - B.w[1]) * (s * 2 - 1); bone(g, p, q, [wt(w0), i === N ? Math.max(1, wt(t) - 1) : wt(t)], steel, B.full && i < N ? (a, j, n, w) => w > 2 && j === 1 ? steel[2] : null : B.neon ? (a, j, n, w) => j === w - 1 ? C.blade : j === 0 ? '#e8ecf8' : '#8a90a8' : null); p = q; }
      const q = A(B.n + 1, bend(1)); g.set(R(q.x), R(q.y), '#ffffff'); g.flat();
      bone(g, A(1, -B.g), A(1, B.g), [2, 2], [k.G, k.g, k.g]);
      for (let i = 0, n = SB(F) ? Math.min(12, SB(F) * 2 + 2) : 0; i < n; i++) { const t = .97 - i * .055, m = [1, 1, 0, 1, 1, 0, -1, 1, 1, 0, 1, 1][i], z = A(2 + (B.n - 2) * t, bend(t) + m * f), c = ['#c0241e', '#8f1414', '#a81a18', '#6a0c10'][i & 3]; g.set(R(z.x), R(z.y), c); if (i % 4 < 2) g.set(R(z.x + nx * f), R(z.y + ny * f), '#8f1414'); }
      g.flat(); return;
    }
    if (W === 'sica') { bone(g, A(-3), A(0), [2, 2], [k.A, k.a, k.v]); bone(g, A(2), md, [3, 3], steel); bone(g, md, tip, [3, 2], steel); g.set(R(tip.x), R(tip.y), '#ffffff'); for (let i = 1; i < 8; i++) { const t = i / 9, x = tip.x + (md.x - tip.x) * t, y = tip.y + (md.y - tip.y) * t; g.set(R(x), R(y), i % 3 ? '#a81a18' : '#6a0c10'); if (i < 4) g.set(R(x - f), R(y), '#8f1414'); } g.flat(); bone(g, A(1, -2), A(1, 2), [2, 2], [k.G, k.g, k.g]); g.flat(); return; }
    if (W === 'axe') { bone(g, A(-5), tip, [2, 2], [C.haftL || k.A, C.haft || k.a, k.v]); g.flat(); const e = (a, b) => V(tip.x + dx * a + nx * f * b, tip.y + dy * a + ny * f * b); for (let b = -1; b <= 7; b++) { const s = b < 2 ? 1.5 : 1.5 + (b - 2) * .75; bone(g, e(1.2 + s * .5, b), e(-1.2 - s, b), [2, 2], b > 5 ? ['#ffffff', '#ffffff', '#ffffff'] : b < 1 ? [steel[2], steel[2], steel[2]] : [bl, bl, steel[2]]); } for (let i = 0; i < SB(F); i++) { const q = e(1 - i, 6 - (i % 2)); g.set(R(q.x), R(q.y), i % 2 ? '#7a0f0f' : '#c0241e'); } g.flat(); return; }
    if (W === 'glove' || W === 'fist') { if (W === 'glove') glove(g, F, A(1), C); return; }
    WEAPONS[W]?.draw?.(g, A, C, F); g.flat();
  }
  function glove(g, F, q, C) { const f = F.face || 1, c = C.glove || '#b01e1e', x = R(q.x), y = R(q.y), l = mix(c, '#ffd8c0', .5), d = mix(c, '#14060c', .45); ['.lcc.', 'lLlccd', 'lcccccd', 'cccccdd', '.ccddd', '.eee..'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.set(x - 3 + (f > 0 ? i : 6 - i), y - 3 + j, { l, L: '#ffffff', c, d, e: '#f4ece0' }[ch]))); g.flat();
  }
  // ışın kılıcının tuvaldeki ışıması: kare basamaklı üç halka, titrek uç, yere vuran ışık
  function glow(ctx, F, J, gy) {
    const e = ENERGY[F.weapon], neon = BLADES[F.weapon]?.neon; if (F.noWeapon || F.lost?.w || !(e || neon)) return; const C = F.pal, hot = F.state === 'active' || F.state === 'windup', t = tick(), fl = [0, .05, .02, .08][t >> 1 & 3];
    const wh = J.wh, md = J.mid, dl = Math.hypot(md.x - wh.x, md.y - wh.y) || 1, dx = (md.x - wh.x) / dl, dy = (md.y - wh.y) / dl, n = e ? e[0] : BLADES[F.weapon].n, steep = Math.abs(dy) >= Math.abs(dx);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = C.blade;
    const run = (a, b) => { for (const [w, al] of e ? [[13, .07], [9, .13], [5, .3]] : [[7, .08], [3, .2]]) { ctx.globalAlpha = al * (hot ? 1.5 : 1) + fl * .4; const N = Math.abs(b - a) * Math.max(Math.abs(dx), Math.abs(dy)); for (let i = -2; i <= N + 2; i++) { const s = a + (b - a) * i / N, x = R(wh.x + dx * s), y = R(wh.y + dy * s), q = i < 0 || i > N ? w - 4 : w; if (q > 0) steep ? ctx.fillRect(x - (q >> 1), y, q, 1) : ctx.fillRect(x, y - (q >> 1), 1, q); } } };
    run(4, n); if (e?.[1]) run(-6, -e[1]);
    if (e) { const mx = R(wh.x + dx * n * .6); for (let i = 0; i < 4; i++) { ctx.globalAlpha = .1 + fl; const w = 44 - i * 10; ctx.fillRect(mx - (w >> 1), gy + 1 + i, w, 1); } for (let i = 0; i < 2; i++) { const s = 6 + ((t * 1.7 + i * 17) % (n - 6)), m = Math.sin(t * .9 + i * 3) * 4; ctx.globalAlpha = .9; ctx.fillStyle = '#ffffff'; ctx.fillRect(R(wh.x + dx * s - dy * m), R(wh.y + dy * s + dx * m), 1, 1); } }
    ctx.restore();
  }
  // kesik boyun: düz omuz çizgisi, ortada kısa kütük ve omurga, göğse süzülen kan
  const NECK = ['...rRwRr...', '..zrrrrrz..', 'zzzrRrRrzzz', '.z.r.r..z.z', '...z.r..z..', '.....z.....'];
  const neck = (g, J, C, t) => { const l = Math.hypot(J.u.x, J.u.y) || 1, u = { x: J.u.x / l, y: J.u.y / l }, k = J.fw.x * -u.y + J.fw.y * u.x >= 0 ? 1 : -1, s = { x: -u.y * k, y: u.x * k }, P = { r: '#a3141c', R: '#d22a24', w: '#f0e4d0', z: '#6a0c10' };
    NECK.forEach((row, j) => [...row].forEach((c, i) => { if (P[c] && (j < 5 || t >> 4 & 1)) g.set(R(J.neck.x + s.x * (i - 5) - u.x * (j + 2)), R(J.neck.y + s.y * (i - 5) - u.y * (j + 2)), P[c]); })); };
  return { hatOf, metalHat, neck, head, torso, trophy, skirt, cape, leg, arm, fist, stump, shield, weapon, glow, ENERGY };
}
