// Las Vegas, 1985: canlı yayınlanan şampiyonluk gecesi. Neon, TV ışık rigi, eldiven, ipler, zil ve flaşlar. Kol kopmaz.
export function boxing({ Q, MS, FX, SFX, game, player, enemy, ctx, seg, dot, dust, popup, sparks }) {
  const RING = [52, 668];
  const scene = {
    colors: ['#0c0618', '#3a0e3a', '#e0dcd4', '#9a94a0'], sun: [240, 14, 24, '#fffbe8'],
    grade: ['#e8dcc8', '#fff4e2', '#d8c8b8'], loops: { crowd: .55, wind: .04 },
    lights: [['candle', 120, 214], ['candle', 600, 214]], rows: 3, crowd: ['#e83a8a', '#1ea8c8', '#f4f0e6', '#ffe03a', '#2a2a30', '#6a2aa8'],
    gap: x => x % 180 > 168,
    sky({ box, repeat, rnd, mix, point }) {
      // kumarhane gecesi: mor gök, uzak neon parıltısı
      for (let y = 0; y < 120; y += 3) box(0, y, 520, 3, mix('#0c0618', '#3a0e3a', y / 120));
      for (let i = 0; i < 60; i++) point(rnd(0, 500), rnd(0, 60), 1, '#e8d8ff');
      repeat(46, x => { const h = rnd(30, 90); box(x, 120 - h, 30, h, '#140c22'); for (let k = 0; k < 6; k++) box(x + 4 + (k % 3) * 8, 126 - h + Math.floor(k / 3) * 10, 4, 3, pick2(rnd)); }, 0);
      function pick2(r) { return ['#ff3aa8', '#3ae8ff', '#ffe03a', '#2a1a3a'][Math.floor(r(0, 4))]; }
    },
    far({ box, line, repeat, point, rnd }) {
      // arena çatısı, dev neon tabelalar ve skor ekranı
      box(0, 0, 720, 20, '#0e0818');
      repeat(64, x => { line(x, 20, x + 32, 50, 2, '#2a2236'); line(x + 32, 50, x + 64, 20, 2, '#2a2236'); });
      box(0, 48, 720, 3, '#3a3048');
      const neon = (x, y, w, c) => { box(x - 2, y - 2, w + 4, 16, '#1a0e24'); box(x, y, w, 2, c); box(x, y + 10, w, 2, c); box(x, y, 2, 12, c); box(x + w - 2, y, 2, 12, c); for (let i = 6; i < w - 6; i += 7) box(i + x, y + 4, 4, 4, c); };
      neon(60, 62, 110, '#ff3aa8'); neon(300, 58, 120, '#3ae8ff'); neon(550, 62, 110, '#ffe03a');
      box(330, 80, 60, 22, '#0a0a10'); box(332, 82, 56, 18, '#1a2a1a'); for (let i = 0; i < 6; i++) box(336 + i * 9, 87, 6, 8, '#6aff6a');
      box(0, 104, 720, 22, '#1c1424'); repeat(12, x => box(x, 106, 2, 18, '#2c2034')); box(0, 102, 720, 3, '#c83a8a');
    },
    stand({ box, repeat, line, point, shape }) {
      // basamaklı koltuklar, koridorlar, TV kamera platformları
      for (let i = 0; i < 6; i++) box(0, 128 + i * 12, 720, 12, i % 2 ? '#2a1a2a' : '#241626');
      repeat(180, x => { box(x + 168, 128, 12, 72, '#3a2a3a'); for (let y = 132; y < 198; y += 6) box(x + 170, y, 8, 1, '#5a4a5a'); });
      box(0, 198, 720, 4, '#4a2a4a'); repeat(9, x => box(x, 190, 2, 9, '#a8a8b8')); line(0, 190, 720, 190, 1, '#d8d8e8');
      for (const x of [120, 600]) { box(x - 14, 150, 28, 40, '#1a1a22'); box(x - 10, 140, 20, 12, '#2a2a34'); box(x + 8, 143, 10, 6, '#0a0a10'); point(x + 13, 146, 4, '#3a5aff'); point(x - 6, 144, 2, '#ff3a3a'); }
    },
    arena({ box, repeat, line, point, w }) {
      // ring örtüsü, apron ve arka ipler
      box(0, 197, w, 12, '#b01e3a'); repeat(24, x => box(x, 201, 14, 2, '#f4f0e6'), 4);
      for (const [x, c] of [[RING[0] - 8, '#b02a22'], [RING[1] + 2, '#1e4ab0']]) { box(x, 150, 6, 50, '#d8d0c0'); box(x - 1, 150, 8, 4, c); box(x - 1, 168, 8, 4, c); box(x - 1, 186, 8, 4, c); }
      for (const y of [160, 174, 188]) { line(RING[0] - 4, y, RING[1] + 4, y, 2, '#8a1e1a'); line(RING[0] - 4, y - 1, RING[1] + 4, y - 1, 1, '#e8e0d0'); }
      repeat(60, x => point(x + 30, 232, 10, '#c8beaa'), 0);
    },
    detail({ box, point, repeat, rnd, line }) {
      // reçine izleri, köşe tabureleri, kova ve havlu
      for (let i = 0; i < 140; i++) box(rnd(20, 700), rnd(214, 264), rnd(2, 8), 1, '#b4aa96');
      for (const [x, c] of [[30, '#b02a22'], [690, '#1e4ab0']]) {
        box(x - 6, 226, 12, 3, '#5a3a22'); for (const d of [-5, 4]) box(x + d, 229, 2, 13, '#3a2414');
        box(x - 4, 214, 8, 9, '#8a8a92'); box(x - 4, 214, 8, 2, '#c8c8d0'); line(x + 6, 222, x + 10, 238, 3, '#f4ece0'); point(x, 226, 4, c);
      }
    },
    awn({ repeat, box, point, line }) {
      // TV ışık rigi: kare kafes ve sıra sıra projektörler
      box(0, 0, 720, 6, '#0e0a14'); box(0, 18, 720, 3, '#2a2436');
      repeat(24, x => { line(x, 6, x + 12, 18, 1, '#2a2436'); line(x + 12, 18, x + 24, 6, 1, '#2a2436'); });
      repeat(30, x => { box(x + 9, 21, 10, 7, '#1a1620'); point(x + 14, 29, 6, '#fffbe8'); point(x + 14, 29, 3, '#ffffff'); }, 4);
    },
    fore({ repeat, point, box, rnd }) {
      // ön sıra: 80'ler saçları ve kasketleri
      repeat(26, x => { const y = 262 + rnd(-2, 3), k = Math.floor(rnd(0, 3)); point(x, y, k === 1 ? 17 : 13, '#0e0a10');
        if (k === 0) { box(x - 6, y - 8, 12, 4, '#0e0a10'); box(x + 4, y - 6, 6, 2, '#0e0a10'); } });
    },
  };
  const punch = (w, a) => ({ w, a, f: a, sever: 0 });
  const jab = punch(Q(6, 64, 130, 12, 122, 92), Q(20, 60, 118, 88, 92, 90, 'wide'));
  const cross = punch(Q(-6, 78, 104, -30, 30, 90), Q(26, 52, 122, 92, 104, 98, 'lunge'));
  const upper = punch(Q(27, 50, 80, -20, 30, 55, 'low', 8), Q(16, 52, 108, 88, 132, 154));
  const roster = [
    { kind: 'slugger', name: 'AĞIR SIKLET', base: 'brawler', color: '#1a1a1a', metal: '#d8c8a8', body: 'bare', legs: 'trousers', weapon: 'glove',
      attacks: ['Jab', 'Kroşe', 'Aparkat', 'Bomba'], stats: { armor: 0.08, speed: 1.02 },
      idle: Q(14, 64, 132, 44, 148, 138, 'wide'), block: Q(12, 58, 150, 58, 158, 156, 'wide'),
      light: [{ ...jab, wind: 5, kb: 1 }, { ...cross, kb: 1.5 }, { ...upper, knock: true }],
      heavy: { ...cross, wind: 15, dmg: 19, kb: 4 }, special: MS({ ...upper, name: 'ÇENEYE APARKAT', dmg: 19, knock: true, wind: 11, cool: 170 }) },
    { kind: 'outboxer', name: 'KAÇAK BOKSÖR', base: 'cutpurse', color: '#e8e0d0', metal: '#d8c8a8', body: 'bare', legs: 'trousers', weapon: 'glove',
      attacks: ['Hızlı jab', 'Çift jab', 'Sol kroşe', 'Düz sağ'], stats: { armor: 0, speed: 1.3 },
      idle: Q(10, 66, 128, 40, 142, 134, 'wide'), block: Q(10, 58, 150, 58, 158, 156, 'wide'),
      light: [{ ...jab, wind: 4, kb: 1 }, { ...jab, wind: 4, dmg: 7 }, { ...cross, kb: 1.2 }],
      heavy: { ...cross, wind: 12, dmg: 15 }, special: MS({ ...jab, name: 'KELEBEK ADIMI', kind: 'dash', dmg: 12, wind: 7, cool: 160 }) },
  ];
  let ropeT = [0, 0];
  function bell() { SFX.play('ringbell', { vol: .9 }); }
  function reset() { ropeT = [0, 0]; setTimeout(bell, 300); for (const F of [player, enemy]) F.shieldType = 'none'; }
  function update() {
    // ipler: hızla gelen dövüşçüyü geri fırlatır
    [player, enemy].forEach((F, i) => {
      if (ropeT[i] > 0) ropeT[i]--;
      const out = F.x < RING[0] + 4 ? 1 : F.x > RING[1] - 4 ? -1 : 0;
      if (out && F.vx * out < -1.1 && !ropeT[i] && !F.dead) {
        F.vx = out * Math.min(5, Math.abs(F.vx) * 1.1 + 1); ropeT[i] = 30;
        popup('İPLER', F.x, 176, '#ffe08a'); SFX.play('fist', { vol: .5, rate: .6 }); game.feedback(.3, 2, out);
      }
    });
  }
  function drawFront() {
    // ön ipler ve köşe direkleri (dövüşçülerin önünde, yarı saydam)
    ctx.save(); ctx.globalAlpha = .82;
    for (const y of [222, 236]) { ctx.fillStyle = '#7a1a16'; ctx.fillRect(RING[0] - 30, y, RING[1] - RING[0] + 60, 2); ctx.fillStyle = '#efe6d6'; ctx.fillRect(RING[0] - 30, y, RING[1] - RING[0] + 60, 1); }
    ctx.restore();
    for (const [x, c] of [[RING[0] - 34, '#b02a22'], [RING[1] + 28, '#1e4ab0']]) {
      ctx.fillStyle = '#0e0a10'; ctx.fillRect(x - 1, 196, 9, 72); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(x, 196, 7, 72);
      ctx.fillStyle = c; for (const y of [214, 228]) ctx.fillRect(x - 1, y, 9, 8);
    }
  }
  return { id: 'boxing', name: 'BOKS', sub: 'LAS VEGAS - 1985', teaches: 'Ritim ve ipler', intro: 'İplere sıkıştırma. Jab ile mesafe aç, açık görünce aparkat.',
    aiProfile: { power: 5.5, style: 'tempo', mix: 'counter', pattern: ['light', 'light', 'special'] }, unlock: ['JKI', 'Bir iki', 'bash', 15],
    scene, roster, gear: {}, ambient: 'ringwhistle', beat: [104, [0, 6, 8, 14], [4, 12], [2, 10], .9, 1.3, 'goblet'],
    swing: 'fist', clash: 'fist', flesh: 'fist', step: 'foot', noSever: true,
    rays: { palette: ['#000000', '#0e0c10', '#2a2428', '#5a5048', '#a8a090', '#f0e8d8', '#ffffff'], flip: true, alpha: .45 },
    hazards: [], reset, update, drawFront,
    hud: center => center('İPLER GERİ FIRLATIR    /    JAB JAB APARKAT', 42),
    helmet(g, p, C, A) { dot(g, p.x, p.y, 11, '#140c10'); dot(g, p.x, p.y, 9, C.skin); dot(g, A(-1.5, 1.5).x, A(-1.5, 1.5).y, 7, C.hair || '#1a1210'); seg(g, A(2, 0), A(3, 0), 1, '#24151b'); },
    armor(g, J, C) { seg(g, J.hip, { x: J.hip.x, y: J.hip.y - 2 }, 5, C.cloth); seg(g, { x: J.hip.x - 3, y: J.hip.y - 2 }, { x: J.hip.x + 3, y: J.hip.y - 2 }, 1, C.gold); },
    finishers: [
      ['NAKAVT', ['bash', 'impA', 'impW', 'behF'], (t, w, l) => { if (t === 2) { setTimeout(bell, 400); popup('ON!', l.x, 168, '#ffd84a'); } if (t) SFX.play('flashbulb', { vol: .8 }); }],
      ['İPLERE ASILDI', ['grab', 'bash', 'bash', 'kick'], (t, w, l) => { if (t === 2) { l.vx = w.face * 9; dust(l.x, 14); SFX.play('flashbulb'); } }],
      ['SON APARKAT', ['impW', 'impA', 'behW', 'behA'], (t, w, l) => { if (t) { l.vx = w.face * t * 2; sparks(l.x, 196, 14, w.face); SFX.play('fist'); } }],
    ] };
}
