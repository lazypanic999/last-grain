// Olimpos: bulutların üstünde mermer avlu, altın ışık ve tanrılar. Yıldırım düşer, tanrıların kanı altındır.
export function olympus({ Q, MS, FX, PAL, SFX, game, player, enemy, ctx, seg, dot, limb, polyOut, dust, popup, sparks, fxWorld, GROUND }) {
  const scene = {
    colors: ['#2e58c0', '#ffe2a8', '#f4efe4', '#cbbfa8'], sun: [240, 60, 34, '#fffbe4'],
    grade: ['#fff2dc', '#fffaf0', '#f0e4d0'], loops: { wind: .3, crowd: .14, bigfire: .08 },
    lights: [['brazier', 118, 207], ['brazier', 602, 207]], rows: 2, crowd: ['#f4f0e6', '#e8c050', '#c8d8f0', '#e8b8c8', '#a8d0c0'],
    gap: x => x % 160 > 118,
    sky({ point, repeat, rnd, box }) {
      for (let i = 0; i < 40; i++) point(rnd(0, 480), rnd(4, 60), 1, '#fff8e8');
      repeat(52, x => { const y = rnd(96, 150); for (let k = 0; k < 4; k++) point(x + k * 9, y + rnd(-3, 3), rnd(14, 24), k % 2 ? '#fff4e0' : '#ffe8c8'); });
    },
    far({ shape, point, box, repeat, rnd, w, line }) {
      // bulut denizinden yükselen Olimpos zirvesi ve uzak tapınaklar
      shape([[180, 160], [290, 54], [318, 70], [360, 40], [470, 160]], '#8a92b8');
      shape([[290, 54], [304, 70], [318, 70], [334, 56], [360, 40], [346, 74], [300, 80]], '#f8f6ff');
      shape([[0, 160], [80, 104], [150, 160]], '#9aa2c4'); shape([[520, 160], [610, 96], [720, 160]], '#9aa2c4');
      box(340, 50, 20, 10, '#e8e0d0'); shape([[338, 50], [350, 44], [362, 50]], '#e8c050');
      repeat(30, x => point(x, 158 + rnd(-6, 6), rnd(20, 34), '#fffaf0'));
      repeat(30, x => point(x + 12, 170 + rnd(-4, 4), rnd(18, 30), '#f4ecdc'));
    },
    stand({ post, box, shape, line, repeat, point }) {
      // sütunlu revak, altın heykeller ve tahtlar
      repeat(280, x => {
        box(x, 186, 280, 12, '#e8e2d4'); box(x, 186, 280, 2, '#fffaf0');
        for (let i = 0; i < 7; i++) post(x + 8 + i * 40, 112, 12, 74, '#f4efe4');
        box(x - 4, 100, 288, 12, '#ece4d2'); box(x - 4, 100, 288, 2, '#ffd870');
        for (let i = 0; i < 18; i++) box(x + i * 16, 104, 8, 5, '#d8cfbc');
        shape([[x - 8, 100], [x + 140, 64], [x + 288, 100]], '#f4efe4'); shape([[x + 10, 97], [x + 140, 70], [x + 270, 97]], '#e2d8c4');
        point(x + 140, 86, 12, '#e8c050'); point(x + 140, 86, 7, '#fff0a0');
        line(x - 8, 100, x + 140, 64, 2, '#ffe090'); line(x + 140, 64, x + 288, 100, 2, '#ffe090');
        // altın heykel
        box(x + 46, 168, 14, 18, '#c8a040'); point(x + 53, 146, 8, '#e8c050'); box(x + 49, 150, 8, 18, '#e8c050'); line(x + 49, 152, x + 42, 136, 2, '#e8c050');
      }, -40);
    },
    arena({ box, repeat, w, line }) {
      // mermer döşeme, altın derzler
      repeat(40, x => { box(x, 190, 39, 18, x % 80 ? '#efe8da' : '#e4dccb'); box(x, 190, 39, 2, '#ffffff'); box(x + 39, 190, 1, 18, '#d8b860'); });
      for (let y = 214; y < 270; y += 12) line(0, y, w, y, 1, '#d8ccb4');
    },
    detail({ point, repeat, rnd, box, line }) {
      // zemine sızan bulutlar ve altın damarlar
      repeat(46, x => { const y = rnd(238, 262); for (let k = 0; k < 3; k++) point(x + k * 7, y + rnd(-2, 2), rnd(8, 16), '#fffdf6'); }, 10);
      for (let i = 0; i < 60; i++) { const x = rnd(0, 720), y = rnd(212, 262); line(x, y, x + rnd(6, 20), y + rnd(-3, 3), 1, '#e8c870'); }
    },
    awn({ repeat, line, point }) {
      // defne çelenkleri
      repeat(120, x => { for (let i = 0; i <= 12; i++) { const t = i / 12, y = 4 + Math.sin(t * Math.PI) * 16; point(x + t * 120, y, 5, i % 2 ? '#5a8a3a' : '#7aaa4a'); } point(x, 4, 6, '#e8c050'); }, 0);
    },
    fore({ repeat, point, rnd }) { repeat(24, x => { point(x, 266 + rnd(-2, 3), rnd(22, 34), '#ffffff'); point(x + 8, 270, rnd(16, 26), '#f4ecdc'); }); },
  };
  const ichor = (x, y, n, f) => { for (let i = 0; i < n; i++) sparks(x, y, 1, f); };
  const roster = [
    { kind: 'hero', name: 'YARI TANRI', base: 'hoplite', weapon: 'dory', shield: 'round', color: '#2a5a8a', metal: '#e8c050', legs: 'greave',
      attacks: ['Mızrak', 'Kalkan ardı', 'Uzun hamle', 'Kahraman darbesi'], stats: { speed: 1.02, armor: 0.14 }, special: { name: 'KAHRAMAN İTİŞİ', kb: 10 } },
    { kind: 'god', name: 'TANRI', base: 'viking', weapon: 'hammer', shield: 'none', color: '#f4f0e6', metal: '#e8c050', body: 'bare', legs: 'trousers', skin: '#e0b898',
      attacks: ['İlahi darbe', 'Gök kırığı', 'Zeytin dalı', 'Kıyamet'], stats: { speed: 1.04, armor: 0.2, dmg: 1.15 }, special: { name: 'GÖK ÖFKESİ', kb: 9, dmg: 16 } },
  ];
  function bolt(x) {
    const pts = []; let px = x + (Math.random() - .5) * 60;
    for (let y = 0; y <= GROUND; y += 12) { pts.push({ x: px, y }); px += (Math.random() - .5) * 18 + (x - px) * .25; }
    pts.push({ x, y: GROUND }); game.bolt = { x, t: 12, pts }; game.flash = .8; game.lightning = 1; SFX.play('thunder', { vol: 1 });
  }
  function reset() { SFX.play('olympus', { vol: .6 }); }
  return { id: 'olympus', name: 'OLİMPOS', sub: 'TANRILARIN AVLUSU', teaches: 'Her şey bir arada', intro: 'Tanrılar acımaz. Yıldırım düşmeden önce yer değiştir.',
    aiProfile: { power: 99, style: 'counter', mix: 'armor', pattern: ['heavy', 'special', 'light'] }, unlock: ['KKI', 'Tanrı vuruşu', 'dash', 22],
    scene, roster, gear: {}, ambient: 'heaven', beat: [84, [0, 8, 10], [4, 12], [0, 6, 14], .74, 1.5, 'gongswell'],
    swing: 'whoosh', clash: 'metalhit', step: 'gravel', lightning: true, reset,
    rays: { palette: ['#1a0e04', '#4a2a08', '#8a5a18', '#d8a040', '#ffd880', '#fff4d0', '#ffffff'], flip: false, alpha: .8 },
    hazards: [{ type: 'brazier', x: 60 }, { type: 'brazier', x: 660 }], birds: ['#f4f0e6', '#e8e0d0', '#d8d0c0', '#c8c0b0', '#b8b0a0', '#a8a090', '#989080'], birdCall: 'g_wings',
    hud: center => center('YILDIRIM UYARISINDA YER DEĞİŞTİR', 42),
    helmet(g, p, C, A) { dot(g, p.x, p.y, 11, '#140c10'); dot(g, p.x, p.y, 9, C.skin); dot(g, A(-1.5, 1.5).x, A(-1.5, 1.5).y, 7, '#e8e8f0'); seg(g, A(2, 0), A(3, 0), 1, '#24151b'); },
    armor(g, J, C) { seg(g, J.neck, J.hip, 3, C.cloth); seg(g, J.sh, J.hip, 1, C.gold); dot(g, J.sh.x, J.sh.y, 5, C.gold); },
    finishers: [
      ['GÖKTEN YILDIRIM', ['bash', 'impW', 'impA', 'behF'], (t, w, l) => { if (t === 1) { bolt(l.x); ichor(l.x, 200, 18, w.face); } if (t === 2) { l.ignite?.(); popup('ZEUS GÖRDÜ', l.x, 160, '#ffe27a'); } }],
      ['TARTAROS', ['grab', 'bash', 'bash', 'kick'], (t, w, l) => { if (t === 2) { l.vx = w.face * 12; dust(l.x, 30); SFX.play('heaven', { vol: .7 }); } }],
      ['ALTIN KAN', ['impW', 'impA', 'behW', 'behA'], (t, w, l) => { if (t) { ichor(l.x, 210, 30, w.face); SFX.play('g_stab'); } }],
    ] };
}
