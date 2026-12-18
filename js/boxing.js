// New York, 1925: yeraltı boks gecesi. Eldiven, ipler, zil ve flaşlar. Kol kopmaz, kan burundan akar.
export function boxing({ Q, MS, FX, SFX, game, player, enemy, ctx, seg, dot, dust, popup, sparks }) {
  const RING = [52, 668];
  const scene = {
    colors: ['#07070d', '#2a2230', '#d8d0bc', '#8e8472'], sun: [240, 18, 26, '#fff4d0'],
    grade: ['#e8dcc8', '#fff4e2', '#d8c8b8'], loops: { crowd: .55, wind: .04 },
    lights: [['candle', 120, 214], ['candle', 600, 214]], rows: 3, crowd: ['#2a2a30', '#3a3226', '#4a4038', '#5a2a22', '#e8e0d0', '#2a3a4a'],
    gap: x => x % 180 > 168,
    sky({ box, repeat, rnd, mix }) {
      // sigara dumanı katmanları
      for (let i = 0; i < 26; i++) { const y = rnd(30, 120); box(rnd(-40, 480), y, rnd(60, 160), 2, mix('#2a2230', '#8a7a70', rnd(.1, .35))); }
      repeat(120, x => { box(x, 0, 4, 70, '#141018'); box(x + 1, 0, 2, 70, '#2a2430'); }, 30);
    },
    far({ box, line, repeat, point }) {
      // çelik çatı kafesi ve asılı projektörler
      box(0, 0, 720, 18, '#16121c');
      repeat(64, x => { line(x, 18, x + 32, 58, 2, '#2a2634'); line(x + 32, 58, x + 64, 18, 2, '#2a2634'); }, 0);
      box(0, 56, 720, 3, '#2e2a38');
      repeat(150, x => { line(x, 58, x, 74, 1, '#3a3442'); box(x - 6, 74, 13, 7, '#22202a'); point(x, 82, 8, '#fff0c0'); point(x, 82, 4, '#ffffff'); }, 40);
      // üst balkon
      box(0, 96, 720, 30, '#1c1820'); repeat(14, x => box(x, 98, 2, 26, '#2c2630')); box(0, 94, 720, 3, '#8a6a3a');
    },
    stand({ box, repeat, line, point, shape }) {
      // basamaklı tribünler, koridorlar ve basın locası
      for (let i = 0; i < 6; i++) box(0, 128 + i * 12, 720, 12, i % 2 ? '#2a2026' : '#241c22');
      repeat(180, x => { box(x + 168, 128, 12, 72, '#3a2e2a'); for (let y = 132; y < 198; y += 6) box(x + 170, y, 8, 1, '#5a4a3a'); });
      box(0, 198, 720, 4, '#6a4a2a'); repeat(9, x => box(x, 190, 2, 9, '#a88a5a')); line(0, 190, 720, 190, 1, '#c8a86a');
      repeat(240, x => { shape([[x + 20, 128], [x + 60, 110], [x + 100, 128]], '#30262c'); point(x + 60, 120, 6, '#e8c050'); }, 60);
    },
    arena({ box, repeat, line, point, w }) {
      // ring örtüsü, apron ve arka ipler
      box(0, 197, w, 12, '#14284a'); repeat(24, x => box(x, 201, 14, 2, '#e8e0d0'), 4);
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
    awn({ repeat, line, shape, point }) {
      repeat(160, x => { line(x, 0, x, 16, 1, '#100c14'); shape([[x - 14, 28], [x, 14], [x + 14, 28]], '#1e3a2a'); line(x - 14, 28, x + 14, 28, 1, '#3a6a4a'); point(x, 29, 5, '#fff4c8'); }, 20);
    },
    fore({ repeat, point, box, rnd }) {
      // ön sıra: şapkalı kafa siluetleri
      repeat(26, x => { const y = 262 + rnd(-2, 3); point(x, y, 13, '#0e0a10'); box(x - 8, y - 7, 16, 2, '#0e0a10'); box(x - 5, y - 11, 10, 5, '#0e0a10'); box(x - 5, y - 8, 10, 1, '#3a2a22'); });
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
  return { id: 'boxing', name: 'BOKS', sub: 'NEW YORK - 1925', teaches: 'Ritim ve ipler', intro: 'İplere sıkıştırma. Jab ile mesafe aç, açık görünce aparkat.',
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
