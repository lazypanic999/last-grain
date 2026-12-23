// Vahşet ve vuruş çeşitliliği.
// Her hafif/ağır saldırı, silah ailesine göre bir "torba"dan bir varyasyon çeker; torba boşalana kadar aynı
// varyasyon tekrar gelmez ve torba yenilenince son çekilen başa gelmez. Varyasyon pozu (yüksek/alçak/ters),
// zamanlamayı (seri ya da ağır), hasarı ve vuruşun sonucunu (kanama, sendeleme, yere serme, sakatlama) değiştirir.
// Ayrıca ekrana sıçrayan kan ve düşük canda nabız gibi atan kırmızı kenar burada çizilir.
// Oyun hissi kuralları: tools/opengame/skills-v2/game/references/game-feel-craft.md (ağır vuruş: donma + kısa ağır çekim + tepme).

// pose: [açı kayması (derece), kalça yüksekliği]. fam: hangi silah aileleri kullanır (blade / pierce / blunt).
// wind/rec/dmg/kb/stun/lunge/sever: saldırının değerlerine çarpan. stop/shake: donma ve sarsıntı çarpanı.
// bleed: kanama karesi, blood: ek kan, slow: sakatlık karesi, knock: yere serer, reel: sendeletir.
export const VARIANTS = {
  light: [
    { id: 'quick', name: 'SERİ KESİK', fam: ['blade', 'pierce'], pose: [8, -1], wind: 0.72, rec: 0.85, dmg: 0.8, kb: 0.7, stun: 0.8, stop: 0.8 },
    { id: 'deep', name: 'DERİN KESİK', fam: ['blade'], pose: [-12, 2], wind: 1.18, lunge: 1.25, dmg: 1.2, bleed: 140, blood: 1.6, stop: 1.2 },
    { id: 'pommel', name: 'KABZA DARBESİ', fam: ['blade', 'pierce', 'blunt'], pose: [-34, 0], wind: 0.85, lunge: 0.55, dmg: 0.7, kb: 1.6, stun: 1.5, reel: true, blunt: true, shake: 1.3 },
    { id: 'rake', name: 'YIRTAN KESİK', fam: ['blade'], pose: [24, -2], dmg: 1, bleed: 70, blood: 1.3 },
    { id: 'shin', name: 'BACAĞA', fam: ['blade', 'pierce', 'blunt'], pose: [-26, 4], dmg: 0.9, sever: 1.6, slow: 120 },
    { id: 'jab', name: 'DÜRTME', fam: ['pierce'], pose: [2, 0], wind: 0.7, lunge: 1.3, dmg: 0.85, bleed: 60, blood: 1.2 },
    { id: 'rib', name: 'KABURGAYA', fam: ['blunt', 'pierce'], pose: [-8, 2], dmg: 1.1, kb: 1.3, stun: 1.3, shake: 1.25 },
    { id: 'skull', name: 'KAFAYA', fam: ['blunt'], pose: [18, -2], wind: 1.15, dmg: 1.2, stun: 1.4, reel: true, shake: 1.4 },
  ],
  heavy: [
    { id: 'cleave', name: 'YARMA', fam: ['blade'], pose: [16, -1], wind: 1.1, dmg: 1.15, sever: 1.6, bleed: 170, blood: 2, stop: 1.3, shake: 1.2, gush: true },
    { id: 'crush', name: 'EZME', fam: ['blunt', 'blade'], pose: [26, -2], wind: 1.22, dmg: 1.1, kb: 1.6, knock: true, stop: 1.4, shake: 1.5, slam: true },
    { id: 'impale', name: 'ŞİŞLEME', fam: ['pierce', 'blade'], pose: [-6, 1], wind: 1.05, lunge: 1.45, dmg: 1.1, bleed: 220, blood: 1.8, stop: 1.35, gush: true },
    { id: 'sweep', name: 'SÜPÜRME', fam: ['blade', 'pierce', 'blunt'], pose: [-36, 5], dmg: 0.9, kb: 1.25, knock: true, slow: 160, shake: 1.2 },
    { id: 'feint', name: 'ALDATMACA', fam: ['blade', 'pierce', 'blunt'], pose: [12, 0], wind: 0.68, dmg: 0.92, guard: true, stop: 1.1 },
    { id: 'execution', name: 'İNFAZ DARBESİ', fam: ['blade', 'blunt'], pose: [34, -3], wind: 1.35, dmg: 1.35, sever: 2, blood: 2.2, bleed: 120, stop: 1.6, shake: 1.6, slam: true, gush: true },
  ],
};

