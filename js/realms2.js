// Dört yeni düello diyarı: plazma kılıç dojosu, neon siberpunk çatı, samuray-ninja bambu gecesi, korsan gemisi güvertesi.
// Hepsi registerRealm biçiminde; havuzlar, hikâye ve doğum/ölüm kartları LEGENDS2 içinde.

const glowBlade = (len, core = '#ffffff') => ({
  mid: 4, tip: len, reach: len + 14, glow: true,
  draw(g, A, C, F) {
    limb(g, A(-5), A(3), 2, '#1e1e26'); seg(g, A(-4, 1), A(2, 1), 1, '#a8b0c0'); dotP(g, A(3), 3, '#c8d0dc');
    const col = C.blade, hot = F && (F.state === 'active' || F.state === 'windup');
    g.save(); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = hot ? .42 : .28; limb(g, A(3), A(len), 6, col);
    g.globalAlpha = .7; limb(g, A(3), A(len), 3, col); g.restore();
    limb(g, A(4), A(len - 1), 1, core);
  },
});
let limb, seg, dotP;

export function plasma({ Q, MS, FX, SFX, game, player, enemy, ctx, dot, sparks, popup }) {
  const scene = {
    colors: ['#04040f', '#1c1440', '#3a3e52', '#14161e'], sun: [372, 64, 46, '#7ab8ff'],
    grade: ['#dfe8ff', '#e8e4ff', '#d8dcf0'], loops: { crowd: .12, wind: .05 }, lights: [['candle', 120, 196], ['candle', 600, 196]],
    rows: 1, crowd: ['#3a4a6a', '#5a3a6a', '#2a5a6a', '#c8c8d8'], gap: x => x % 160 > 112, grass: false, smooth: 12,
    sky({ point, rnd, shape, line }) {
      for (let i = 0; i < 260; i++) point(rnd(0, 500), rnd(0, 190), 1, i % 7 ? '#c8d0ff' : '#ffd8a0');
      for (let i = 0; i < 40; i++) point(rnd(60, 300), 40 + Math.sin(i * .4) * 20 + rnd(-6, 6), rnd(4, 10), '#2a1a4a');
      line(326, 70, 418, 58, 2, '#a8c8ff'); line(318, 74, 428, 60, 1, '#4a6aa8');
    },
    far({ box, shape, repeat, line, rnd, w }) {
      // istasyon gövdesi ve uzak modüller
      for (let x = 0; x < w; x += 2) { const y = 150 + Math.sin(x * .02) * 4; box(x, y, 2, 60, '#1a1c2a'); }
      repeat(120, x => { box(x, 118, 34, 50, '#262a3a'); box(x + 2, 120, 30, 2, '#4a5068'); for (let k = 0; k < 4; k++) box(x + 4 + k * 7, 128, 4, 3, k % 2 ? '#5ad8ff' : '#1a1c2a'); line(x + 17, 118, x + 17, 96, 1, '#4a5068'); box(x + 15, 94, 5, 3, '#ff5a6a'); }, 20);
    },
    stand({ box, repeat, line, shape }) {
      repeat(180, x => {
        box(x, 96, 180, 100, '#20222e'); box(x, 96, 180, 4, '#4a5068');
        for (let k = 0; k < 5; k++) { box(x + 8 + k * 34, 108, 28, 40, '#0c0d16'); box(x + 8 + k * 34, 108, 28, 1, '#5ad8ff'); box(x + 8 + k * 34, 147, 28, 1, '#2a8ab0'); }
        for (let y = 154; y < 192; y += 6) box(x, y, 180, 1, '#2a2c3a');
        box(x + 86, 100, 8, 92, '#2e3242'); box(x + 88, 100, 2, 92, '#6a7088');
        box(x, 186, 180, 2, '#5ad8ff'); box(x, 188, 180, 1, '#1a5a7a');
      });
    },
    arena({ box, repeat }) { repeat(40, x => { box(x, 190, 39, 18, '#2a2c3a'); box(x, 190, 39, 2, '#7a8098'); box(x + 2, 200, 35, 1, '#5ad8ff'); box(x, 207, 39, 1, '#0c0d16'); }); },
    detail({ box, repeat, point }) {
      repeat(240, x => { box(x - 3, 150, 6, 58, '#3a3e52'); box(x - 1, 150, 2, 58, '#8a90a8'); point(x, 148, 6, '#ff5ad8'); box(x - 8, 206, 16, 4, '#1a1c28'); }, 90);
      for (let x = 0; x < 720; x += 24) box(x, 230 + (x % 48 ? 0 : 14), 12, 1, '#3a6a8a');
    },
    awn({ repeat, line, point }) { repeat(90, x => { line(x, 0, x + 45, 18, 1, '#2a2e3e'); line(x + 45, 18, x + 90, 0, 1, '#2a2e3e'); point(x + 45, 19, 4, '#5ad8ff'); }); },
    fore({ box, repeat }) { repeat(60, x => { box(x, 262, 58, 8, '#0c0d16'); box(x + 4, 261, 50, 1, '#3a6a8a'); }); },
  };
  const plasmablade = glowBlade(30), plasmastaff = { ...glowBlade(26), reach: 42, draw(g, A, C, F) { glowBlade(26).draw(g, A, C, F); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; limb(g, A(-5), A(-24), 4, C.blade); g.restore(); limb(g, A(-6), A(-23), 1, '#ffffff'); } };
  const saber = { kind: 'cut', w: Q(-8, 60, 90, 160, 190, 200, 'wide', 3), a: Q(22, 60, 90, 70, 40, 20, 'lunge', 6), f: Q(14, 60, 90, 40, 20, -10, 'wide', 4), wind: 8, sever: .3 };
  const roster = [
    { kind: 'plasmaknight', name: 'IŞIK ŞÖVALYESİ', base: 'samurai', weapon: 'plasmablade', color: '#c8b898', metal: '#8a8070', blade: '#5ad8ff', body: 'gi', legs: 'hakama',
      attacks: ['Işık kesiği', 'Yükselen ışık', 'Dönen plazma', 'Yıldız yarığı'], stats: { speed: 1.05, armor: .04 }, special: MS({ ...saber, name: 'PLAZMA ATILIŞI', kind: 'dash', dmg: 15, wind: 10, sever: .5, cool: 300 }) },
    { kind: 'plasmarogue', name: 'KIZIL KILIÇ', base: 'ronin', weapon: 'plasmastaff', color: '#2a1a22', metal: '#3a3a44', blade: '#ff3a4a', body: 'gi', legs: 'hakama', skin: '#d8b098',
      attacks: ['Çift uç', 'Kızıl yay', 'Fırıl', 'Kızıl öfke'], stats: { speed: 1.12, armor: .02 } },
  ];
  return { id: 'plasma', name: 'PLAZMA DOJOSU', sub: 'YÖRÜNGE İSTASYONU - 3077', scene, roster, gear: { plasmablade, plasmastaff }, burnCut: true,
    teaches: 'Kilitlenme ve yanık kesikler', intro: 'Plazma çeliği keser, yarayı da yakar. Kılıçlar çarpışırsa saldırı tuşuna hızlı bas.',
    aiProfile: { power: 9.6, style: 'tempo', mix: 'dash', pattern: ['light', 'heavy', 'special'] }, unlock: ['<JK', 'Yıldız yarığı', 'cut', 15],
    hazards: [], ambient: 'plasmahum', swing: 'plasmaswing', clash: 'plasmaclash', flesh: 'plasmaburn', step: 'foot', beat: [118, [0, 6, 8, 14], [4, 12], [0, 8], .7, 1.4, 'perfect'],
    hud: center => center('PLAZMA YARALARI YAKAR    /    O  FIRLAT    T  MEYDAN OKU', 42),
    helmet(g, p, C, A, F) { dot(g, p.x, p.y, 11, '#10101a'); dot(g, p.x, p.y, 9, C.skin); if (F?.kind === 'plasmarogue') { for (let i = 0; i < 4; i++) seg(g, A(-3 + i * 2, 4), A(-4 + i * 2, 8), 1, '#2a1a22'); seg(g, A(1, -1), A(4, -2), 1, '#8a1a2a'); } else { dot(g, A(-2, 1).x, A(-2, 1).y, 9, C.cloth); dot(g, A(-1.5, 1.5).x, A(-1.5, 1.5).y, 6, '#6a5a48'); } seg(g, A(2, 0), A(3, 0), 1, '#140c10'); },
    finishers: [
      ['Işık hükmü', ['iaiW', 'iaiA', 'iaiF', 'chiburi'], (t, w, l) => { if (t === 1) SFX.play('plasmaon', { vol: .9 }); if (t === 2) { const J = l.joints(); sparks(J.neck.x, J.neck.y, 30, w.face); SFX.play('plasmaburn'); } }],
      ['Kızıl yarık', ['cleaveW', 'cleaveA', 'cleaveA', 'salute'], (t, w, l) => { if (t) { const J = l.joints(); sparks(J.neck.x, J.neck.y, 20, w.face); SFX.play('plasmaclash'); } }],
      ['Göğüs saplaması', ['impW', 'impA', 'impHold', 'impPull'], (t, w, l) => { if (t === 1) SFX.play('plasmaburn', { vol: 1 }); }],
    ] };
}

