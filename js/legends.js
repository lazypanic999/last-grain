// Ares'in Kum Saati: hikâye, kültüre özgü savaşçı havuzları, yeni silahlar ve kafa görünümleri.
// Her diyarın havuzundaki savaşçılar mevcut sınıfların hareket setini (base) kullanır; silah, kalkan,
// kask, renk ve istatistikleri kendilerine aittir. Böylece her düelloda başka bir beden ve silah gelir.

const WOOD = '#7b4a2a', WOODL = '#b07a42', OUTC = '#140c10';

export function legendKit({ dot, seg, limb, poly, polyOut }) {
  const side = F => (F && F.face) || 1;
  const shaft = (g, A, a, b) => { limb(g, A(a), A(b), 2, WOOD); seg(g, A(a + 1, 1), A(b - 1, 1), 1, WOODL); };

  // ---------------- silahlar ----------------
  const WEAPONS = {
    hasta: { mid: 22, tip: 40, reach: 58, shaft: true, draw(g, A, C) {
      shaft(g, A, -12, 34); polyOut(g, [A(32), A(36, 2), A(42), A(36, -2)], C.blade); seg(g, A(33), A(40), 1, '#ffffff'); } },
    trident: { mid: 22, tip: 41, reach: 57, shaft: true, draw(g, A, C) {
      shaft(g, A, -12, 33); seg(g, A(33, -4), A(33, 4), 2, OUTC); seg(g, A(33, -4), A(33, 4), 1, C.gold || C.blade);
      for (const m of [-4, 0, 4]) { seg(g, A(33, m), A(m ? 40 : 43, m), 1, C.blade); seg(g, A(m ? 40 : 43, m), A(m ? 38 : 41, m + (m ? -Math.sign(m) : 1)), 1, '#ffffff'); } } },
    bident: { mid: 22, tip: 40, reach: 56, shaft: true, draw(g, A, C) {
      limb(g, A(-12), A(33), 2, '#2a2230'); seg(g, A(33, -3), A(33, 3), 2, '#4a3a58');
      for (const m of [-3, 3]) { seg(g, A(33, m), A(41, m), 1, '#9a8cb8'); seg(g, A(41, m), A(39, m - Math.sign(m)), 1, '#d8ccff'); } } },
    vspear: { mid: 22, tip: 40, reach: 56, shaft: true, draw(g, A, C) {
      shaft(g, A, -11, 33); polyOut(g, [A(31), A(35, 3), A(42), A(35, -3)], C.blade); seg(g, A(32), A(39), 1, C.bladeD); } },
    yari: { mid: 24, tip: 44, reach: 60, shaft: true, draw(g, A, C) {
      limb(g, A(-12), A(35), 2, '#3a2418'); seg(g, A(-10, 1), A(34, 1), 1, '#6a3a22');
      polyOut(g, [A(34, -1), A(45), A(34, 1)], C.blade); seg(g, A(35), A(43), 1, '#ffffff'); seg(g, A(31, -2), A(31, 2), 2, C.gold); } },
    jida: { mid: 24, tip: 44, reach: 60, shaft: true, draw(g, A, C) {
      shaft(g, A, -12, 35); polyOut(g, [A(34, -1), A(37, 2), A(45), A(37, -2)], C.blade);
      for (let i = 0; i < 4; i++) seg(g, A(32, -1 + i * 0.7), A(27 - i, -2 + i * 1.3), 1, i % 2 ? '#b02a22' : '#e04a32'); } },
    naginata: { mid: 20, tip: 40, reach: 55, draw(g, A, C, F) {
      const s = side(F); limb(g, A(-12), A(27), 2, '#2a1a14'); seg(g, A(-10, 1), A(26, 1), 1, '#5a3424'); dot(g, A(27).x, A(27).y, 3, C.gold);
      polyOut(g, [A(27, -1 * s), A(38, 0), A(44, 4 * s), A(37, 3 * s), A(27, 1 * s)], C.blade); seg(g, A(29), A(39, 1 * s), 1, '#ffffff'); } },
    nodachi: { mid: 14, tip: 28, reach: 48, draw(g, A, C) {
      limb(g, A(-9), A(0), 2, '#141014'); for (let k = -8; k < 0; k += 2) { const q = A(k); g.fillStyle = '#e8e0d0'; g.fillRect(Math.round(q.x), Math.round(q.y), 1, 1); }
      dot(g, A(1).x, A(1).y, 4, OUTC); dot(g, A(1).x, A(1).y, 2, C.gold);
      limb(g, A(2), A(20, 0.6), 2, C.blade); limb(g, A(20, 0.6), A(29, 1.5), 1, C.blade); seg(g, A(3, 0.5), A(27, 1.2), 1, '#ffffff'); } },
    vsword: { mid: 10, tip: 19, reach: 40, draw(g, A, C) {
      limb(g, A(-4), A(0), 2, C.hilt || '#3a2414'); dot(g, A(-5).x, A(-5).y, 4, OUTC); dot(g, A(-5).x, A(-5).y, 2, C.gold);
      seg(g, A(1, 3), A(1, -3), 2, OUTC); seg(g, A(1, 2.5), A(1, -2.5), 1, C.gold);
      limb(g, A(2), A(19), 3, C.blade); seg(g, A(3), A(17), 1, C.bladeD); seg(g, A(3, -1), A(18, -0.5), 1, '#ffffff'); } },
    daneaxe: { mid: 16, tip: 30, reach: 48, draw(g, A, C, F) {
      const s = side(F); shaft(g, A, -14, 30);
      polyOut(g, [A(23, 0), A(24, 5 * s), A(31, 10 * s), A(33, 3 * s), A(30, 0)], C.blade); seg(g, A(31, 9 * s), A(32.5, 3 * s), 1, '#ffffff'); } },
    mace: { mid: 9, tip: 16, reach: 34, draw(g, A, C) {
      limb(g, A(-3), A(13), 2, C.metalD || '#555'); seg(g, A(-2, 1), A(12, 1), 1, C.metal);
      const h = A(16); dot(g, h.x, h.y, 9, OUTC); dot(g, h.x, h.y, 7, C.metal); dot(g, h.x - 1, h.y - 1, 3, C.metalL || '#fff');
      for (const m of [-4, 4]) seg(g, A(14, m), A(18, m), 1, C.metalD || '#444'); } },
    poleaxe: { mid: 18, tip: 34, reach: 50, draw(g, A, C, F) {
      const s = side(F); shaft(g, A, -14, 30);
      polyOut(g, [A(25, 0), A(25, 5 * s), A(31, 7 * s), A(31, 0)], C.blade); polyOut(g, [A(26, 0), A(26, -3 * s), A(29, -4 * s), A(29, 0)], C.metal);
      seg(g, A(30), A(37), 2, C.blade); seg(g, A(31), A(36), 1, '#ffffff'); } },
    falchion: { mid: 10, tip: 19, reach: 38, curve: 10, draw(g, A, C, F) {
      const s = side(F); limb(g, A(-4), A(0), 2, C.hilt || '#3a2414'); seg(g, A(1, 3), A(1, -3), 2, OUTC); seg(g, A(1, 2.5), A(1, -2.5), 1, C.metal);
      polyOut(g, [A(2, -1 * s), A(15, -1.5 * s), A(21, 1 * s), A(17, 3.5 * s), A(2, 1.5 * s)], C.blade); seg(g, A(3, -0.5 * s), A(17, -0.5 * s), 1, '#ffffff'); } },
    kopis: { mid: 9, tip: 16, reach: 36, curve: 20, draw(g, A, C, F) {
      const s = side(F); limb(g, A(-3), A(0), 2, C.gold);
      polyOut(g, [A(1, 1 * s), A(8, -1 * s), A(15, 0), A(18, 3 * s), A(10, 3 * s), A(1, 2 * s)], C.blade); seg(g, A(2, 1 * s), A(14, 0), 1, '#ffffff'); } },
    sefax: { mid: 9, tip: 17, reach: 35, draw(g, A, C, F) {
      const s = side(F); limb(g, A(-4), A(17), 2, WOOD);
      polyOut(g, [A(11, 0), A(9, 5 * s), A(13, 9 * s), A(19, 9 * s), A(21, 5 * s), A(17, 0)], C.gold); seg(g, A(10, 7 * s), A(20, 7 * s), 1, '#fff2b0'); } },
    kilij: { mid: 11, tip: 21, reach: 42, curve: 25, draw(g, A, C, F) {
      const f = side(F); limb(g, A(-4), A(0), 2, '#2a1a12'); seg(g, A(0, -3), A(0, 3), 2, C.gold);
      polyOut(g, [A(1, -1), A(14, -1), A(19, 1 * f), A(24, 4 * f), A(18, 3.5 * f), A(12, 2 * f), A(1, 1)], C.blade); seg(g, A(3), A(18, 1 * f), 1, '#ffffff'); } },
    teber: { mid: 14, tip: 24, reach: 44, draw(g, A, C, F) {
      const s = side(F); shaft(g, A, -10, 25);
      polyOut(g, [A(19, 0), A(17, 4 * s), A(20, 9 * s), A(26, 8 * s), A(25, 2 * s), A(23, 0)], C.blade); seg(g, A(20, 8 * s), A(25, 7 * s), 1, '#ffffff'); } },
    hammer: { mid: 10, tip: 18, reach: 36, draw(g, A, C) {
      limb(g, A(-4), A(15), 2, WOOD); polyOut(g, [A(14, -5), A(21, -5), A(21, 5), A(14, 5)], '#4a4452'); seg(g, A(15, -4), A(15, 4), 1, '#8a8296');
      seg(g, A(21, -4), A(21, 4), 1, '#ff9a3a'); } },
    keraunos: { mid: 16, tip: 30, reach: 48, draw(g, A) {
      const pts = [A(-6, 0), A(2, 2), A(8, -2), A(15, 3), A(21, -2), A(27, 2), A(32, 0)];
      g.save(); g.globalAlpha = 0.35; for (const p of pts) dot(g, p.x, p.y, 9, '#9fd0ff'); g.restore();
      for (let i = 1; i < pts.length; i++) seg(g, pts[i - 1], pts[i], 3, '#ffd84a');
      for (let i = 1; i < pts.length; i++) seg(g, pts[i - 1], pts[i], 1, '#ffffff'); } },
    harpe: { mid: 10, tip: 18, reach: 38, curve: 20, draw(g, A, C, F) {
      const s = side(F); limb(g, A(-4), A(0), 2, C.gold);
      limb(g, A(1), A(15), 2, C.blade); polyOut(g, [A(13, 0), A(15, -4 * s), A(19, -5 * s), A(18, -3 * s), A(16, 0)], C.blade); seg(g, A(2, -0.5), A(14, -0.5), 1, '#ffffff'); } },
    glove: { mid: 2, tip: 5, reach: 28, free: true, draw(g, A, C) {
      const p = A(2); dot(g, p.x, p.y, 9, OUTC); dot(g, p.x, p.y, 7, C.glove || '#b01e1e'); dot(g, p.x - 1, p.y - 1, 3, C.gloveL || '#ff6a5a');
      seg(g, A(-2, -2), A(-2, 2), 2, '#f4ece0'); } },
  };

  // ---------------- kafa görünümleri ----------------
  const head = (g, p, C, A, hair, beard) => {
    dot(g, p.x, p.y, 11, OUTC); dot(g, p.x, p.y, 9, C.skin);
    if (hair) dot(g, A(-1.5, 1.5).x, A(-1.5, 1.5).y, 7, hair);
    if (beard) for (const [a, b, d] of [[1, -3, 4], [3, -4, 4], [1, -5, 3], [2, -6, 2]]) dot(g, A(a, b).x, A(a, b).y, d, beard);
    const e = A(2.5, 0.5); g.fillStyle = '#140c08'; g.fillRect(Math.round(e.x), Math.round(e.y), 1, 1);
  };
  const crest = (g, A, c, big) => { for (let i = 0; i < (big ? 9 : 6); i++) { const t = i / (big ? 8 : 5); dot(g, A(-6 + t * 10, 5 + Math.sin(t * 3.1) * (big ? 5 : 3)).x, A(-6 + t * 10, 5 + Math.sin(t * 3.1) * (big ? 5 : 3)).y, big ? 4 : 3, c); } };
  const corinth = (g, p, C, A, metal, plume, big) => {
    crest(g, A, plume, big);
    polyOut(g, [A(-6, 4), A(3, 6), A(6, 2), A(5, -3), A(2, -6), A(-1, -4), A(-6, -3)], metal);
    seg(g, A(1, 0.5), A(5, 0.5), 1, '#1a1010'); seg(g, A(2, 0), A(2, -5), 1, '#1a1010');
    seg(g, A(-5, 3), A(2, 5), 1, '#fff2c8');
  };
  const LOOKS = {
    hair(g, p, C, A) { head(g, p, C, A, C.hair || '#2a1a12', C.beard); },
    laurel(g, p, C, A) { head(g, p, C, A, C.hair || '#3a2414'); for (let i = 0; i < 6; i++) dot(g, A(-4 + i * 1.4, 3.6 - Math.abs(i - 2.5) * 0.3).x, A(-4 + i * 1.4, 3.6).y, 3, i % 2 ? '#6a9a38' : '#d4b040'); },
    pelt(g, p, C, A) {
      head(g, p, C, A, '#2a1a12', '#3a2414');
      polyOut(g, [A(-8, -6), A(-8, 4), A(-3, 8), A(4, 7), A(6, 3), A(3, 4), A(-2, 3), A(-4, -2)], '#c89a4a');
      dot(g, A(4, 7).x, A(4, 7).y, 3, '#7a5222'); dot(g, A(-6, -4).x, A(-6, -4).y, 4, '#a07432'); seg(g, A(-1, 6), A(3, 6), 1, '#f0d090');
    },
    corinth(g, p, C, A) { head(g, p, C, A); corinth(g, p, C, A, C.metal, C.crest || '#b02a22'); },
    athena(g, p, C, A) { head(g, p, C, A, '#3a2414'); corinth(g, p, C, A, '#e8c050', '#2a5aa8', true); },
    ares(g, p, C, A) { head(g, p, C, A, '#140c0c', '#2a1410'); corinth(g, p, C, A, '#a8582a', '#d21e1a', true); },
    hades(g, p, C, A) { head(g, p, C, A, '#0c0810', '#1c1420'); corinth(g, p, C, A, '#2a2232', '#0c0810', true); dot(g, A(3, 0.5).x, A(3, 0.5).y, 2, '#9a6cff'); },
    zeus(g, p, C, A) {
      head(g, p, C, A, '#e8e8f0'); for (const [a, b, d] of [[1, -3, 5], [3, -5, 5], [1, -6, 4], [2, -8, 3], [-1, -4, 4]]) dot(g, A(a, b).x, A(a, b).y, d, '#f4f4fa');
      for (let i = 0; i < 6; i++) dot(g, A(-4 + i * 1.4, 4).x, A(-4 + i * 1.4, 4).y, 3, '#ffd84a');
      const e = A(2.5, 0.5); g.fillStyle = '#4ab0ff'; g.fillRect(Math.round(e.x), Math.round(e.y), 1, 1);
    },
    poseidon(g, p, C, A) {
      head(g, p, C, A, '#1e5a5a', '#2a7a72'); for (const m of [-3, 0, 3]) seg(g, A(-1 + m * 0.6, 4), A(-1 + m * 0.6, 8), 1, '#ffd84a');
      seg(g, A(-4, 4), A(3, 4), 2, '#e8b830');
    },
    hephaistos(g, p, C, A) {
      head(g, p, C, A, null, '#2a1a12'); for (const [a, b, d] of [[2, -6, 4], [0, -7, 4]]) dot(g, A(a, b).x, A(a, b).y, d, '#2a1a12');
      polyOut(g, [A(-5, 2), A(-4, 6), A(3, 6), A(4, 3)], '#6a4024');
    },
    nemes(g, p, C, A) {
      head(g, p, C, A); polyOut(g, [A(-7, -8), A(-6, 5), A(1, 6), A(4, 3), A(-1, 2), A(-3, -8)], '#e8c050');
      for (let i = 0; i < 4; i++) seg(g, A(-6 + i * 0.3, 4 - i * 3), A(-1 - i * 0.6, 5 - i * 3), 1, '#2a4a9a');
    },
    jingasa(g, p, C, A) { head(g, p, C, A, '#141014'); polyOut(g, [A(-9, 3), A(0, 8), A(9, 3)], '#2a2228'); seg(g, A(-8, 3), A(8, 3), 1, '#a82020'); },
    hood(g, p, C, A) { head(g, p, C, A); polyOut(g, [A(-7, -6), A(-6, 5), A(2, 7), A(5, 4), A(1, 3), A(-1, -2), A(2, -5)], '#eae6dc'); seg(g, A(-5, 4), A(1, 6), 1, '#bab4a8'); },
    turban(g, p, C, A) { head(g, p, C, A, null, C.beard || '#2a1a12'); for (let i = 0; i < 3; i++) limb(g, A(-5, 3 + i * 1.6), A(4, 3.5 + i * 1.6), 3, i % 2 ? '#e8e0d0' : '#c8b898'); dot(g, A(0, 8).x, A(0, 8).y, 3, '#b02a22'); },
    fur(g, p, C, A) { head(g, p, C, A, null, C.beard || '#5a3a22'); polyOut(g, [A(-6, 2), A(-5, 7), A(3, 7), A(5, 3)], '#5a4a3a'); seg(g, A(-6, 3), A(5, 3), 2, '#d8c8a8'); },
    boxer(g, p, C, A) { head(g, p, C, A, C.hair || '#1a1210'); seg(g, A(-4, 4), A(2, 4.5), 2, C.hair || '#1a1210'); },
    braids(g, p, C, A) { head(g, p, C, A, C.hair || '#d8a040'); limb(g, A(-3, 1), A(-6, -8), 2, C.hair || '#d8a040'); },
  };

  // ---------------- kültüre özgü savaşçılar ----------------
  // base: hareket setini veren sınıf. side: 'p' sadece oyuncu bedeni, 'e' sadece rakip. boss: diyar efendisi.
  const V = (title, base, weapon, o = {}) => ({ title, base, weapon, ...o });
  const POOLS = {
    alley: { names: ['RIZA', 'CEMAL', 'ŞAKİR', 'NURİ', 'TEMEL', 'YAŞAR', 'KADİR', 'SELİM', 'İSKENDER', 'ZEKİ'], list: [
      V('KÜLHANBEYİ', 'brawler', 'fist', { look: 'hair' }),
      V('ÇAKAL', 'cutpurse', 'fist', { pal: { cloth: '#a22c30' } }),
      V('LİMAN HAMALI', 'brawler', 'fist', { body: 'bare', pal: { cloth: '#4a5a6a', skin: '#b87a5a' }, stats: { speed: 0.92, armor: 0.12, dmg: 1.15 }, look: 'hair' }),
      V('YANKESİCİ', 'cutpurse', 'fist', { pal: { cloth: '#3a3a5a' }, stats: { speed: 1.35, dmg: 0.85 } }),
      V('KABADAYI', 'brawler', 'fist', { pal: { cloth: '#7a2a5a', hair: '#0c0808' }, look: 'hair', stats: { dmg: 1.08 } }),
      V('ÇETE BAŞI', 'brawler', 'fist', { boss: true, pal: { cloth: '#1a1a1a', gold: '#ffd060' }, look: 'hair', stats: { armor: 0.1, dmg: 1.12 } }),
    ] },
    rome: { names: ['MARCUS', 'GAIUS', 'FLAVIUS', 'CASSIUS', 'TITUS', 'SEXTUS', 'DECIMUS', 'LUCIUS', 'QUINTUS', 'AULUS', 'VARRO', 'PRISCUS'], list: [
      V('MURMILLO', 'murmillo', 'gladius', { shield: 'scutum', helm: 'murmillo' }),
      V('THRAEX', 'thraex', 'sica', { shield: 'parma', helm: 'thraex' }),
      V('SECUTOR', 'murmillo', 'gladius', { shield: 'scutum', helm: 'murmillo', pal: { metal: '#c8d0d8', crest: '#c8d0d8', shield: '#2a4a8a' }, stats: { speed: 0.94, armor: 0.24 } }),
      V('HOPLOMACHUS', 'hoplite', 'hasta', { shield: 'parma', helm: 'thraex', body: 'bare', legs: 'greave', manica: true, pal: { shield: '#c8a040', crest: '#2a6a5a' } }),
      V('RETIARIUS', 'hoplite', 'trident', { shield: 'none', helm: 'bare', body: 'bare', legs: 'greave', manica: true, look: 'hair', pal: { metal: '#b8c0c8' }, stats: { speed: 1.18, armor: 0 } }),
      V('ARENA ŞAMPİYONU', 'murmillo', 'gladius', { boss: true, shield: 'scutum', helm: 'murmillo', pal: { metal: '#e8c050', crest: '#d21e1a', shield: '#8a1a1a' }, stats: { armor: 0.26 } }),
    ] },
    hellas: { names: ['DEMOS', 'NİKİAS', 'KLEON', 'AGİS', 'DİON', 'LYKOS', 'THEON', 'ARİSTON', 'PHİLON', 'KALLİAS', 'MENON', 'ALKMAN'], list: [
      V('HOPLİT', 'hoplite', 'dory', { shield: 'round', helm: 'hellas' }),
      V('SPARTALI', 'spartan', 'xiphos', { shield: 'parma', helm: 'hellas' }),
      V('PELTAST', 'hoplite', 'hasta', { shield: 'parma', helm: 'hellas', body: 'tunic', pal: { cloth: '#6a7a3a' }, stats: { speed: 1.08, armor: 0.06 } }),
      V('KOPİS SAVAŞÇISI', 'thraex', 'kopis', { shield: 'round', helm: 'hellas', body: 'tunic', legs: 'greave', pal: { cloth: '#2a5a8a', shield: '#2a5a8a' } }),
      V('ATİNALI SÜVARİ', 'spartan', 'kopis', { shield: 'none', look: 'corinth', body: 'tunic', legs: 'greave', pal: { cloth: '#d8c8a0', crest: '#2a2a2a' } }),
      V('KRAL MUHAFIZI', 'hoplite', 'dory', { boss: true, shield: 'round', helm: 'hellas', pal: { metal: '#f0c050', cloth: '#8a1a1a', crest: '#1a1a1a' }, stats: { armor: 0.26 } }),
    ] },
    egypt: { names: ['AMENİ', 'NEBRE', 'PASER', 'HORİ', 'MERY', 'NAKHT', 'ANKHU', 'İPY', 'RAMOSE', 'TJAU', 'SENBİ', 'KHETY'], list: [
      V('MEDJAY', 'medjay', 'khopesh'),
      V('TAPINAK MUHAFIZI', 'sentinel', 'reed', { shield: 'scutum' }),
      V('BALTACI', 'viking', 'sefax', { shield: 'parma', helm: 'egypt', body: 'bare', legs: 'greave', pal: { cloth: '#d8c8a0', skin: '#a0603a' } }),
      V('NUBYALI OKÇU', 'thraex', 'khopesh', { shield: 'none', helm: 'egypt', body: 'bare', legs: 'greave', pal: { cloth: '#c8501e', skin: '#6a3a22' }, stats: { speed: 1.2 } }),
      V('SAVAŞ ARABACISI', 'sentinel', 'hasta', { shield: 'parma', helm: 'egypt', pal: { cloth: '#2a6a8a', shield: '#e8c050' } }),
      V('FİRAVUN MUHAFIZI', 'medjay', 'khopesh', { boss: true, look: 'nemes', pal: { metal: '#ffd060', cloth: '#1e3a8a' }, stats: { armor: 0.18 } }),
    ] },
    north: { names: ['ULFR', 'BJORN', 'HALDOR', 'EİRİK', 'SİGURD', 'TORVALD', 'GUNNAR', 'SVEN', 'KETİL', 'HİLDA', 'ASLAUG', 'ARNE'], list: [
      V('KALKANCI', 'viking', 'axe', { shield: 'round', helm: 'viking' }),
      V('BERSERKER', 'berserker', 'axe', { shield: 'round', helm: 'wolf' }),
      V('HUSKARL', 'berserker', 'daneaxe', { shield: 'none', helm: 'viking', body: 'tunic', tattoo: false, pal: { cloth: '#5a2a2a' }, stats: { speed: 0.92, armor: 0.14, dmg: 1.15 } }),
      V('MIZRAKÇI', 'hoplite', 'vspear', { shield: 'round', helm: 'viking', body: 'tunic', legs: 'trousers', cape: true, pal: { cloth: '#3a5a3a', shield: '#e8d0a0' } }),
      V('KALKAN KIZI', 'viking', 'vsword', { shield: 'round', look: 'braids', pal: { hair: '#e0b050', cloth: '#6a3a7a', shield: '#2a4a7a' }, stats: { speed: 1.14, armor: 0.06 } }),
      V('JARL', 'viking', 'vsword', { boss: true, shield: 'round', helm: 'viking', cape: true, fur: true, pal: { metal: '#e0c060', cloth: '#7a1a1a', shield: '#1a1a1a' }, stats: { armor: 0.2, dmg: 1.1 } }),
    ] },
    boxing: { names: ['DWAYNE', 'RİCKY', 'VİNNİE', 'TERRELL', 'ANDRE', 'JOEY', 'CARLOS', 'DONNİE', 'LAMAR', 'TONY', 'EARL', 'CURTİS'], list: [
      V('AĞIR SIKLET', 'slugger', 'glove', { look: 'boxer', pal: { glove: '#b01e1e', cloth: '#1a1a1a', hair: '#1a1210', skin: '#7a4a30' } }),
      V('KAÇAK BOKSÖR', 'outboxer', 'glove', { look: 'boxer', pal: { glove: '#e8e0d0', cloth: '#1ea8c8', hair: '#3a2414' } }),
      V('SOLAK', 'outboxer', 'glove', { look: 'boxer', pal: { glove: '#e0e0e0', cloth: '#e83a8a', skin: '#8a5a3a', hair: '#0c0808' }, stats: { speed: 1.22 } }),
      V('DETROİTLİ İŞÇİ', 'slugger', 'glove', { look: 'boxer', pal: { glove: '#5a3a22', cloth: '#e8c050', skin: '#c89070', hair: '#5a3a1e' }, stats: { speed: 0.9, dmg: 1.18, armor: 0.12 } }),
      V('KUMARHANE BOKSÖRÜ', 'slugger', 'glove', { look: 'boxer', pal: { glove: '#2a2a2a', cloth: '#6a2aa8', hair: '#c86a2a' }, stats: { speed: 1.05 } }),
      V('DÜNYA ŞAMPİYONU', 'slugger', 'glove', { boss: true, look: 'boxer', pal: { glove: '#b01e1e', cloth: '#f4f0e6', gold: '#ffd060', skin: '#5a3220', hair: '#0c0808' }, stats: { armor: 0.14, dmg: 1.12, speed: 1.06 } }),
    ] },
    japan: { names: ['KENJİ', 'HİRO', 'TAKESHİ', 'RYU', 'SABURO', 'JİRO', 'MASAO', 'KAZUO', 'SHİRO', 'TOMOE', 'İSAMU', 'GORO'], list: [
      V('SAMURAY', 'samurai', 'katana', { helm: 'kabuto' }),
      V('RONİN', 'ronin', 'katana', { helm: 'topknot' }),
      V('SOHEİ KEŞİŞİ', 'samurai', 'naginata', { look: 'hood', body: 'gi', legs: 'hakama', pal: { cloth: '#e8e4d8', obi: '#2a2a2a' }, stats: { speed: 0.96 } }),
      V('AŞİGARU', 'hoplite', 'yari', { look: 'jingasa', body: 'gi', legs: 'hakama', shield: 'none', pal: { cloth: '#2a2a3a', skin: '#e0b898' } }),
      V('ODAÇİ USTASI', 'ronin', 'nodachi', { helm: 'topknot', pal: { cloth: '#4a1a2a' }, stats: { speed: 0.9, dmg: 1.18 } }),
      V('DAİMYO KILICI', 'samurai', 'katana', { boss: true, helm: 'kabuto', pal: { lacquer: '#1a1a1a', gold: '#ffd060', lace: '#d8b040' }, stats: { armor: 0.18 } }),
    ] },
    steppe: { names: ['TEMÜR', 'BATU', 'ARSLAN', 'ALTAN', 'BORU', 'SÖKE', 'ULAGAN', 'KÜLÜK', 'BAYAN', 'JORAN', 'ESEN', 'KHASAR'], list: [
      V('KEŞİK', 'keshig', 'sabre', { shield: 'round' }),
      V('MERGEN', 'mergen', 'sabre'),
      V('MIZRAKLI', 'hoplite', 'jida', { shield: 'round', helm: 'steppe', body: 'tunic', legs: 'trousers', pal: { cloth: '#7a2a2a' } }),
      V('GÜRZCÜ', 'viking', 'mace', { shield: 'round', look: 'fur', body: 'tunic', legs: 'trousers', pal: { cloth: '#3a5a6a', metal: '#a89068' } }),
      V('KILIÇ USTASI', 'keshig', 'kilij', { helm: 'steppe', pal: { cloth: '#5a4a1a', metal: '#c0a070' }, stats: { speed: 1.08 } }),
      V('NOYAN', 'keshig', 'sabre', { boss: true, shield: 'round', look: 'fur', pal: { metal: '#e8c050', cloth: '#1a3a5a' }, stats: { armor: 0.18 } }),
    ] },
    ottoman: { names: ['TURGUT', 'YUSUF', 'KASIM', 'DOĞAN', 'HALİL', 'İLYAS', 'SİNAN', 'BALABAN', 'MİHAL', 'OĞUZ', 'CAFER', 'HAMZA'], list: [
      V('YENİÇERİ', 'janissary', 'yatagan', { shield: 'round' }),
      V('AKINCI', 'akinci', 'yatagan'),
      V('SİPAHİ', 'janissary', 'kilij', { shield: 'round', look: 'turban', pal: { cloth: '#2a5a3a', shield: '#b02a22' } }),
      V('DELİ', 'akinci', 'teber', { look: 'fur', pal: { cloth: '#5a2a1a' }, stats: { speed: 1.05, armor: 0, dmg: 1.15 } }),
      V('TOPUZCU', 'janissary', 'mace', { shield: 'round', pal: { cloth: '#1a3a7a', metal: '#c0a060' }, stats: { speed: 0.95, armor: 0.14 } }),
      V('YENİÇERİ AĞASI', 'janissary', 'yatagan', { boss: true, shield: 'round', pal: { cloth: '#7a1a1a', gold: '#ffd060', metal: '#e8c050' }, stats: { armor: 0.2 } }),
    ] },
    teuton: { names: ['KONRAD', 'HEİNRİCH', 'ULRİCH', 'DİETRİCH', 'JAN', 'ZBİGNİEW', 'OTTO', 'WERNER', 'LUDWİG', 'MACİEJ', 'KUNO', 'HERMANN'], list: [
      V('TÖTON ŞÖVALYESİ', 'teuton', 'longsword', { shield: 'heater', helm: 'greathelm', cape: true, capeCross: true, emblem: 'cross', body: 'mail', legs: 'mail' }),
      V('POLONYALI ŞÖVALYE', 'polish', 'longsword', { shield: 'heater', helm: 'bascinet', cape: true, emblem: 'eagle', body: 'mail', legs: 'mail' }),
      V('GÜRZLÜ KARDEŞ', 'teuton', 'mace', { shield: 'heater', helm: 'greathelm', cape: true, capeCross: true, emblem: 'cross', body: 'mail', legs: 'mail', pal: { cloth: '#8a8478' } }),
      V('TEBERLİ PİYADE', 'teuton', 'poleaxe', { shield: 'none', helm: 'bascinet', body: 'mail', legs: 'mail', pal: { cloth: '#3a4a2a' }, stats: { speed: 0.92, dmg: 1.14 } }),
      V('ÇAVUŞ', 'polish', 'falchion', { shield: 'heater', helm: 'bascinet', body: 'mail', legs: 'mail', emblem: 'eagle', pal: { cloth: '#2a3a7a', shield: '#2a3a7a' } }),
      V('BÜYÜK USTA', 'teuton', 'longsword', { boss: true, shield: 'heater', helm: 'greathelm', cape: true, capeCross: true, emblem: 'cross', body: 'mail', legs: 'mail', pal: { metal: '#e8e0c0', gold: '#ffd060' }, stats: { armor: 0.28 } }),
    ] },
    tilt: { names: ['GUİLLAUME', 'RENAUD', 'THİBAUT', 'GAUTİER', 'EDMUND', 'HUGH', 'ROLAND', 'TRİSTAN', 'GODFREY', 'BALDWİN', 'ALARİC', 'PERCİVAL'], list: [
      V('MAVİ ŞÖVALYE', 'rider', 'arming', { shield: 'heater' }),
      V('KIZIL MAREŞAL', 'marshal', 'arming', { shield: 'heater' }),
      V('YEŞİL ŞÖVALYE', 'rider', 'longsword', { shield: 'heater', pal: { cloth: '#2a6a3a', metal: '#b8c4b0' } }),
      V('KARA ŞÖVALYE', 'marshal', 'mace', { shield: 'heater', pal: { cloth: '#1a1a1a', metal: '#4a4a52' }, stats: { dmg: 1.12 } }),
      V('GEZGİN ŞÖVALYE', 'rider', 'falchion', { shield: 'heater', pal: { cloth: '#8a6a2a', metal: '#c8b898' }, stats: { speed: 1.08 } }),
      V('TURNUVA ŞAMPİYONU', 'marshal', 'arming', { boss: true, shield: 'heater', pal: { cloth: '#e8c050', metal: '#f0f0f0' }, stats: { armor: 0.22 } }),
    ] },
    olympus: { names: [], list: [
      V('HERAKLES', 'hero', 'club', { side: 'p', shield: 'none', look: 'pelt', body: 'bare', pal: { skin: '#d49870', cloth: '#c89a4a' }, stats: { dmg: 1.2, speed: 0.95 }, name: 'HERAKLES' }),
      V('AKHİLLEUS', 'hero', 'dory', { side: 'p', shield: 'round', look: 'corinth', pal: { metal: '#e8c050', crest: '#e8e0d0', cloth: '#2a5a8a' }, name: 'AKHİLLEUS' }),
      V('PERSEUS', 'hero', 'harpe', { side: 'p', shield: 'round', look: 'laurel', pal: { metal: '#c8d0e0', shield: '#c8d0e0', cloth: '#6a2a7a' }, stats: { speed: 1.12 }, name: 'PERSEUS' }),
      V('THESEUS', 'hero', 'xiphos', { side: 'p', shield: 'parma', look: 'hair', pal: { cloth: '#2a7a6a', hair: '#6a3a1a' }, stats: { speed: 1.1 }, name: 'THESEUS' }),
      V('HEPHAİSTOS', 'god', 'hammer', { side: 'e', shield: 'none', look: 'hephaistos', body: 'bare', pal: { skin: '#b07050', cloth: '#5a3a22' }, stats: { armor: 0.16, speed: 0.9, dmg: 1.2 }, name: 'HEPHAİSTOS', rank: 0 }),
      V('POSEİDON', 'god', 'trident', { side: 'e', shield: 'none', look: 'poseidon', base: 'hoplite', pal: { cloth: '#1e6a7a', metal: '#e8c050' }, stats: { armor: 0.14, dmg: 1.15 }, name: 'POSEİDON', rank: 1 }),
      V('ATHENA', 'god', 'dory', { side: 'e', shield: 'round', look: 'athena', base: 'hoplite', pal: { cloth: '#e8e4d8', metal: '#e8c050', shield: '#e8c050' }, stats: { armor: 0.22, speed: 1.05 }, name: 'ATHENA', rank: 2 }),
      V('HADES', 'god', 'bident', { side: 'e', shield: 'none', look: 'hades', base: 'hoplite', pal: { cloth: '#1a1420', metal: '#3a3048', skin: '#c8c0c8' }, stats: { armor: 0.2, dmg: 1.18 }, name: 'HADES' }),
      V('ARES', 'god', 'dory', { side: 'e', boss: true, shield: 'round', look: 'ares', base: 'hoplite', pal: { cloth: '#8a1a1a', metal: '#a8582a', shield: '#8a1a1a' }, stats: { armor: 0.24, dmg: 1.22, speed: 1.06 }, name: 'ARES' }),
      V('ZEUS', 'god', 'keraunos', { side: 'e', final: true, shield: 'none', look: 'zeus', pal: { cloth: '#f4f0e6', metal: '#ffd84a', skin: '#e0b898' }, stats: { armor: 0.3, dmg: 1.3, speed: 1.08 }, name: 'ZEUS' }),
    ] },
  };
  return { WEAPONS, LOOKS, POOLS };
}