// ağır varyasyonların kendi silueti: [lean, wu, wf, sw, hy] kuruluş, vuruş, devam. Kalkan kolu ve bacaklar asıl saldırıdan gelir.
// Mızrakta yalnızca şişleme kullanılır; diğerleri mızrağın kendi duruşunu kaydırır.
const SHAPE = {
  cleave: [[-20, 172, 204, 232, 4], [32, 70, 42, 26, 5], [40, 38, 6, -14, 7]],         // omuzdan kalçaya
  crush: [[-26, 158, 206, 262, 5], [36, 74, 46, 24, 7], [46, 44, 8, -24, 11]],          // iki büklüm balyoz inişi
  impale: [[-10, -40, 36, 92, 6], [34, 84, 92, 92, 5], [40, 88, 93, 93, 6]],           // düz saplama
  sweep: [[-6, -58, -84, -100, 9], [30, 62, 48, 44, 11], [34, 118, 136, 148, 10]],     // yerden yatay biçme
  feint: [[26, 34, 8, -26, 7], [2, 138, 168, 178, 3], [-8, 160, 190, 204, 2]],         // alttan yükselen kesik
  execution: [[-30, 182, 212, 244, 2], [42, 62, 28, 8, 9], [48, 30, -4, -20, 12]],     // geriden iki büklüm indirme
};
// hafif varyasyonların kendi kuruluşu ve bitişi. Vuruş anı (a) asıl saldırınınkidir: menzil ve isabet değişmez.
const LIGHT = {
  quick: [[5, 14, 104, 168, 1], [12, 104, 116, 66, 2]],            // yanak hizasından kısa kesik
  deep: [[-17, 122, 196, 244, 3], [30, 42, 12, -28, 7]],           // omuz üstünden aşağı
  pommel: [[-9, 66, 148, 226, 1], [20, 86, 100, 196, 3]],          // namlu geride, kabza önde
  rake: [[10, -34, 6, -58, 6], [-7, 128, 158, 194, 1]],            // yerden yukarı
  shin: [[20, -52, -12, 36, 10], [31, 66, 38, 10, 12]],            // çömelip bacağa
  jab: [[-5, -58, 48, 92, 3], [8, 24, 74, 94, 2]],                 // dirsek geride, düz dürtme
  rib: [[-6, -44, 26, -24, 5], [22, 108, 128, 118, 5]],            // yandan kaburgaya
  skull: [[-15, 146, 190, 232, 1], [31, 58, 30, 8, 6]],            // tepeden kafaya
};
// ağır vuruşların silaha göre kuruluşu ve bitişi [w, f]. Vuruş anı (a) SHAPE'ten ya da asıl saldırıdan gelir: menzil değişmez.
const HEAVY = {
  axe: {                                                             // balta: ağız ağır, gövde peşinden sürüklenir
    cleave: [[-24, 128, 214, 276, 5], [46, 20, -12, -38, 12]],
    crush: [[-32, 164, 226, 292, 3], [52, 34, -10, -36, 14]],
    sweep: [[-16, -76, -108, -84, 7], [22, 136, 172, 206, 5]],
    execution: [[-34, 172, 232, 300, 1], [54, 18, -18, -44, 15]],
    feint: [[18, 58, 30, -40, 9], [-14, 170, 206, 236, 1]],
  },
  mace: {                                                            // topuz: kısa kavis, omuzdan
    crush: [[-20, 118, 190, 236, 7], [38, 56, 30, -4, 9]],
    sweep: [[14, -84, -60, -18, 8], [16, 98, 150, 172, 7]],
    execution: [[-24, 150, 176, 204, 2], [46, 44, 14, -14, 12]],
    feint: [[-12, 96, 150, 190, 3], [20, 24, 66, 96, 6]],
  },
  spear: {                                                           // mızrak: sapı döndürüp biçer, alttan kaldırır
    sweep: [[-18, -62, -20, 18, 9], [24, 104, 122, 146, 8]],
    feint: [[22, -30, 40, 58, 8], [-10, 116, 128, 132, 1]],
    impale: [[-22, -72, 18, 90, 8], [44, 86, 92, 92, 8]],
  },
};
const AXES = new Set(['axe', 'daneaxe', 'poleaxe', 'teber']), MACES = new Set(['mace', 'hammer', 'club', 'sefax']);
// kesiğin yönü: [ileri, aşağı]
const DIR = { cleave: [0.55, 0.85], impale: [1, 0.02], sweep: [1, 0.2], feint: [0.4, -0.92], execution: [0.3, 0.95], quick: [1, -0.3], deep: [0.8, 0.6], rake: [0.6, -0.8], jab: [1, 0], shin: [1, 0.45] };
const shaped = (p, q) => p && ({ ...p, lean: q[0], wu: q[1], wf: q[2], sw: q[3], hy: q[4] });
const shift = (p, d, h) => p && ({ ...p, wu: p.wu + d, wf: p.wf + d, sw: p.sw + d * 0.8, hy: p.hy + h, lean: p.lean - d * 0.15 });

