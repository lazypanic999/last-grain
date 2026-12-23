// Olimpos: bulutların üstünde mermer avlu, altın ışık ve tanrılar. Yıldırım düşer, tanrıların kanı altındır.
export function olympus({ Q, MS, FX, PAL, SFX, game, player, enemy, ctx, seg, dot, limb, polyOut, dust, popup, sparks, fxWorld, GROUND }) {
  const scene = {
    grade: ['#fff2dc', '#fffaf0', '#f0e4d0'], loops: { wind: .3, crowd: .14, bigfire: .08 },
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