// ---------------- havuzdan seçim ----------------
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296; }
const fighters = (pool, side) => pool.filter(v => !v.final && (!v.side || v.side === side));

// Kampanyada rakip: aynı merdivende her basamak farklı savaşçı, 4. basamak diyar efendisi.
export function rivalFor(realm, pool, rank, final) {
  if (final) return pool.find(v => v.final) || pool.find(v => v.boss);
  if (rank === 3) return pool.find(v => v.boss) || pool[0];
  const ranked = pool.filter(v => v.rank === rank);
  if (ranked.length) return ranked[0];
  const list = fighters(pool, 'e').filter(v => !v.boss && v.rank == null);
  const off = hash(realm) % list.length;
  return list[(off + rank) % list.length];
}
// Oyuncunun bu düellodaki bedeni: rakipten farklı, mümkünse farklı silahlı.
export function bodyFor(pool, rival, rand = Math.random) {
  let list = fighters(pool, 'p').filter(v => v !== rival && !v.boss && (!v.side || v.side === 'p'));
  const other = list.filter(v => v.weapon !== rival.weapon);
  if (other.length) list = other;
  return list[Math.floor(rand() * list.length)];
}
// Hızlı maçta her el iki yeni savaşçı.
export function pairFor(pool, last = [], rand = Math.random) {
  let a = fighters(pool, 'p').filter(v => v.side !== 'e');
  const fresh = a.filter(v => !last.includes(v)); if (fresh.length) a = fresh;
  const p = a[Math.floor(rand() * a.length)];
  let b = fighters(pool, 'e').filter(v => v !== p && v.side !== 'p');
  const freshB = b.filter(v => !last.includes(v) && v.weapon !== p.weapon); if (freshB.length) b = freshB;
  return [p, b[Math.floor(rand() * b.length)]];
}
export function nameFor(pool, v, rand = Math.random) { return v.name || (pool.names.length ? pool.names[Math.floor(rand() * pool.names.length)] : v.title); }