export function familyOf(F) {
  const st = F.moves?.style || '', w = F.weapon || '';
  if (['fist', 'glove', 'bottle', 'club', 'mace', 'hammer', 'sefax'].includes(w) || st === 'mace' || (F.moves?.mass || 1) >= 1.3 && !st.startsWith('spear') && st !== 'polearm' && st !== 'nodachi') return 'blunt';
  if (st.startsWith('spear') || st === 'bolt') return 'pierce';
  return 'blade';
}

// torba: tüm varyasyonlar karışık sırayla, son çekilen yeni torbanın başına gelmez
export function pickVariant(F, k, from = null, atk = null) {
  const fam = familyOf(F), list = VARIANTS[k].filter(v => v.fam.includes(fam));
  F._bag = F._bag || {}; F._last = F._last || {};
  let bag = F._bag[k];
  if (!bag || !bag.length || bag.fam !== fam) {
    bag = list.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    if (bag.length > 1 && bag[bag.length - 1] === F._last[k]) bag.unshift(bag.pop());
    bag.fam = fam; F._bag[k] = bag;
  }
  // zincirde: torbada kalanlardan, silahın şu an durduğu yerden en kısa yolla kurulanı seç; bir vuruşun bitişi sonrakinin kuruluşu olur
  if (from && atk?.w && bag.length > 1) {
    let best = bag.length - 1, bd = 1e9;
    bag.forEach((v, i) => { if (v === F._last[k]) return; const w = applyVariant(atk, v, fam, F.weapon).w, d = Math.abs(w.wu - from.wu) + Math.abs(w.wf - from.wf) * .7 + Math.abs(w.sw - from.sw) * .5; if (d < bd) { bd = d; best = i; } });
    bag.push(bag.splice(best, 1)[0]);
  }
  const v = bag.pop(); F._last[k] = v; return v;
}

export function applyVariant(atk, v, fam = 'blade', weapon = '') {
  if (!v) return atk;
  const m = (key, d = 1) => atk[key] * (v[key] ?? d);
  const [d, h] = v.pose || [0, 0];
  const Q = LIGHT[v.id] && (fam !== 'pierce' || v.id === 'jab') && !atk.spin && LIGHT[v.id];
  const S = SHAPE[v.id] && (v.id === 'impale' || fam !== 'pierce') && !atk.spin && SHAPE[v.id];
  const H = atk.k === 'heavy' && !atk.spin && HEAVY[fam === 'pierce' ? 'spear' : AXES.has(weapon) ? 'axe' : MACES.has(weapon) ? 'mace' : '']?.[v.id];
  return {
    ...atk, vr: v, dir: DIR[v.id] && (S || atk.k === 'light') && atk.kind !== 'pierce' ? DIR[v.id] : atk.kind === 'pierce' ? DIR.jab : null,
    w: shift(atk.w, d, h), a: shift(atk.a, d * 0.7, h), f: shift(atk.f, d * 0.5, h),
    wind: Math.max(3, Math.round(m('wind'))), rec: Math.max(6, Math.round(m('rec'))),
    dmg: m('dmg'), kb: m('kb'), stun: Math.round(m('stun')), lunge: m('lunge'),
    ...(S ? { w: shaped(atk.w, S[0]), a: shaped(atk.a, S[1]), f: shaped(atk.f, S[2]) } : Q ? { w: shaped(atk.w, Q[0]), f: shaped(atk.f, Q[1]) } : null),
    ...(H ? { w: shaped(atk.w, H[0]), f: shaped(atk.f, H[1]) } : null),
    sever: (atk.sever || 0) * (v.sever ?? 1), knock: atk.knock || !!v.knock, h: v.h || atk.h,
  };
}