export function cyber({ Q, MS, FX, SFX, game, player, enemy, ctx, dot, sparks, popup }) {
  const scene = {
    colors: ['#06040f', '#3a1450', '#2a2a36', '#101016'], sun: [130, 58, 22, '#ff5ad8'],
    grade: ['#ffd8f8', '#e0e8ff', '#d8e0f8'], loops: { rain: .4, crowd: .14, wind: .12 }, lights: [['torch', 160, 168], ['torch', 560, 168]],
    rows: 1, crowd: ['#2a2a3a', '#3a1a4a', '#1a3a4a', '#4a4a5a'], gap: x => x % 140 < 96, grass: false, smooth: 16,
    sky({ box, rnd, repeat }) { repeat(70, x => box(x, rnd(20, 60), rnd(20, 50), 1, '#5a2a6a')); box(300, 40, 70, 18, '#1a1426'); box(304, 44, 62, 10, '#ff3a8a'); box(306, 46, 58, 6, '#ffb0d8'); },
    far({ box, repeat, rnd, w }) {
      repeat(26, x => { const h = rnd(60, 150), top = 200 - h; box(x, top, 24, h + 20, '#120e22'); for (let y = top + 6; y < 196; y += 7) for (let k = 0; k < 3; k++) if (rnd(0, 1) < .45) box(x + 3 + k * 7, y, 4, 3, rnd(0, 1) < .5 ? '#ff5ad8' : rnd(0, 1) < .5 ? '#5ad8ff' : '#ffd86a'); });
      repeat(150, x => { box(x, 60, 3, 140, '#1a1430'); box(x - 14, 72, 30, 14, '#0e0a1a'); box(x - 12, 74, 26, 10, '#5ad8ff'); box(x - 10, 77, 4, 4, '#0e0a1a'); box(x, 77, 10, 2, '#0e0a1a'); }, 60);
    },
    stand({ box, repeat, line, point }) {
      repeat(200, x => {
        box(x, 150, 200, 46, '#1e1e2a'); box(x, 150, 200, 2, '#4a4a5a');
        box(x + 10, 120, 40, 30, '#2e2e3c'); box(x + 14, 124, 32, 22, '#22222e'); for (let k = 0; k < 4; k++) line(x + 16, 127 + k * 5, x + 44, 127 + k * 5, 1, '#3a3a4a');
        box(x + 120, 96, 50, 26, '#0e0a1a'); box(x + 122, 98, 46, 22, '#ff3a8a'); box(x + 126, 102, 8, 14, '#ffe0f0'); box(x + 138, 102, 8, 14, '#ffe0f0'); box(x + 150, 102, 12, 6, '#ffe0f0');
        line(x + 145, 122, x + 145, 150, 1, '#3a3a4a'); point(x + 70, 140, 5, '#ffd86a');
        for (let k = 0; k < 200; k += 10) box(x + k, 140, 1, 10, '#4a4a5a'); box(x, 140, 200, 1, '#6a6a7a');
      });
    },
    arena({ box, repeat }) { repeat(48, x => { box(x, 192, 47, 16, '#2a2a36'); box(x, 192, 47, 1, '#ff5ad8'); box(x + 6, 199, 10, 2, '#5ad8ff'); }); },
    detail({ box, repeat, point }) { repeat(160, x => { box(x, 214, 30, 4, '#0a0a10'); for (let k = 0; k < 30; k += 3) box(x + k, 214, 1, 4, '#3a3a4a'); point(x + 34, 224, 6, '#5a2a6a'); }, 40); },
    awn({ repeat, line }) { repeat(70, x => { line(x, 0, x + 70, 6, 1, '#1a1a26'); }); },
    fore({ box, repeat }) { repeat(70, x => { box(x, 260, 68, 10, '#08080e'); box(x + 2, 259, 64, 1, '#ff5ad8'); }); },
  };
  const monokatana = { glow: true, mid: 10, tip: 22, curve: 14, reach: 44, draw(g, A, C, F) { limb(g, A(-6), A(2), 2, '#1a1a22'); seg(g, A(2, -2), A(2, 2), 2, '#3a3a44'); limb(g, A(2), A(22), 1, '#d8e0f0'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = F && F.state === 'active' ? .8 : .45; seg(g, A(3, 1), A(23, 1), 1, C.blade); g.restore(); } };
  const vibroknife = { mid: 6, tip: 12, reach: 34, draw(g, A, C, F) { limb(g, A(-3), A(2), 2, '#1a1a22'); limb(g, A(2), A(12), 2, '#8a90a0'); const j = F && F.state === 'active' ? Math.sin(Date.now() * .2) : 0; seg(g, A(3, 1 + j), A(13, 1 + j), 1, C.blade); } };
  const slash = { kind: 'cut', w: Q(-10, 50, 90, 170, 200, 210, 'wide', 4), a: Q(24, 60, 90, 60, 30, 10, 'lunge', 7), f: Q(16, 60, 90, 30, 10, -20, 'wide', 4), wind: 7, sever: .28 };
  const roster = [
    { kind: 'cybersamurai', name: 'KROM SAMURAY', base: 'samurai', weapon: 'monokatana', color: '#2a2a3a', metal: '#b8c0d0', blade: '#ff5ad8', body: 'armor', legs: 'hakama',
      attacks: ['Neon kesiği', 'Krom yay', 'Veri yarığı', 'Sistem çöküşü'], stats: { speed: 1.08, armor: .1 } },
    { kind: 'netrunner', name: 'AĞ KOŞUCUSU', base: 'thraex', weapon: 'vibroknife', color: '#1a3a4a', metal: '#5ad8ff', blade: '#5ad8ff', body: 'gi', legs: 'trousers', skin: '#c8a080',
      attacks: ['Titreşim', 'Ters bıçak', 'Glitch', 'Kısa devre'], stats: { speed: 1.3, armor: .02 }, special: MS({ ...slash, name: 'GLITCH ADIMI', kind: 'dash', dmg: 13, wind: 7, cool: 240 }) },
  ];
  return { id: 'cyber', name: 'NEON ÇATI', sub: 'NEO İSTANBUL - 2077 GECE', scene, roster, gear: { monokatana, vibroknife }, sparkCut: true,
    teaches: 'Hız ve kaygan zemin', intro: 'Yağmur çatıyı kaydırıyor. Sibernetik kollar kıvılcım saçarak kopar.',
    aiProfile: { power: 8.2, style: 'tempo', mix: 'dash', pattern: ['light', 'light', 'special'] }, unlock: ['>JJ', 'Veri yarığı', 'cut', 13],
    hazards: [], ambient: 'x_siren', swing: 'blade', clash: 'clash', step: 'foot', beat: [128, [0, 4, 8, 12], [4, 12], [2, 6, 10, 14], .8, 1.6, 'flashbulb'],
    weather: null, hud: center => center('KAYGAN ÇATI    /    O  FIRLAT    T  MEYDAN OKU', 42),
    helmet(g, p, C, A, F) { dot(g, p.x, p.y, 11, '#0a0a10'); dot(g, p.x, p.y, 9, C.skin); if (F?.kind === 'cybersamurai') { dot(g, A(-1, 1).x, A(-1, 1).y, 10, '#2a2a3a'); seg(g, A(0, 1), A(5, 1), 2, '#ff5ad8'); } else { dot(g, A(-1.5, 2).x, A(-1.5, 2).y, 7, '#5ad8ff'); seg(g, A(1, 1), A(4, 1), 1, '#ffd86a'); } },
    finishers: [
      ['Sistem kapat', ['behW', 'behA', 'behF', 'salute'], (t, w, l) => { if (t) { const J = l.joints(); sparks(J.neck.x, J.neck.y, 26, w.face); SFX.play('x_siren', { vol: .3 }); } }],
      ['Neon infaz', ['iaiW', 'iaiA', 'iaiF', 'chiburi'], (t, w, l) => { if (t === 2) { const J = l.joints(); sparks(J.neck.x, J.neck.y, 30, w.face); } }],
      ['Çatıdan aşağı', ['bash', 'bash', 'bash', 'salute'], (t, w, l) => { if (t === 2) { l.vx = w.face * 9; SFX.play('x_moto', { vol: .5 }); } }],
    ] };
}

export function ninja({ Q, MS, FX, SFX, game, player, enemy, ctx, dot, sparks, popup }) {
  const scene = {
    colors: ['#060a1c', '#2a3a5a', '#3a4636', '#141c12'], sun: [330, 66, 46, '#f4f0d8'],
    grade: ['#d8e0ff', '#e8ecff', '#d0d8e8'], loops: { wind: .2, crickets: .3 }, lights: [['candle', 110, 200], ['candle', 610, 200]],
    rows: 1, crowd: ['#141a22', '#1a2228', '#22282e'], gap: x => x % 200 < 60,
    sky({ point, rnd }) { for (let i = 0; i < 140; i++) point(rnd(0, 500), rnd(0, 120), 1, '#c8d0f0'); },
    far({ shape, box, repeat, line, rnd, w }) {
      shape([[0, 170], [60, 110], [130, 150], [210, 96], [300, 156], [380, 120], [w, 150], [w, 200], [0, 200]], '#1a2234');
      shape([[0, 186], [90, 140], [180, 176], [280, 132], [390, 180], [w, 160], [w, 210], [0, 210]], '#141c28');
      const px = 250; for (let k = 0; k < 5; k++) { box(px - 14 + k * 2, 110 + k * 14, 28 - k * 4, 3, '#0a0e18'); box(px - 8 + k * 2, 113 + k * 14, 16 - k * 4, 11, '#101624'); }
      line(px, 96, px, 110, 1, '#0a0e18');
    },
    stand({ box, repeat, rnd, line }) {
      for (let i = 0; i < 70; i++) { const x = rnd(0, 560), wd = rnd(3, 6), col = i % 3 ? '#1e3a22' : '#2a4a2a'; box(x, 40, wd, 160, col); box(x + 1, 40, 1, 160, '#3a6a3a'); for (let y = 50 + rnd(0, 20); y < 200; y += rnd(18, 30)) box(x - 1, y, wd + 2, 2, '#14281a'); line(x + wd, rnd(60, 160), x + wd + rnd(6, 14), rnd(50, 150), 1, '#2a5a2a'); }
      box(0, 182, 560, 14, '#1a2216');
    },
    arena({ box, repeat }) { repeat(30, x => { box(x, 194, 29, 12, '#3a2e22'); box(x, 194, 29, 1, '#6a5a40'); box(x + 14, 194, 1, 12, '#2a2018'); }); },
    detail({ box, repeat, point, line }) { repeat(230, x => { box(x - 4, 178, 8, 10, '#d8c8a0'); box(x - 3, 179, 6, 8, '#ffe8a0'); line(x, 188, x, 206, 1, '#2a2018'); point(x, 176, 4, '#2a2018'); }, 70); },
    awn({ repeat, line }) { repeat(60, x => { line(x, 0, x + 6, 30, 2, '#14281a'); line(x + 3, 10, x + 16, 16, 1, '#1e3a22'); }); },
    fore({ repeat, line, rnd }) { repeat(4, x => line(x, 270, x + 2, rnd(250, 270), 2, '#0e1a10')); },
  };
  const ninjato = { mid: 8, tip: 18, reach: 38, draw(g, A, C) { limb(g, A(-6), A(1), 2, '#1a1418'); seg(g, A(1, -2), A(1, 2), 2, '#2a2a2a'); limb(g, A(1), A(18), 2, C.blade); seg(g, A(2, 1), A(17, 1), 1, '#ffffff'); } };
  const roster = [
    { kind: 'shinobi', name: 'SHİNOBİ', base: 'ronin', weapon: 'ninjato', color: '#1a1a24', metal: '#3a3a44', blade: '#c8d0dc', body: 'gi', legs: 'hakama', skin: '#c8a080',
      attacks: ['Gölge kesiği', 'Ters kesik', 'Kunai', 'Gece düşüşü'], stats: { speed: 1.32, armor: 0 }, special: MS({ kind: 'dash', name: 'DUMAN ADIMI', w: Q(20, 0, 0, 70, 100, 30, 'low', 9), a: Q(30, 0, 0, 92, 96, 96, 'lunge', 7), f: Q(16, 0, 0, 130, 160, 170, 'lunge', 5), dmg: 13, wind: 9, sever: .4, cool: 260 }) },
    { kind: 'nightsamurai', name: 'GECE SAMURAYI', base: 'samurai', weapon: 'katana', color: '#3a1a1a', metal: '#1a1a22', blade: '#d8dee3', body: 'armor', legs: 'hakama',
      attacks: ['Kesa', 'Kiri-age', 'Ay yarığı', 'Tek nefes'], stats: { speed: 1.0, armor: .14 } },
  ];
  return { id: 'ninja', name: 'BAMBU GECESİ', sub: 'KYOTO DIŞI - 1580', scene, roster, gear: { ninjato },
    teaches: 'Tek nefes, tek kesik', intro: 'Bambular arasında ay ışığı. Bushido modunu açarsan ilk temiz kesik kazanır.',
    aiProfile: { power: 7.2, style: 'counter', mix: 'dash', pattern: ['special', 'light', 'heavy'] }, unlock: ['vJK', 'Gece düşüşü', 'cut', 14],
    hazards: [{ type: 'lantern', x: 60 }, { type: 'lantern', x: 660 }], ambient: 'x_owl', swing: 'blade', clash: 'clash', step: 'foot', beat: [84, [0, 10], [8], [0, 4, 12], .6, 1.2, 'x_tick'],
    hud: center => center('AY IŞIĞINDA SESSİZ    /    O  KUNAI GİBİ FIRLAT', 42),
    helmet(g, p, C, A, F) { if (F?.kind === 'shinobi') { dot(g, p.x, p.y, 11, '#0a0a10'); dot(g, p.x, p.y, 9, '#1a1a24'); seg(g, A(-1, 1), A(4, 1), 2, C.skin); seg(g, A(2, 1), A(3, 1), 1, '#140c10'); seg(g, A(-4, 2), A(-9, 0), 1, '#1a1a24'); } else { dot(g, p.x, p.y, 13, '#0a0a10'); dot(g, p.x, p.y, 11, '#2a1a1a'); dot(g, A(3, -2).x, A(3, -2).y, 5, '#8a1a1a'); seg(g, A(-6, 0), A(6, 0), 2, '#1a1a22'); limb(g, A(2, 4), A(5, 10), 1, '#c8a040'); } },
    finishers: [
      ['Gölgeden', ['behW', 'behA', 'behF', 'chiburi'], (t, w, l) => { if (t === 1) SFX.play('x_stick'); }],
      ['Ay yarığı', ['iaiW', 'iaiA', 'iaiF', 'chiburi'], (t, w, l) => { if (t === 2) SFX.play('x_owl', { vol: .5 }); }],
      ['Sessiz son', ['impW', 'impA', 'impHold', 'impPull'], () => {}],
    ] };
}

export function pirate({ Q, MS, FX, SFX, game, player, enemy, ctx, dot, sparks, popup, dust }) {
  const scene = {
    colors: ['#3a5a98', '#ffc88a', '#8a5a34', '#3a2414'], sun: [300, 118, 40, '#fff0b0'],
    grade: ['#fff0d8', '#ffe8c8', '#f0d0a8'], loops: { wind: .3, crowd: .12 }, lights: [['torch', 130, 160], ['torch', 590, 160]],
    rows: 1, crowd: ['#6a2a22', '#2a4a6a', '#c8b898', '#3a3a3a'], gap: x => x % 180 < 120, grass: false, smooth: 6,
    sky({ box, repeat, rnd }) { repeat(90, x => { const y = rnd(40, 100); box(x, y, 50, 2, '#ffe0b8'); box(x + 10, y + 3, 36, 1, '#ffd0a0'); }); },
    far({ box, shape, line, repeat, rnd, w }) {
      box(0, 140, w, 70, '#2a5a7a'); for (let y = 140; y < 210; y += 3) box(0, y, w, 1, y % 2 ? '#356a8a' : '#24506e');
      for (let i = 0; i < 300; i++) box(rnd(0, w), rnd(141, 200), rnd(2, 10), 1, i % 4 ? '#5a8aa8' : '#ffe0a0');
      shape([[40, 142], [90, 120], [150, 142]], '#2a4a3a'); shape([[420, 142], [470, 128], [520, 142]], '#2a4a3a');
      const sx = 330; shape([[sx - 30, 150], [sx + 30, 150], [sx + 24, 158], [sx - 24, 158]], '#2a1a12'); line(sx, 150, sx, 112, 1, '#1a120a'); shape([[sx - 14, 114], [sx + 14, 114], [sx + 12, 144], [sx - 12, 144]], '#e8dcc0'); box(sx - 6, 104, 12, 7, '#141414');
    },
    stand({ box, shape, line, repeat }) {
      repeat(240, x => {
        box(x + 116, 20, 6, 180, '#5a3a22'); box(x + 117, 20, 2, 180, '#8a6040');
        shape([[x + 70, 30], [x + 170, 30], [x + 160, 110], [x + 80, 110]], '#e8dcc0'); shape([[x + 80, 100], [x + 160, 100], [x + 160, 110], [x + 80, 110]], '#c8b890');
        for (let k = 0; k < 4; k++) line(x + 72 + k * 2, 34 + k * 20, x + 168 - k * 2, 34 + k * 20, 1, '#c8b890');
        line(x + 119, 22, x + 10, 190, 1, '#3a2a1a'); line(x + 119, 22, x + 230, 190, 1, '#3a2a1a');
        for (let k = 0; k < 8; k++) { line(x + 20 + k * 12, 180 - k * 18, x + 218 - k * 12, 180 - k * 18, 1, '#3a2a1a'); }
        box(x + 106, 12, 26, 14, '#141414'); box(x + 112, 15, 6, 6, '#e8e8e8');
        box(x, 168, 240, 30, '#5a3a22'); box(x, 168, 240, 3, '#8a6040'); for (let k = 0; k < 240; k += 30) { box(x + k + 10, 176, 14, 8, '#1a1a1a'); box(x + k + 22, 178, 8, 4, '#2a2a2a'); }
      });
    },
    arena({ box, repeat }) { repeat(60, x => { box(x, 190, 59, 18, '#6a4428'); box(x, 190, 59, 2, '#a87848'); box(x, 199, 59, 1, '#4a2e18'); box(x + 58, 190, 1, 18, '#3a2414'); }); },
    detail({ box, repeat, point, line }) {
      for (let y = 210; y < 270; y += 6) box(0, y, 720, 1, '#4a2e18');
      repeat(250, x => { box(x - 8, 196, 16, 12, '#4a3020'); box(x - 8, 196, 16, 2, '#8a6040'); box(x - 9, 200, 18, 1, '#2a1a0e'); point(x + 20, 204, 8, '#1a1a1a'); line(x + 14, 206, x + 30, 202, 3, '#2a2a2a'); }, 80);
    },
    awn({ repeat, line }) { repeat(110, x => { line(x, 0, x + 55, 26, 1, '#3a2a1a'); line(x + 55, 26, x + 110, 0, 1, '#3a2a1a'); }); },
    fore({ box, repeat }) { repeat(80, x => { box(x, 258, 78, 12, '#4a2e18'); box(x, 258, 78, 2, '#8a6040'); box(x + 76, 252, 4, 18, '#3a2414'); }); },
  };
  const cutlass = { mid: 9, tip: 11, curve: 18, reach: 40, draw(g, A, C) { limb(g, A(-5), A(1), 2, '#4a2a18'); seg(g, A(0, -3), A(1, 3), 1, '#c8a040'); seg(g, A(-4, -3), A(0, -3), 1, '#c8a040'); limb(g, A(1), A(14, 1), 2, C.blade); limb(g, A(14, 1), A(20, 3), 2, C.blade); seg(g, A(2, -1), A(19, 2), 1, '#ffffff'); } };
  const boardaxe = { mid: 14, tip: 18, reach: 38, draw(g, A, C) { limb(g, A(-6), A(18), 2, '#6a4428'); poly(g, [A(13, 0), A(18, -6), A(20, 1), A(16, 2)], C.metal); } };
  const roster = [
    { kind: 'buccaneer', name: 'KORSAN', base: 'thraex', weapon: 'cutlass', color: '#8a1a1a', metal: '#c8a040', blade: '#d8dee3', body: 'tunic', legs: 'trousers', skin: '#c8905a',
      attacks: ['Pala', 'Güverte kesiği', 'Halat sıçrayışı', 'Borda'], stats: { speed: 1.16, armor: .02 } },
    { kind: 'navyman', name: 'DONANMA SUBAYI', base: 'teuton', weapon: 'cutlass', color: '#1a2a5a', metal: '#e8c050', blade: '#e8ecf0', body: 'tunic', legs: 'trousers', cape: false,
      attacks: ['Subay kesiği', 'Düello saplaması', 'Kraliyet yayı', 'Teslim ol'], stats: { speed: 1.04, armor: .06 } },
  ];
  let rock = 0;
  return { id: 'pirate', name: 'KORSAN GÜVERTESİ', sub: 'KARAYİPLER - 1715', scene, roster, gear: { cutlass, boardaxe },
    teaches: 'Sallanan güverte', intro: 'Güverte dalgayla yatıyor. Yokuş aşağı vuruşlar daha uzağa gider.',
    aiProfile: { power: 4.6, style: 'brawl', mix: 'hook', pattern: ['heavy', 'light', 'light'] }, unlock: ['>KJ', 'Borda', 'cut', 14],
    hazards: [{ type: 'lantern', x: 70 }, { type: 'lantern', x: 650 }], ambient: 'x_creak', swing: 'blade', clash: 'clash', step: 'foot', beat: [104, [0, 6, 8], [4, 12], [0, 8, 14], .8, 1.5, 'timpani'],
    hud: center => center('GÜVERTE SALLANIYOR    /    O  FIRLAT    T  MEYDAN OKU', 42),
    rock: () => Math.sin(game.tick * .012) * .018,
    update() { rock = Math.sin(game.tick * .012); for (const F of [player, enemy]) if (!F.dead && F.state !== 'jump') F.x += rock * .22; if (game.tick % 400 === 0) SFX.play('x_creak', { vol: .4 }); if (game.tick % 640 === 300) SFX.play('x_splash', { vol: .3 }); },
    helmet(g, p, C, A, F) { dot(g, p.x, p.y, 11, '#140c08'); dot(g, p.x, p.y, 9, C.skin); if (F?.kind === 'navyman') { poly(g, [A(-7, 3), A(7, 3), A(4, 8), A(-4, 8)], '#141414'); seg(g, A(-6, 3), A(6, 3), 1, '#e8c050'); dot(g, A(-3, -1).x, A(-3, -1).y, 6, '#e8e8e8'); } else { poly(g, [A(-6, 2), A(6, 3), A(5, 6), A(-5, 6)], '#8a1a1a'); seg(g, A(-5, 3), A(-9, 0), 1, '#8a1a1a'); seg(g, A(1, 1), A(4, 0), 1, '#141414'); for (const [a, b, d] of [[1, -3, 4], [3, -4, 3]]) dot(g, A(a, b).x, A(a, b).y, d, '#2a1a12'); } seg(g, A(2, 0), A(3, 0), 1, '#140c10'); },
    finishers: [
      ['Denize at', ['grab', 'bash', 'bash', 'salute'], (t, w, l) => { if (t === 2) { l.vx = w.face * 12; SFX.play('x_splash', { vol: 1 }); } }],
      ['Direğe çivile', ['impW', 'impA', 'impHold', 'impPull'], (t, w, l) => { if (t === 1) SFX.play('g_stab'); }],
      ['Pala hükmü', ['behW', 'behA', 'behF', 'salute'], (t, w, l) => { if (t === 2) SFX.play('x_gun', { vol: .7 }); }],
    ] };
}

export function setRealms2Kit(k) { limb = k.limb; seg = k.seg; dotP = (g, p, d, c) => k.dot(g, p.x, p.y, d, c); poly = k.poly; }
let poly;

// ---------------- havuzlar, hikâye, kartlar ----------------
const V = (title, base, weapon, o = {}) => ({ title, base, weapon, ...o });
export const LEGENDS2 = {
  POOLS: {
    plasma: { names: ['KAEL', 'NYRA', 'ORIN', 'VEXA', 'TALOS', 'IRIS', 'DAX', 'SELE', 'RHEN', 'MIRO'], list: [
      V('IŞIK ŞÖVALYESİ', 'samurai', 'plasmablade', { helm: 'plasma', body: 'gi', legs: 'hakama', look: 'hair', pal: { blade: '#5ad8ff', cloth: '#c8b898', metal: '#8a8070' } }),
      V('YEŞİL ÇIRAK', 'samurai', 'plasmablade', { helm: 'plasma', body: 'gi', legs: 'hakama', look: 'hair', pal: { blade: '#6aff7a', cloth: '#a89878', metal: '#6a6050' }, stats: { speed: 1.1 } }),
      V('MOR USTA', 'samurai', 'plasmablade', { helm: 'plasma', body: 'gi', legs: 'hakama', look: 'hair', pal: { blade: '#c86aff', cloth: '#3a2a4a', metal: '#5a4a6a' }, stats: { armor: .06 } }),
      V('KIZIL KILIÇ', 'ronin', 'plasmastaff', { helm: 'plasma', body: 'gi', legs: 'hakama', pal: { blade: '#ff3a4a', cloth: '#2a1a22', metal: '#3a3a44' } }),
      V('SÜRGÜN', 'ronin', 'plasmablade', { helm: 'plasma', body: 'gi', legs: 'hakama', look: 'hair', pal: { blade: '#ffb03a', cloth: '#4a3a2a', metal: '#5a4a3a' }, stats: { speed: 1.16 } }),
      V('KIZIL LORD', 'ronin', 'plasmastaff', { boss: true, helm: 'plasma', body: 'armor', legs: 'hakama', pal: { blade: '#ff1a2a', cloth: '#141018', metal: '#22202a' }, stats: { armor: .12 } }),
    ] },
    cyber: { names: ['KAI', 'REN', 'NOVA', 'JAX', 'ZED', 'LUNA', 'KIRA', 'VOLT', 'ECHO', 'SAGE'], list: [
      V('KROM SAMURAY', 'samurai', 'monokatana', { helm: 'cyber', body: 'armor', legs: 'hakama', pal: { blade: '#ff5ad8', cloth: '#2a2a3a', metal: '#b8c0d0' } }),
      V('AĞ KOŞUCUSU', 'thraex', 'vibroknife', { helm: 'cyber', body: 'gi', legs: 'trousers', shield: 'none', pal: { blade: '#5ad8ff', cloth: '#1a3a4a', metal: '#5ad8ff' } }),
      V('SOKAK SAMURAYI', 'ronin', 'monokatana', { helm: 'cyber', body: 'gi', legs: 'trousers', look: 'hair', pal: { blade: '#ffd86a', cloth: '#3a1a2a', metal: '#8a8a9a' } }),
      V('ŞİRKET AJANI', 'samurai', 'monokatana', { helm: 'cyber', body: 'armor', legs: 'trousers', pal: { blade: '#5aff9a', cloth: '#141418', metal: '#3a3a44' }, stats: { armor: .14, speed: .96 } }),
      V('GLITCH', 'thraex', 'vibroknife', { helm: 'cyber', body: 'gi', legs: 'trousers', shield: 'none', look: 'hair', pal: { blade: '#ff3a8a', cloth: '#4a1a4a', metal: '#c8c8d8' }, stats: { speed: 1.34 } }),
      V('ŞİRKET CELLADI', 'samurai', 'monokatana', { boss: true, helm: 'cyber', body: 'armor', legs: 'hakama', pal: { blade: '#ff2a2a', cloth: '#0a0a10', metal: '#d8d8e8' }, stats: { armor: .16 } }),
    ] },
    ninja: { names: ['HANZO', 'KAGE', 'SAIZO', 'YUKI', 'TORA', 'GORO', 'AYAME', 'JIN', 'KOJIRO', 'RAIDEN'], list: [
      V('SHİNOBİ', 'ronin', 'ninjato', { helm: 'ninja', body: 'gi', legs: 'hakama', pal: { cloth: '#1a1a24' } }),
      V('GECE SAMURAYI', 'samurai', 'katana', { helm: 'ninja', body: 'armor', legs: 'hakama', pal: { cloth: '#3a1a1a', metal: '#1a1a22' } }),
      V('KUNOİÇİ', 'ronin', 'ninjato', { helm: 'ninja', body: 'gi', legs: 'hakama', pal: { cloth: '#3a1a2a' }, stats: { speed: 1.38 } }),
      V('DAĞ KEŞİŞİ', 'samurai', 'naginata', { helm: 'ninja', body: 'gi', legs: 'hakama', look: 'hair', pal: { cloth: '#d8d0c0' }, stats: { armor: .04 } }),
      V('RONİN AVCISI', 'samurai', 'katana', { helm: 'ninja', body: 'armor', legs: 'hakama', pal: { cloth: '#2a2a3a', metal: '#3a3a44' } }),
      V('GÖLGE USTASI', 'ronin', 'ninjato', { boss: true, helm: 'ninja', body: 'gi', legs: 'hakama', pal: { cloth: '#0a0a10', blade: '#a8b0c8' }, stats: { speed: 1.4 } }),
    ] },
    pirate: { names: ['JACK', 'ANNE', 'MARY', 'BARTOLOMEU', 'EDWARD', 'CHARLES', 'HENRY', 'WILLIAM', 'SAMUEL', 'ISABELA'], list: [
      V('KORSAN', 'thraex', 'cutlass', { helm: 'pirate', body: 'tunic', legs: 'trousers', shield: 'none', pal: { cloth: '#8a1a1a' } }),
      V('DONANMA SUBAYI', 'teuton', 'cutlass', { helm: 'pirate', body: 'tunic', legs: 'trousers', shield: 'none', pal: { cloth: '#1a2a5a', metal: '#e8c050' } }),
      V('BORDA ADAMI', 'viking', 'boardaxe', { helm: 'pirate', body: 'bare', legs: 'trousers', shield: 'none', look: 'hair', pal: { cloth: '#4a3a2a' }, stats: { armor: .02 } }),
      V('TOPÇU', 'murmillo', 'cutlass', { helm: 'pirate', body: 'tunic', legs: 'trousers', shield: 'none', look: 'hair', pal: { cloth: '#3a4a2a' } }),
      V('KADIN KORSAN', 'thraex', 'cutlass', { helm: 'pirate', body: 'tunic', legs: 'trousers', shield: 'none', pal: { cloth: '#2a4a6a' }, stats: { speed: 1.24 } }),
      V('KORSAN KAPTAN', 'teuton', 'cutlass', { boss: true, helm: 'pirate', body: 'tunic', legs: 'trousers', shield: 'none', pal: { cloth: '#2a0a0a', metal: '#e8c050' }, stats: { armor: .1 } }),
    ] },
  },
  CHAPTERS: {
    plasma: { era: 'YÖRÜNGE İSTASYONU - 3077', text: ['Kum saati seni yıldızların arasına fırlatıyor. Çelik yok, sadece ışıktan kılıçlar var.', 'Plazma kesiği yarayı yakar. Kılıçlar kilitlenirse saldırı tuşuna hızlı bas.'],
      rivals: ['Dojoya yeni katılan bir çırak. Kılıcını hâlâ titrek tutuyor.', 'Yeşil ışıklı bir gözcü. Hızlı ve sabırsız.', 'Mor kılıçlı usta. Savunması kırılmaz sanılıyor.', 'Kızıl Lord. Çift uçlu kılıcıyla dojoyu ele geçirdi.'],
      outro: 'Kızıl ışık sönüyor. İstasyonun camlarında kendi yansımanı görüyorsun.' },
    cyber: { era: 'NEO İSTANBUL - 2077', text: ['Yağmur, neon ve kirli bir çatı. Aşağıda şehir hiç uyumuyor.', 'Zemin kaygan, kollar sibernetik. Kopan kol kan değil kıvılcım saçar.'],
      rivals: ['Borcunu ödemek için dövüşen bir kurye.', 'Ağ koşucusu. Hareketlerini önceden okuyor.', 'Sokak samurayı. Kılıcını bir şirket ajanından çaldı.', 'Şirket celladı. Çatıdaki son engel.'],
      outro: 'Cellat çatıdan düşüyor. Neon tabelalar senin adını yazmaya başladı.' },
    ninja: { era: 'KYOTO DIŞI - 1580', text: ['Bambu ormanında ay ışığı. Burada kimse bağırmaz.', 'Gölgeler hızlıdır. Bushido modunda tek temiz kesik yeter.'],
      rivals: ['Genç bir shinobi. İlk görevi sensin.', 'Gece samurayı. Efendisinin intikamını arıyor.', 'Kunoiçi. Seni gülümseyerek izliyor.', 'Gölge ustası. Kimse yüzünü görmedi.'],
      outro: 'Ay bulutların arkasına giriyor. Bambular yeniden sessizleşiyor.' },
    pirate: { era: 'KARAYİPLER - 1715', text: ['Tuzlu rüzgâr ve sallanan bir güverte. Top sesleri ufukta.', 'Güverte yatınca dengen kayar. Silahını fırlatırsan geri alman gerekir.'],
      rivals: ['Tayfadan bir çaylak. Palası kendisinden büyük.', 'Donanma subayı. Kralın adına seni asmak istiyor.', 'Borda adamı. Baltasıyla direkleri bile kesiyor.', 'Korsan kaptan. Gemi de hazine de onun.'],
      outro: 'Kaptanın şapkası denize düşüyor. Tayfa sana dönüp bekliyor.' },
  },
  ERAS: {
    plasma: { from: 3040, to: 3077, places: ['MARS YÖRÜNGESİ', 'EUROPA', 'TİTAN', 'CERES', 'AY ÜSSÜ', 'GANYMEDE'], causes: ['Bir plazma kesiğiyle', 'Hava kilidi açılınca', 'Reaktör sızıntısında', 'Bir düelloda kilitlenme kırılınca', 'İstasyon yangınında'] },
    cyber: { from: 2060, to: 2077, places: ['NEO İSTANBUL', 'NEO TOKYO', 'KAİRO KUBBESİ', 'LAGOS', 'SEUL BLOĞU'], causes: ['Bir şirket ajanının elinde', 'Sibernetik reddetme sendromundan', 'Çatıdan düşerek', 'Bir ağ saldırısında beyni yanarak', 'Yağmurlu bir çatı düellosunda'] },
    ninja: { from: 1560, to: 1600, places: ['İGA', 'KOGA', 'KYOTO', 'NARA', 'OSAKA', 'EDO'], causes: ['Bir gece baskınında', 'Zehirli bir kunaiyle', 'Efendisi için seppuku yaparak', 'Bambu ormanında pusuya düşerek', 'Tek bir kesikle'] },
    pirate: { from: 1700, to: 1725, places: ['NASSAU', 'TORTUGA', 'PORT ROYAL', 'HAVANA', 'BRİSTOL', 'CARTAGENA'], causes: ['Bir borda çatışmasında', 'İskorbütten', 'Darağacında', 'Fırtınada denize düşerek', 'Bir top güllesiyle'] },
  },
  WHY: {
    plasma: { 'IŞIK ŞÖVALYESİ': 'Dojonun son öğrencisi. Kızıl Lord ustasını öldürdü. Işığın hâlâ yandığını kanıtlamak zorunda.', 'YEŞİL ÇIRAK': 'Ailesinin yaşadığı koloni istasyona bağlı. Dojo düşerse koloniye hava gitmeyecek.', 'MOR USTA': 'Yemin etti: dojoya giren hiçbir kızıl kılıç çıkamayacak.', 'KIZIL KILIÇ': 'Dojodan kovuldu. Şimdi onu yakıp yeniden kurmak istiyor.', 'SÜRGÜN': 'Gezegenini kaybetti. Kazanırsa istasyonda bir oda alacak.', 'KIZIL LORD': 'İstasyonu ele geçirdi. Son ışık kılıcı da sönerse kimse ona karşı koyamayacak.' },
    cyber: { 'KROM SAMURAY': 'Kollarını şirkete borçlu. Kazanmazsa kollarını geri alacaklar.', 'AĞ KOŞUCUSU': 'Şirketin verisini çaldı. Çatıdan kaçmanın tek yolu bu düello.', 'SOKAK SAMURAYI': 'Kız kardeşi şirketin laboratuvarında. Çatının sahibi ona yolu açacak.', 'ŞİRKET AJANI': 'Emir aldı: çatıdan kimse canlı inmeyecek.', 'GLITCH': 'Beynindeki çip her gece biraz daha yanıyor. Ameliyat parası bu dövüşte.', 'ŞİRKET CELLADI': 'Şirketin en pahalı silahı. Yenilirse onu da hurdaya çıkaracaklar.' },
    ninja: { 'SHİNOBİ': 'Klanı onu bu gece sınıyor. Başarısız olursa adı silinecek.', 'GECE SAMURAYI': 'Efendisi bir ninja tarafından öldürüldü. İntikam almadan uyuyamıyor.', 'KUNOİÇİ': 'Klanının borcunu ödemek için kiralık kılıç oldu.', 'DAĞ KEŞİŞİ': 'Tapınağını koruyor. Ormana giren her kılıç onun sorunu.', 'RONİN AVCISI': 'Başına konan ödül köyünü bir kış doyuracak.', 'GÖLGE USTASI': 'Kimse yüzünü görmedi. Görenlerin hiçbiri yaşamadı.' },
    pirate: { 'KORSAN': 'Tayfa ona bir hisse sözü verdi. Kazanırsa hazineden payını alacak.', 'DONANMA SUBAYI': 'Kral korsanların asılmasını istiyor. Başarısız olursa rütbesi sökülecek.', 'BORDA ADAMI': 'Kaptanın sağ kolu. Gemiye çıkan her düşman ona hesap verir.', 'TOPÇU': 'Kulakları top sesinden sağır. Tek bildiği dövüşmek.', 'KADIN KORSAN': 'Kimseye boyun eğmemek için denize açıldı. Bu güverte onun.', 'KORSAN KAPTAN': 'Gemisi, hazinesi ve adı. Hepsini bu düelloda ortaya koyuyor.' },
  },
};