// ---------------- hikâye ----------------
export const STORY = {
  title: 'ARES\'İN KUM SAATİ',
  prologue: [
    { title: 'OLİMPOS', sub: 'ZAMANIN DIŞINDA', text: 'Savaş tanrısı Ares sıkılmıştı. Ölümlülerin savaşları kısa sürüyor, en iyi savaşçılar genç ölüyordu.' },
    { title: 'KUM SAATİ', sub: 'HEPHAİSTOS\'UN ÖRSÜ', text: 'Hephaistos\'a kanla karılmış kumdan bir saat döktürdü. Her tanesi, ölüm anında yakalanmış bir savaşçının ruhuydu.' },
    { title: 'SEN', sub: 'ADI OLMAYAN TANE', text: 'Sen o tanelerden birisin. Adını kum yuttu. Ares seni çağdan çağa savuracak ve her düelloda başka bir bedene gireceksin.' },
    { title: 'ONLARIN SAVAŞI', sub: 'HER BEDENİN BİR SEBEBİ VAR', text: 'Girdiğin her bedenin bir borcu, bir yemini ya da kurtarması gereken biri var. O savaşı yarım bıraktılar. Şimdi onu sen bitireceksin.' },
    { title: 'KURAL', sub: 'ARES\'İN SÖZÜ', text: 'Kazandığın her düelloda kum saati döner. Hepsini kazanırsan Olimpos\'un kapısı açılır. Kaybedersen kuma karışırsın.' },
  ],
  chapters: {
    alley: { era: 'MEYHANE ARKASI - GECE', text: ['İlk tanen bir ara sokağa düşüyor. Elinde silah yok, sadece yumrukların var.', 'Burada kural yok. Çete başına ulaşmak için dört adamı yere sermen gerek.'],
      rivals: ['Sokağın girişini tutan çaylak. Yumrukların hâlâ seni dinliyor mu bak.', 'Çetenin tahsildarı. Ödemediğin bir borcun olduğunu sanıyor.', 'Limanın en iri hamalı. Seni tutarsa bırakmaz.', 'Çete başı. Sokağın sahibi o, şimdilik.'],
      outro: 'Çete başı çamura düşerken kum saatinin sesini duyuyorsun. Bir sonraki tane çoktan düşmeye başladı.' },
    rome: { era: 'ROMA - MS 80', text: ['Kum seni Kolezyum\'un altındaki hücrelere bırakıyor. Kalabalığın uğultusu taş duvarlardan sızıyor.', 'İmparator kan değil gösteri istiyor. Aynı hamleyi tekrarlarsan tribünler seni yuhalar.'],
      rivals: ['Okuldan bir tiro. O da senin gibi kumu ilk kez görüyor.', 'Lanistanın gözdesi. Ritmini bozmaya çalışacak.', 'Halkın sevdiği veteran. Tribünler onun için bağırıyor.', 'Arena şampiyonu. Tahta kılıcını almasına bir zafer kaldı.'],
      outro: 'İmparatorun başparmağı aşağı iniyor. Kalabalık senin değil, bedeninin adını haykırıyor.' },
    hellas: { era: 'ATTİKA KIYISI - MÖ 480', text: ['Tuzlu rüzgâr yüzüne çarpıyor. Kıyıyı tutan hoplitler kalkanlarını kilitlemiş.', 'Mızrağın ucunu geçmeden kimseye dokunamazsın. Burada mesafe her şeydir.'],
      rivals: ['Sıranın en gencinde. Mızrağı hâlâ titriyor.', 'Kıyı nöbetinin komutanı. Kalkanını bir duvar gibi taşıyor.', 'Olimpiyat şampiyonu bir savaşçı. Ayakları senden hızlı.', 'Kralın muhafızı. Geri adım atmayı hiç öğrenmemiş.'],
      outro: 'Kalkan duvarı çatlıyor. Zeytin ağaçlarının gölgesi kum gibi akıp gidiyor.' },
    egypt: { era: 'NİL KIYISI - MÖ 1200', text: ['Güneş tapınak avlusunu fırın gibi ısıtıyor. Muhafızlar firavunun kapısını bekliyor.', 'Burada kalkanını çeken kazanır. Hopeşin çengeline dikkat et.'],
      rivals: ['Kapı nöbetçisi. Seni yabancı bir köle sanıyor.', 'Tapınağın okçusu. Yakına gelince kılıca sarılıyor.', 'Savaş arabacısı. Arabası olmadan da tehlikeli.', 'Firavunun muhafızı. Onu geçen tapınağa girer.'],
      outro: 'Altın başlık kumların üstüne yuvarlanıyor. Nil sessizce akmaya devam ediyor.' },
    north: { era: 'FİYORT - MS 870', text: ['Kar diz boyu. Bir jarl, geçidi tutan adamlarının başında baltasını biliyor.', 'Kalkanlar burada kırılmak için var. Buzda dengeni kaybetme.'],
      rivals: ['Geçidin bekçisi. Ateşin başından zor kalktı.', 'Mızrağıyla ünlü bir avcı. Seni uzakta tutmaya çalışacak.', 'Ozanların şarkılarını söylediği bir savaşçı.', 'Jarl. Valhalla\'ya bugün gitmeye niyeti yok.'],
      outro: 'Kuzey ışıkları dalgalanıyor. Skaldlar bu düelloyu anlatacak ama seni değil, bedenini anacaklar.' },
    boxing: { era: 'LAS VEGAS - 1985', text: ['Kum saati seni bu kez geleceğe fırlatıyor. Neon tabelalar, televizyon kameraları, ipler ve bir zil.', 'Silah yok, kalkan yok. Ama yanlış anda atılan bir yumruk çeneni bütün Amerika\'nın önünde yere indirir.'],
      rivals: ['Ön maçın çaylağı. Bahisçiler seni küçümsüyor.', 'Hızlı ayaklı bir boksör. Seni iplere yaslamaya çalışacak.', 'Detroitli bir fabrika işçisi. Yumruğu pres makinesi gibi.', 'Dünya şampiyonu. Kemerini canlı yayında kimseye kaptırmadı.'],
      outro: 'Hakem saymaya başlarken kameralar sana dönüyor. Yarın bütün Amerika bir ismi konuşacak ama o isim senin değil.' },
    japan: { era: 'KYOTO - 1600', text: ['Sakura yaprakları avluya düşüyor. Burada kimse bağırmaz, tek bir kesik yeterlidir.', 'Saldırmak için acele eden ölür. Rakibin açılmasını bekle ve savuştur.'],
      rivals: ['Dojonun en genç öğrencisi. Kılıcını çekerken eli titriyor.', 'Bir keşiş. Naginatası sessiz bir rüzgâr gibi.', 'Efendisini kaybetmiş bir ronin. Kaybedecek hiçbir şeyi yok.', 'Daimyonun kılıcı. Onu yenen kaleye girer.'],
      outro: 'Kınına girmeyen bir kılıç yerde parlıyor. Sakura yaprağı kum tanesine dönüşüp kayboluyor.' },
    steppe: { era: 'BOZKIR - 1220', text: ['Uçsuz bucaksız bir çayır. Bir noyanın keşikleri ok menzilinden seni izliyor.', 'Uzaktan ok, yakından kılıç. Mesafeyi sen belirlemezsen onlar belirler.'],
      rivals: ['Atını kaybetmiş bir çoban. Yayı hâlâ elinde.', 'Okları hiç ıskalamayan bir mergen.', 'Mızraklı bir öncü. Seni ok yağmurunun içine itmeye çalışacak.', 'Noyan. Bozkırda onun sözü kanundur.'],
      outro: 'Rüzgâr çimenleri yatırıyor. Yerdeki oklar kum saatinin içine çekiliyor.' },
    ottoman: { era: 'EDİRNE - 1450', text: ['Mehterin davulu göğsünde atıyor. Ağa en iyi adamlarını meydana dizmiş.', 'Ritme uy. Davulla aynı anda inen vuruş daha ağır gelir.'],
      rivals: ['Acemi ocağından yeni çıkmış bir genç.', 'Sınır boylarından gelmiş bir akıncı.', 'Kalkanı kanlı bir sipahi. Meydanı iyi tanıyor.', 'Yeniçeri ağası. Ocağın onuru onun omuzlarında.'],
      outro: 'Mehter susuyor. Ağanın börkü yere düşüyor ve meydanda yalnızca kum sesi kalıyor.' },
    teuton: { era: 'MARIENBURG - 1410', text: ['Yağmur zırhlardan şıngırdayarak akıyor. Kalenin avlusunda tarikatın şövalyeleri bekliyor.', 'Çelik düz kesiği umursamaz. Zırhın aralığını bul ya da kabzayla vur.'],
      rivals: ['Bir silahtar. Zırhı ona büyük geliyor.', 'Gürzlü bir kardeş. Darbesi miğfer ezer.', 'Polonyalı bir esir. Özgürlüğü için dövüşüyor.', 'Büyük usta. Fırtına bile onun için duruyor.'],
      outro: 'Şimşek çakıyor ve avluda tek bir gölge kalıyor. Kum saati son kez çağlar arasında dönüyor.' },
    tilt: { era: 'TURNUVA ALANI - 1350', text: ['Borazanlar çalıyor, atlar kişniyor. Mızrağını yalnızca tek bir an için indirebilirsin.', 'Attan düşen yaya devam eder. Ama önce doğru anı yakala.'],
      rivals: ['Turnuvaya ilk kez çıkan bir silahtar.', 'Sancağı rüzgârda dalgalanan bir baron.', 'Hiç yenilmemiş gezgin bir şövalye.', 'Turnuva şampiyonu. Kraliçe onun için mendil sallıyor.'],
      outro: 'Kırık mızraklar kuma saplanıyor. Gökyüzü yarılıyor ve bir merdiven bulutlara uzanıyor.' },
    olympus: { era: 'OLİMPOS - ZAMANIN DIŞINDA', text: ['Kum saatinin son taneleri düşerken bulutlar yarılıyor. Ares sözünü tutmuş, kapı açık.', 'Bu kez bedenin bir yarı tanrının. Karşında ölümlüler değil, tanrılar var.'],
      rivals: ['Hephaistos örsünü bıraktı. Saati döken el şimdi sana çekiç kaldırıyor.', 'Poseidon denizlerin öfkesini üç dişliye yüklemiş.', 'Athena seni tartıyor. Akıl ve kalkan aynı anda gelir.', 'Ares. Oyunun sahibi. Eğlencesinin bozulmasına izin vermeyecek.'],
      outro: 'Ares\'in mızrağı bulutların arasına düşüyor. Gök gürlüyor ve bir taht boşalıyor.' },
  },
  final: [
    { title: 'SON DÜELLO', sub: 'ZEUS', text: 'Zeus, Ares\'in oyununu baştan beri izliyormuş. Kum saati onun avucunda duruyor.' },
    { title: 'SON DÜELLO', sub: 'ZEUS', text: 'Onu yenersen saat kırılır ve bütün taneler özgür kalır. Yenilirsen onun yıldırımında bir kıvılcım olursun.' },
  ],
  epilogue: [
    { title: 'KUM SAATİ KIRILDI', sub: 'SON', text: 'Kum saati Zeus\'un elinden kayıp mermerde paramparça oluyor. Binlerce ruh rüzgâra karışıyor.' },
    { title: 'KUM SAATİ KIRILDI', sub: 'SON', text: 'Senin adın hâlâ yok. Ama her çağın arenasında, bir savaşçı kılıcını kaldırmadan önce seni anıyor.' },
  ],
  lose: 'Kum saati duruyor. Ares gülüyor. Bir kez daha düş.',
};