// darbenin yerine göre gövdenin verdiği tepki (P alanlarıyla aynı düzen)
const react = (lean, su, sf, wu, wf, sw, bt, bs, ft, fs, hy) => ({ lean, su, sf, wu, wf, sw, bt, bs, ft, fs, hy });
const REACT = {
  gut: react(34, 50, 110, 50, 110, 60, -24, -14, 20, -6, 7),           // karnına kapanır
  headBack: react(-46, -30, 10, -60, -20, 70, -2, -14, 26, 10, 1),     // başı geriye savrulur
  headDown: react(26, -10, 30, -10, 20, 30, -28, -10, 24, 8, 9),       // tepeden yiyip çöker
  knee: react(12, -40, -10, 60, 100, 90, -34, -95, 58, -6, 14),        // dizinin üstüne düşer
  shoulder: react(-18, -60, -30, 30, 60, 110, -14, -6, 24, 4, 3),      // omzundan döner
};
const POSE_KEYS = ['lean', 'su', 'sf', 'wu', 'wf', 'sw', 'hy'];
const DARK = ['#4a0608', '#6e0c0c', '#8f1414'], WET = ['#b3201c', '#c9302a', '#e0403a'];
// lekenin tutunabileceği kemikler ve o kemiği yok eden kayıp
const BONES = [['hip', 'neck'], ['neck', 'head', 'headless'], ['sh', 'we', 'w'], ['we', 'wh', 'w'], ['sh', 'se', 's'], ['se', 'sha', 's'], ['hip', 'fk'], ['fk', 'ff', 'leg'], ['hip', 'bk'], ['bk', 'bf', 'leg']];