// ---------------- bedenin hayat hikâyesi ----------------
// Ruh, bedene sahibinin ölüm anında girer. Kart: doğum yılı ve yeri, ölüm yılı, yaşı ve sebebi.
const ERAS = {
  alley: { from: 1868, to: 1905, places: ['GALATA', 'KASIMPAŞA', 'TOPHANE', 'BALAT', 'KUMKAPI', 'SİRKECİ'],
    causes: ['Bir meyhane kavgasında bıçaklanarak', 'Tefecinin adamlarının elinde', 'Limanda kopan bir yük halatıyla', 'Kolera salgınında', 'Haliç\'e düşüp boğularak', 'Kumar masasında çıkan kavgada'] },
  rome: { from: 64, to: 120, places: ['CAPUA', 'RAVENNA', 'TRAKYA', 'GALYA', 'KARTACA', 'ROMA', 'PANNONİA', 'HİSPANİA'],
    causes: ['Kalabalık başparmağını indirince', 'Bir aslan gösterisinde', 'Ludus\'ta yaralarından', 'Kaçmaya çalışırken yakalanarak', 'Ateşli bir hastalıktan', 'Bir retiariusun üç dişlisiyle'] },
  hellas: { bc: true, from: 430, to: 500, places: ['SPARTA', 'ATİNA', 'KORİNTHOS', 'THEBAİ', 'ARGOS', 'MEGARA'],
    causes: ['Thermopylai geçidinde', 'Bir Pers okuyla', 'Atina vebasında', 'Bir kalkan duvarında ezilerek', 'Batan bir triremede', 'Bir pankration maçında'] },
  egypt: { bc: true, from: 1150, to: 1290, places: ['THEBAİ', 'MEMPHİS', 'NUBYA', 'ABYDOS', 'ELEPHANTİNE'],
    causes: ['Kadeş savaşında bir Hitit mızrağıyla', 'Nil\'de bir timsah saldırısında', 'Bir mezar soygununu durdururken', 'Bir akrep sokmasından', 'Firavuna kurulan bir suikastte', 'Çölde susuzluktan'] },
  north: { from: 850, to: 1000, places: ['TRONDHEİM', 'HEDEBY', 'UPPSALA', 'BİRKA', 'İZLANDA', 'ORKNEY'],
    causes: ['Bir manastır baskınında', 'Fırtınada batan bir drakkarda', 'Bir kan davasında', 'Kırılan göl buzunda', 'Kralın kalkan duvarında', 'Bir ayıyla boğuşurken'] },
  boxing: { born: [1950, 1966], age: [36, 62], until: 2024, places: ['DETROİT', 'PHİLADELPHİA', 'BRONX', 'LOS ANGELES', 'HOUSTON', 'ATLANTİC CİTY', 'CHİCAGO', 'MİAMİ'],
    causes: ['Ringde aldığı ağır bir yumruktan', 'Kumarhane borçları yüzünden', 'Gece yarısı bir otoyol kazasında', 'Şikeye hayır dediği için', 'Yıllarca süren bir beyin hasarıyla', 'Bütün parasını kaybedip unutularak'] },
  japan: { from: 1570, to: 1615, places: ['KYOTO', 'EDO', 'OSAKA', 'SATSUMA', 'OWARİ', 'ECHİGO'],
    causes: ['Sekigahara savaşında', 'Efendisinin emriyle seppuku yaparak', 'Tek kesikle biten bir düelloda', 'Kuşatılmış bir kalede', 'Gece gelen bir suikastte', 'Bir salgında'] },
  steppe: { from: 1200, to: 1260, places: ['KARAKURUM', 'ONON NEHRİ', 'KERULEN', 'ALTAY', 'GOBİ', 'HARİZM'],
    causes: ['Bir mancınık taşıyla', 'Dörtnala giden atından düşerek', 'Bir kurt sürüsüyle karşılaşınca', 'Kalka savaşında', 'Bir kar fırtınasında', 'Bir taht kavgasında'] },
  ottoman: { from: 1440, to: 1480, places: ['EDİRNE', 'BURSA', 'MANİSA', 'ÜSKÜP', 'AMASYA', 'FİLİBE'],
    causes: ['İstanbul surlarının önünde', 'Varna savaşında', 'Bir Macar akınında', 'Bir veba salgınında', 'Sınır boyunda bir pusuda', 'Belgrad kuşatmasında'] },
  teuton: { from: 1400, to: 1420, places: ['MARİENBURG', 'KÖNİGSBERG', 'KRAKOW', 'LÜBECK', 'DANZİG', 'RİGA'],
    causes: ['Grunwald savaşında', 'Bir arbalet okuyla', 'Ormandaki bir pusuda', 'Bir veba salgınında', 'Bir turnuvada kırılan mızrakla', 'Buzlu bir nehri geçerken'] },
  tilt: { from: 1330, to: 1380, places: ['PARİS', 'CALAİS', 'BURGONYA', 'KENT', 'FLANDRE', 'ANJOU'],
    causes: ['Vizörüne giren bir mızrak kıymığıyla', 'Kara vebada', 'Crécy savaşında bir okla', 'Poitiers savaşında', 'Bir aşk düellosunda', 'Denizde bir fırtınada'] },
};
const MYTH = {
  HERAKLES: ['THEBAİ', 'Zehirli bir gömlek onu alevlere atınca'],
  AKHİLLEUS: ['PHTHİA', 'Troya önünde topuğuna saplanan bir okla'],
  PERSEUS: ['ARGOS', 'Yaşlılıkta kendi şehrinde'],
  THESEUS: ['TROİZEN', 'Bir uçurumdan itilerek'],
};
export function bioFor(realm, v, rand = Math.random) {
  if (realm === 'olympus') {
    const m = MYTH[v.name];
    if (m) return { born: 'MİTLER ÇAĞI - ' + m[0], died: 'MİTLER ÇAĞI', cause: m[1] };
    return { born: 'TİTANLAR ÇAĞI - OLİMPOS', died: 'ÖLÜMSÜZ', cause: 'Hiç ölmedi. Bugün ilk kez kanıyor' };
  }
  const e = ERAS[realm]; if (!e) return null;
  const pick = a => a[Math.floor(rand() * a.length)];
  let death, age, birth;
  if (e.born) { birth = e.born[0] + Math.floor(rand() * (e.born[1] - e.born[0])); age = e.age[0] + Math.floor(rand() * (e.age[1] - e.age[0])); death = Math.min(e.until, birth + age); age = death - birth; }
  else { death = Math.round(e.from + rand() * (e.to - e.from)); age = 17 + Math.floor(rand() * (v.boss ? 26 : 20)); birth = e.bc ? death + age : death - age; }
  const tag = y => (e.bc ? 'MÖ ' : (e.from || 2000) < 1000 ? 'MS ' : '') + y;
  return { born: tag(birth) + ' - ' + pick(e.places), died: tag(death) + ' - ' + age + ' YAŞINDA', cause: pick(e.causes) };
}