// kit: main.js yardımcıları (oyun nesneleri sonradan tanımlandığı için hepsi fonksiyon olarak gelir)
export function makeBrutal(K) {
  const splats = [], jets = [], later = []; let pulse = 0, cut = null;
  const rnd = K.rnd, pick = a => a[(Math.random() * a.length) | 0], after = (n, fn) => later.push({ n, fn });

  // ---------- temas anı ----------
  // checkHit hasarı verdikten sonra çağrılır. Donma boyunca bite(), donma bitince release() çalışır:
  // kılıç önce ete girer, dirençle ilerler, sonra birden kurtulur ve kan o anda boşalır.
  function onHit(att, opp, a, hit, sdx, sdy, heavy) {
    const v = a.vr, game = K.game(), oJ = opp.joints(), blunt = !!v?.blunt || a.kind === 'bash' || familyOf(att) === 'blunt';
    const h = (hit.y - oJ.head.y) / Math.max(1, K.GROUND - oJ.head.y);
    const c = { att, opp, a, v, heavy, blunt, hit: { ...hit }, sdx, sdy, f: att.face, i: 0, h, pierce: a.kind === 'pierce' || v?.id === 'impale' };
    if (opp.state === 'hit' && a.kind !== 'bash') {
      opp.hitPose = h > 0.62 ? REACT.knee : h > 0.36 ? REACT.gut : sdy > 0.55 ? REACT.headDown : h < 0.2 ? REACT.headBack : pick([REACT.shoulder, REACT.headBack]);
      if (heavy) opp.stun = Math.round(opp.stun * 1.15);
    }
    if (v?.bleed) opp.bleed += v.bleed * 0.5;
    if (v?.slow) opp.slow = Math.max(opp.slow || 0, v.slow);
    if (v?.reel && opp.state === 'hit') { opp.set('stagger'); opp.t = 14; }
    if (v?.guard) opp.guardBroken = Math.max(opp.guardBroken || 0, 60);
    if (v && heavy) K.popup(v.name, opp.x, oJ.head.y - 24, '#ff5a3c');
    // ses: gövde gümlemesi + malzemeye göre katman; kombo ilerledikçe perde yükselir
    const p = 1 + Math.min(3, att.combo || 0) * 0.07;
    K.SFX.play('thump', { vol: heavy ? 1 : 0.55, rate: (heavy ? 0.62 : 0.95) * p });
    if (blunt) { K.SFX.play(v?.id === 'skull' ? 'g_skull' : 'g_crack', { vol: heavy ? 0.85 : 0.5, rate: rnd(0.95, 1.2) * p }); }
    else if (c.pierce) K.SFX.play('g_stab', { vol: heavy ? 0.9 : 0.55, rate: rnd(0.95, 1.1) * p });
    else K.SFX.play('slice', { vol: heavy ? 0.9 : 0.6, rate: (heavy ? 0.8 : 1.05) * p });
    if (opp === K.player() && !blunt && !K.noBlood()) splash(heavy ? 1 : 0.45, -att.face);
    stain(c);
    if (opp.hp <= 0) { burst(c, 1.3); return; }          // öldüren darbeyi game.ko sahneler
    if (cut) release();
    cut = c;
  }

  // donmanın her karesi: saldıranın silahı dirençle ilerler, kurbanın gövdesi titrer ve bükülür, kamera sokulur
  function bite(left) {
    const c = cut; if (!c) return;
    const { att, opp, a, heavy, f } = c, game = K.game(); c.i++;
    if (opp.flash > 0 && c.i > 2) opp.flash = 0;          // beyaz parlama iki kare; sonra yara görünsün
    if (att.pose && a.f && att.state !== 'hit') {
      const k = c.blunt ? 0.015 : heavy ? 0.045 : 0.07;
      for (const q of POSE_KEYS) att.pose[q] += (a.f[q] - att.pose[q]) * k;
      Object.assign(att.spose ||= {}, att.pose);
      if (!c.blunt && Math.abs(att.x - opp.x) > 20) att.x = Math.max(17, Math.min(703, att.x + f * (c.pierce ? 0.45 : 0.2)));
    }
    const amp = (heavy ? 1.7 : 0.9) * (0.5 + 0.5 * Math.min(1, left / 6));
    opp.jx = (c.i % 4 < 2 ? 1 : -1) * amp;
    opp.jolt = clampAbs((opp.jolt || 0) + (c.h > 0.36 || c.sdy > 0.55 ? -1 : 1) * (heavy ? 1.5 : 0.9), heavy ? 13 : 6);
    if (heavy) game.zoomPunch = Math.max(game.zoomPunch, (K.TUNE.zoomPunch ?? 0.06) * (0.6 + Math.min(1, c.i / 8)) * (c.v?.shake ?? 1));
    if (!c.blunt && !K.noBlood() && c.i % 2 === 0) for (let i = 0; i < (heavy ? 3 : 1); i++) jet(c.hit.x + rnd(-2, 2), c.hit.y + rnd(-1, 2), -f * rnd(0.1, 0.9), rnd(-0.5, 0.6), 1, 'wet');
    if (left <= 0) release();
  }

  // kurtulma: kan boşalır, kurban savrulur, ağır vuruşta zaman bir an ağırlaşır
  function release() {
    const c = cut; cut = null; if (!c) return;
    const { opp, att, v, heavy, blunt, f } = c, game = K.game(), T = K.TUNE;
    opp.jx = 0; opp.jolt = (opp.jolt || 0) * 1.6;
    burst(c, 1);
    if (heavy) {
      if (game.state === 'fight') game.slow(T.heavySlow ?? 0.5, Math.round(T.heavySlowFrames ?? 8));
      game.trauma = Math.min(1, game.trauma + 0.25); game.kick += f * 3;
      if (!blunt) K.SFX.play('g_splash', { vol: 0.5, rate: rnd(0.9, 1.15) });
    }
    if (blunt) { for (let i = 0; i < (heavy ? 10 : 5); i++) K.dust(opp.x, 1); if (c.h < 0.22 && !K.noBlood()) for (let i = 0; i < (heavy ? 4 : 2); i++) jet(c.hit.x, c.hit.y, f * rnd(1, 2.6), rnd(-2.4, -1), 1, 'bone'); }
    if (v?.slam) { K.fx().spawn(K.FX.landing, { x: opp.x, y: K.GROUND, seed: Math.round(rnd(1, 99)), palette: K.PAL.sand, stone: '#8a6646' }); K.dust(opp.x, 12); }
    if (c.pierce && heavy) {                              // saplanan uç geri çekilirken yara yeniden açılır
      opp.vx *= 0.35;
      after(9, () => { if (opp.dead) return; const J = opp.joints(), q = { x: J.hip.x + (J.neck.x - J.hip.x) * 0.55, y: J.hip.y + (J.neck.y - J.hip.y) * 0.55 }; K.SFX.play('cut', { vol: 0.7, rate: 0.7 }); att.vx -= f * 1.4; if (!K.noBlood()) sheet(q.x, q.y, -f, -0.25, 16, 2.6, 0.5); });
    }
  }
  function burst(c, k) {
    const { opp, att, a, v, heavy, blunt, hit, sdx, sdy, f } = c, game = K.game();
    if (a.kind === 'bash' || K.noBlood()) return;
    const g = (K.TUNE.blood ?? 1) * (v?.blood ?? 1) * k * (blunt ? 0.45 : 1), dx = sdx * 0.75 + f * 0.5, dy = sdy * 0.75 - 0.18;
    sheet(hit.x, hit.y, dx, dy, Math.round((heavy ? 46 : 20) * g), heavy ? 4.3 : 3.1, c.pierce ? 0.35 : heavy ? 1.15 : 0.85);
    if (heavy && !blunt) {
      sheet(hit.x, hit.y, -f, -0.5, Math.round(14 * g), 2.4, 0.7);
      for (let i = 0; i < 5 * g; i++) K.drop(hit.x, hit.y, dx * rnd(0.6, 2), rnd(-2.6, -0.8), Math.random() < 0.5 ? 2 : 1, 260, pick(DARK));
      if (game.pools.length < 26) game.pools.push({ x: opp.x + rnd(-8, 8), y: K.GROUND + rnd(0, 6), r: 1, max: rnd(5, 11) });
      if (v?.gush || opp.hp < 45) K.fountain(opp, c.h < 0.25 ? 'neck' : 'hip', f * 0.35, -0.7, 80, 2.5);
    }
  }
  const clampAbs = (x, m) => Math.max(-m, Math.min(m, x));

  // ---------- kan ----------
  // yelpaze: uçları yavaş, ortası hızlı damlalar havada hilal biçimli bir perde oluşturur
  function sheet(x, y, dx, dy, n, spd, spread) {
    const base = Math.atan2(dy, dx);
    for (let i = 0; i < n; i++) {
      const u = i / Math.max(1, n - 1), a = base + (u - 0.5) * 2 * spread + rnd(-0.06, 0.06), s = spd * (0.45 + 0.55 * Math.sin(u * Math.PI)) * (Math.random() < 0.7 ? rnd(0.86, 1.05) : rnd(0.25, 0.8));
      jet(x, y, Math.cos(a) * s, Math.sin(a) * s - 0.5, Math.random() < 0.2 ? 3 : Math.random() < 0.5 ? 2 : 1, Math.random() < 0.55 ? 'wet' : 'dark');
    }
    if (jets.length > 700) jets.splice(0, jets.length - 700);
  }
  function jet(x, y, vx, vy, w, kind) { jets.push({ x, y, vx, vy, w, c: kind === 'bone' ? '#efe6d0' : pick(kind === 'wet' ? WET : DARK), bone: kind === 'bone', floor: K.GROUND + rnd(-6, 18), life: 160 }); }

  // üstte kalan kan: kurbanın vurulan yerinde ve saldıranın kolunda, göğsünde, yüzünde birikir, aşağı süzülür
  function stain(c) {
    if (c.a.kind === 'bash' || K.noBlood()) return;
    const J = c.opp.joints(); let best = 0, bd = 1e9;
    BONES.forEach(([p, q], i) => { const mx = (J[p].x + J[q].x) / 2, my = (J[p].y + J[q].y) / 2, d = Math.hypot(mx - c.hit.x, my - c.hit.y); if (d < bd) { bd = d; best = i; } });
    const add = (F, b, n) => { F.stains = F.stains || []; for (let i = 0; i < n; i++) F.stains.push({ b, t: rnd(0.05, 1), s: rnd(-3.4, 3.4), z: Math.random() < 0.35 ? 2 : 1, c: pick([...DARK, WET[0]]), run: 0, len: Math.random() < 0.4 ? rnd(2, 9) : 0 }); if (F.stains.length > 90) F.stains.splice(0, F.stains.length - 90); };
    const n = (c.blunt ? 0.5 : 1) * (c.heavy ? 11 : 5);
    add(c.opp, best, Math.round(n)); add(c.opp, 0, Math.round(n * 0.4)); if (c.h < 0.4) add(c.opp, 1, 2);
    if (!c.blunt || c.heavy) { add(c.att, 3, c.heavy ? 4 : 1); add(c.att, 0, c.heavy ? 3 : 1); if (c.heavy) add(c.att, 1, 1); }
  }
  // drawBody sonunda, 2x ölçekli eklemlerle çağrılır
  function drawStains(g, J, F) {
    if (!F.stains?.length || F.flash > 0) return;
    for (const s of F.stains) {
      const [p, q, need] = BONES[s.b], A = J[p], B = J[q]; if (!A || !B) continue;
      if (need === 'headless' ? F.headless : need === 'leg' ? F.cut?.leg : need && F.lost?.[need]) continue;
      const dx = B.x - A.x, dy = B.y - A.y, n = Math.hypot(dx, dy) || 1, x = Math.round(A.x + dx * s.t - dy / n * s.s), y = Math.round(A.y + dy * s.t + dx / n * s.s);
      g.fillStyle = s.c; K.px(g, x, y, s.z, s.z);
      if (s.run >= 1) { g.fillStyle = '#8f1414'; K.px(g, x, y + s.z, 1, Math.round(s.run)); }
    }
  }

  // ---------- her oyun karesi ----------
  function tick() {
    const game = K.game();
    if (cut && !game.frozen) release();
    for (let i = later.length - 1; i >= 0; i--) if (--later[i].n <= 0) { const e = later.splice(i, 1)[0]; e.fn(); }
    for (let i = jets.length - 1; i >= 0; i--) {
      const p = jets[i]; p.vy += 0.17; p.vx *= 0.985; p.x += p.vx; p.y += p.vy;
      if (p.vy > 0 && p.y >= p.floor) {
        if (p.bone) { if (p.vy > 1) { p.vy *= -0.35; p.y = p.floor; continue; } }
        K.stamp(p.x, p.floor, p.bone ? '#d8ceb4' : pick(DARK), p.w > 1 ? 1 + Math.round(Math.abs(p.vx) * 0.6) : 1);
        jets.splice(i, 1); continue;
      }
      if (--p.life <= 0) jets.splice(i, 1);
    }
    for (const F of [K.player(), K.enemy()]) {
      if (F.jolt) { F.jolt *= 0.86; if (Math.abs(F.jolt) < 0.2) F.jolt = 0; }
      if (!cut && F.jx) F.jx = 0;
      for (const s of F.stains || []) if (s.run < s.len) s.run += 0.035;
      // savrulurken yerde sürüklenen kan izi
      if (!K.noBlood() && F.bleed > 0 && Math.abs(F.vx) > 1.1 && ['hit', 'stagger', 'down'].includes(F.state) && !game.frozen) K.stamp(F.x + rnd(-3, 3), K.GROUND + rnd(0, 5), pick(DARK), 2);
      // kan kaybından sonraki ilk büyük eşik: el başına bir kez ikinci nefes
      if (game.state === 'fight' && game.mode !== 'practice' && !game.bushido && F.hp > 0 && F.hp < 35 && !F.surged && !game.frozen && F.canAct()) {
        F.surged = true; F.st = 100; F.tired = false; F.bleed = 0; game.excite = 1;
        K.popup('HÂLÂ AYAKTA', F.x, K.GROUND - 84, '#ff8a5a'); K.SFX.crowdBig();
      }
    }
  }
  function draw(hi) {
    if (!jets.length) return;
    hi(g => { for (const p of jets) { g.fillStyle = p.c; const n = p.bone ? 1 : Math.min(4, 1 + Math.round(Math.hypot(p.vx, p.vy) * 0.7)); for (let i = 0; i < n; i++) K.px(g, Math.round((p.x - p.vx * i * 0.32) * 2), Math.round((p.y - p.vy * i * 0.32) * 2), i ? Math.max(1, p.w - 1) : p.w, i ? Math.max(1, p.w - 1) : p.w); } });
  }
  function splash(power, side) {
    const n = Math.round((power > 0.6 ? 5 : 2) * (K.TUNE.blood ?? 1));
    for (let i = 0; i < n; i++) {
      const edge = Math.random() < 0.7 ? side : -side;
      splats.push({ x: edge > 0 ? rnd(0.78, 1.02) : rnd(-0.02, 0.22), y: rnd(0.05, 0.95), r: rnd(5, power > 0.6 ? 16 : 10), a: rnd(0.5, 0.85) * Math.min(1, power + 0.3), drip: rnd(0, 0.15), seed: Math.random() * 1000 });
    }
    if (splats.length > 18) splats.splice(0, splats.length - 18);
  }
  // 960x540 gerçek piksellerde, 4 piksellik kareler: kenarı düzensiz kan lekeleri ve süzülen damlalar
  function drawScreen(ctx, W, H, hp, live) {
    if (K.reduced?.()) { splats.length = 0; return; }
    for (let i = splats.length - 1; i >= 0; i--) {
      const s = splats[i], cx = s.x * W, cy = s.y * H, r = s.r * 2, px = 4;
      ctx.globalAlpha = s.a;
      if (!s.img) { // leke bir kez çizilir, sonra resim olarak basılır
        const n0 = Math.ceil(r / px) * 2 + 2, c = s.img = document.createElement('canvas'); c.width = c.height = n0; const q = c.getContext('2d'), h = n0 >> 1;
        for (let yy = -r; yy <= r; yy += px) for (let xx = -r; xx <= r; xx += px) {
          const n = Math.sin((xx + s.seed) * 0.37) * Math.cos((yy - s.seed) * 0.29) * r * 0.35;
          const d = Math.hypot(xx, yy); if (d > r * 0.7 + n) continue;
          q.fillStyle = d > r * 0.5 + n ? '#5a0606' : d < r * 0.25 ? '#a3141c' : '#7e0c10'; q.fillRect(h + Math.round(xx / px), h + Math.round(yy / px), 1, 1);
        }
      }
      { const z = s.img.width; ctx.imageSmoothingEnabled = false; ctx.drawImage(s.img, (Math.round(cx / px) - (z >> 1)) * px, (Math.round(cy / px) - (z >> 1)) * px, z * px, z * px); }
      ctx.fillStyle = '#6e0a0c'; const dl = s.drip * 600; if (dl > 4) ctx.fillRect(Math.round(cx / px) * px, Math.round(cy / px) * px, px, Math.round(dl / px) * px);
      ctx.globalAlpha = 1;
      if (live) { s.a -= 0.0035; s.drip = Math.min(0.12, s.drip + 0.0006); }
      if (s.a <= 0.02) splats.splice(i, 1);
    }
    // can 30'un altında: kalp atışıyla kırmızı kenar
    if (live && hp < 30 && hp > 0) {
      pulse += 0.09 + (30 - hp) * 0.004;
      const k = (Math.max(0, Math.sin(pulse)) ** 4) * (0.25 + (30 - hp) / 60), t = 8;
      ctx.fillStyle = '#6a0008';
      for (let i = 0; i < 6; i++) {
        const o = i * t; ctx.globalAlpha = k * (1 - i / 6) * 0.55;
        ctx.fillRect(o, o, W - o * 2, t); ctx.fillRect(o, H - o - t, W - o * 2, t);
        ctx.fillRect(o, o + t, t, H - o * 2 - t * 2); ctx.fillRect(W - o - t, o + t, t, H - o * 2 - t * 2);
      }
      ctx.globalAlpha = 1;
    }
  }
  // yeni el: aynı savaşçılar sürüyorsa üstlerindeki kan kalır
  function clear() {
    splats.length = jets.length = later.length = 0; pulse = 0; cut = null;
    for (const F of [K.player(), K.enemy()]) { if (K.game().round === 1 || F.stainOf !== F.title) F.stains = []; F.stainOf = F.title; F.surged = false; F.jx = F.jolt = 0; }
  }
  return { onHit, bite, tick, draw, drawStains, splash, drawScreen, clear, pickVariant, applyVariant, familyOf };
}

export const BRUTAL_PAIRS = [
  ['SERİ KESİK', 'QUICK CUT'], ['DERİN KESİK', 'DEEP CUT'], ['KABZA DARBESİ', 'POMMEL STRIKE'], ['YIRTAN KESİK', 'RAKING CUT'],
  ['BACAĞA', 'LEG STRIKE'], ['DÜRTME', 'JAB'], ['KABURGAYA', 'RIB SHOT'], ['KAFAYA', 'SKULL SHOT'],
  ['YARMA', 'CLEAVE'], ['EZME', 'CRUSH'], ['ŞİŞLEME', 'IMPALE'], ['SÜPÜRME', 'SWEEP'], ['ALDATMACA', 'FEINT'], ['İNFAZ DARBESİ', 'EXECUTION BLOW'], ['HÂLÂ AYAKTA', 'STILL STANDING'],
];