// ---------------- her savaşçının neden dövüşmek zorunda olduğu ----------------
export const WHY = {
  alley: {
    'KÜLHANBEYİ': 'Mahallesinin kabadayısı. Çete, kız kardeşinin düğün parasını haraç diye aldı. Parayı geri almak için çete başına kadar yürüyecek.',
    'ÇAKAL': 'Yetim büyüdü, çetenin ayakçısı oldu. Bu gece kendini kanıtlamazsa sokakta yatacak bir köşe bile bulamayacak.',
    'LİMAN HAMALI': 'Gündeliğini çeteye kaptırmaktan bıktı. Hamallar onu seçti. Yenilirse limanda kimse bir daha yük taşıyamayacak.',
    'YANKESİCİ': 'Yanlış adamın kesesini çaldı. Kesenin sahibi çete başıymış. Ya parayı ödeyecek ya da borcunu yumruklarıyla kapatacak.',
    'KABADAYI': 'Eski bir pehlivan. Çete onu kiraladı ama parasını vermedi. Şimdi herkesten kendi hesabını soruyor.',
    'ÇETE BAŞI': 'Sokakları on yıldır elinde tutuyor. Bir kez yere düşerse bütün mahalle ona sırtını dönecek.',
  },
  rome: {
    'MURMILLO': 'Borcunu ödeyemeyen bir fırıncıydı. Kendini arenaya sattı. Üç zafer daha kazanırsa karısı ve kızı borçtan kurtulacak.',
    'THRAEX': 'Trakya dağlarından esir getirildi. Lanista ona söz verdi: arena şampiyonunu yenerse özgür kalacak.',
    'SECUTOR': 'Lejyondan kaçtığı için yakalandı. Ölüm cezası yerine arenayı seçti. Her zafer bir yıl daha yaşamak demek.',
    'HOPLOMACHUS': 'Yunan bir hekimin oğlu. Babasının ilacı bir senatörü kurtaramayınca bütün aile ludusa satıldı.',
    'RETIARIUS': 'Ostia\'da balıkçıydı. Kuraklık yılında teknesini kaybetti. Şimdi aynı ağı denize değil insanlara atıyor.',
    'ARENA ŞAMPİYONU': 'Kırk dokuz kez kazandı. Bir zafer daha alırsa tahta kılıcı alıp emekli olacak ama kalabalık onun düştüğünü görmek istiyor.',
  },
  hellas: {
    'HOPLİT': 'Atinalı bir zeytinci. Persler tarlasını yaktı. Kıyıyı tutamazlarsa şehir de yanacak.',
    'SPARTALI': 'Yedi yaşında annesinden alındı ve bugün için yetiştirildi. Kalkanıyla ya da kalkanının üstünde dönecek.',
    'PELTAST': 'Fakir bir paralı asker. Zırhı yok, toprağı yok. Maaşını ancak kıyıdan sağ çıkarsa alacak.',
    'KOPİS SAVAŞÇISI': 'Korinthoslu bir demircinin oğlu. Kardeşi Perslerin elinde esir. Kıyıdaki her zafer onu kurtarmaya bir adım.',
    'ATİNALI SÜVARİ': 'Atını bir Pers oku vurdu. Şimdi yaya dövüşmek zorunda ve süvari onurunu kaybetmemek için geri çekilmiyor.',
    'KRAL MUHAFIZI': 'Kralın son muhafızı. Arkasında kimse kalmadı. Geçidi tek başına tutacak.',
  },
  egypt: {
    'MEDJAY': 'Nubyalı bir bekçi. Firavunun mezarını soyan çeteyi yakalayamazsa kendi başı gidecek.',
    'TAPINAK MUHAFIZI': 'Rahiplerin muhafızı. Tapınağa giren her yabancı onun suçu sayılıyor.',
    'BALTACI': 'Taş ocağında işçiydi. Firavunun ordusuna zorla yazıldı. Kaçarsa ailesi onun yerine taş kıracak.',
    'NUBYALI OKÇU': 'Okları bitti ama savaş bitmedi. Kılıcıyla köyüne dönmenin yolunu açmaya çalışıyor.',
    'SAVAŞ ARABACISI': 'Kadeş\'te arabası devrildi, atları öldü. Firavun yenilgiyi affetmez. Tek şansı burada parlamak.',
    'FİRAVUN MUHAFIZI': 'Firavunun süt kardeşi. Ona bir şey olursa kendisi de onunla birlikte canlı gömülecek.',
  },
  north: {
    'KALKANCI': 'Karısı açlıktan ölmek üzere. Jarlın ambarı dolu ama kapısı yalnızca savaşanlara açılıyor.',
    'BERSERKER': 'Kardeşi bir kan davasında öldürüldü. Katil şimdi jarlın sofrasında oturuyor.',
    'HUSKARL': 'Jarla yemin etti. Yeminini bozanın adı skaldların şarkılarından silinir.',
    'MIZRAKÇI': 'Bir avcıydı. Kurt sürüsü köyün koyunlarını öldürünce köylüler onu suçladı. Adını temizlemek için jarlın düellosuna çıktı.',
    'KALKAN KIZI': 'Babası ölünce oğlu olmadığı için çiftliğini jarl aldı. Geri almanın tek yolu kalkan duvarından geçiyor.',
    'JARL': 'Kral ondan vergi istiyor. Bir kez yenilirse adamları onu bırakıp kralın safına geçecek.',
  },
  boxing: {
    'AĞIR SIKLET': 'Kapanan bir fabrikadan çıktı. Üç çocuğu var ve bu maçın parası ancak kiraya yetecek.',
    'KAÇAK BOKSÖR': 'Sakatlanınca üniversite bursunu kaybetti. Ringde kazandığı her dolar okula dönmek için bir adım.',
    'SOLAK': 'Babası da boksördü ve aynı ringde düşüp bir daha kalkamadı. Ailenin adını o ringde temize çıkarmak istiyor.',
    'DETROİTLİ İŞÇİ': 'Sendikası aylardır grevde. Bu gece kazanacağı paranın hepsi grev fonuna gidecek.',
    'KUMARHANE BOKSÖRÜ': 'Kumarhaneye borçlu. Patron dördüncü rauntta yere yatmasını istedi. O ise kazanmaya karar verdi.',
    'DÜNYA ŞAMPİYONU': 'Kemer altı yıldır onda. Vergi borçları yüzünden tek bir yenilgi her şeyini kaybetmesi demek.',
  },
  japan: {
    'SAMURAY': 'Efendisinin kalesi kuşatıldı. Onun kılıcı düşerse bütün klan seppuku yapacak.',
    'RONİN': 'Efendisi öldü ve o efendisiz kaldı. Borç aldığı pirincin karşılığında bu düelloya kiralandı.',
    'SOHEİ KEŞİŞİ': 'Tapınağını yakan daimyoya karşı yemin etti. Sutraları bırakıp naginatayı eline aldı.',
    'AŞİGARU': 'Bir pirinç çiftçisi. Daimyo onu da oğlunu da ordusuna yazdı. İkisinin de eve dönmesi için sağ kalmak zorunda.',
    'ODAÇİ USTASI': 'Kılıç okulunu dağıtan rakip okula meydan okudu. Kaybederse okulunun adı tarihten silinecek.',
    'DAİMYO KILICI': 'Daimyonun kişisel muhafızı. Kaleye kimse girmeyecek. Giren olursa ilk ölen o olacak.',
  },
  steppe: {
    'KEŞİK': 'Hanın muhafız alayından. Görevini savsaklayan bir keşik yüzünden bütün obası cezalandırılır.',
    'MERGEN': 'Kıtlık kışında obasını avlanarak doyurdu. Şimdi noyan onu savaşa çağırıyor ve hayır demek ölüm demek.',
    'MIZRAKLI': 'Yenilen bir boyun oğlu. Moğol ordusuna katıldı çünkü annesi geride rehin kaldı.',
    'GÜRZCÜ': 'Kıpçak bir demirci. Yıllarca ordunun silahlarını dövdü. Şimdi kendi dövdüğü gürzü kullanmak zorunda.',
    'KILIÇ USTASI': 'Harizm\'den kaçmış bir kılıç hocası. Kendini kanıtlarsa ailesi bozkırda güvende olacak.',
    'NOYAN': 'Hanın onu izlediğini biliyor. Tek bir yenilgi binlik komutasını elinden alır.',
  },
  ottoman: {
    'YENİÇERİ': 'Bir Balkan köyünden devşirildi. Artık ocak onun ailesi. Ağanın gözünde yükselmek için meydanda olmak zorunda.',
    'AKINCI': 'Sınır boylarında doğdu. Ailesinin toprağını korumak için her yaz akına çıkıyor.',
    'SİPAHİ': 'Babasının timarını miras almak istiyor. Bunun için cesaretini herkesin önünde göstermesi gerek.',
    'DELİ': 'Kimse onu sevmez ama herkes ona ihtiyaç duyar. Tek istediği ilk saldıran olmanın şanı.',
    'TOPUZCU': 'Bir köy pehlivanı. Ağa onu ocağa almak için tek bir sınav koydu: meydandan ayakta çıkmak.',
    'YENİÇERİ AĞASI': 'Ocak bahşiş bekliyor ve sabırsız. Ağa bugün yenilirse yeniçeriler kazan kaldıracak.',
  },
  teuton: {
    'TÖTON ŞÖVALYESİ': 'Tarikata girerken her şeyini kiliseye bağışladı. Artık kılıcından başka hiçbir şeyi yok.',
    'POLONYALI ŞÖVALYE': 'Esir düştü ve fidyesi ödenmedi. Özgürlüğü bu düelloya bağlı.',
    'GÜRZLÜ KARDEŞ': 'Kan dökmesi yasak bir rahip. Bu yüzden kılıç değil gürz taşıyor ama yine de dövüşmek zorunda.',
    'TEBERLİ PİYADE': 'Lübeckli bir terzinin oğlu. Tarikat onu babasının borcuna karşılık piyade yazdı.',
    'ÇAVUŞ': 'Yirmi yıldır savaşta. Bir toprak parçası alıp emekli olmak için son bir zafere ihtiyacı var.',
    'BÜYÜK USTA': 'Tarikat bölünmek üzere. Bu düello, kardeşlerinin hâlâ onun peşinden gidip gitmeyeceğini belirleyecek.',
  },
  tilt: {
    'MAVİ ŞÖVALYE': 'Topraksız bir ikinci oğul. Turnuvanın ödülü kendi malikânesine sahip olmasının tek yolu.',
    'KIZIL MAREŞAL': 'Kralın mareşali. Bir taşra şövalyesine yenilirse sarayın alay konusu olacak.',
    'YEŞİL ŞÖVALYE': 'Bir değirmencinin kızıyla nişanlı. Kızın babası evliliğe ancak bir turnuva zaferiyle izin verecek.',
    'KARA ŞÖVALYE': 'Armasını kimse tanımıyor. Babasını öldüren adamı bulmak için her turnuvaya giriyor.',
    'GEZGİN ŞÖVALYE': 'Atından başka mülkü yok. Kaybederse atını da kazanan alacak.',
    'TURNUVA ŞAMPİYONU': 'Üç yıldır yenilmedi. Kraliçenin mendili onun için sallanıyor ve kraliçeyi hayal kırıklığına uğratmak yok.',
  },
  olympus: {
    'HERAKLES': 'Bir öfke nöbetinde kendi ailesine kıydı. On iki görev bile yetmedi. Affı Olimpos\'ta arıyor.',
    'AKHİLLEUS': 'Annesi onu ölümsüz yapmaya çalıştı ama topuğunu unuttu. Eksik kalan ölümsüzlüğü tanrılardan almak istiyor.',
    'PERSEUS': 'Annesini zorla evlendirmek isteyen bir kraldan kurtardı. Şimdi tanrıların onu da alıp almayacağını sınıyor.',
    'THESEUS': 'Bir uçurumdan itildi ve adı unutulmak üzere. Tanrıların önünde adını geri istiyor.',
    'HEPHAİSTOS': 'Kum saatini kendi elleriyle döktü. Eserinin kırılmasına izin vermeyecek.',
    'POSEİDON': 'Kardeşi Zeus\'un tahtına hep göz dikti. Ares\'in oyunu onun için bir fırsat.',
    'ATHENA': 'Ares\'in kardeşi ve en büyük rakibi. Ares\'e ondan önce bir ölümlünün ulaşmasını istemiyor.',
    'HADES': 'Kum saatindeki her ruh aslında onun. Ölüler kendisine dönmeli.',
    'ARES': 'Bu oyunu o başlattı. Kaybederse öteki tanrılar ona yüzyıllarca gülecek.',
    'ZEUS': 'Düzenin bekçisi. Bir ölümlünün tanrıların tahtına ulaşması bütün düzeni yıkar.',
  },
};
export function addEra(id, e) { ERAS[id] = e; }
