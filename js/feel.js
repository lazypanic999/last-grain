// Dövüş hissi: duruş çeşitleri (savunma, kaçış, bekleme, zafer), savaşçıların sesi ve nefesi, üst başın sesi, kanlı ayak izi, silahsız bitiriciler, bağışlama sahnesi.
// Hasar, menzil ve süre değişmez. Sesler: tools/fighter_voices.py (earshot kayıtlarından). Metinler T(tr, en) ile burada durur.
import { lang } from './lang.js';
const T = (tr, en) => lang() === 'en' ? en : tr;

export function makeFeel(K) {
  const { game, player, SFX, P, rnd, clamp, GROUND, WW, stamp, dust, sparks, popup, props, familyOf } = K;
  const pick = a => a[(Math.random() * a.length) | 0], hash = s => { let h = 7; for (const c of s || '') h = h * 31 + c.charCodeAt(0) | 0; return Math.abs(h); };

  // ---------- ses: her savaşçının kendi perdesi var, aynı anda tek ağız ----------
  const pitch = F => .88 + hash(F.title || F.name) % 27 / 100, armour = F => (F.stats?.armor || 0) >= .14 ? 2 : (F.stats?.armor || 0) >= .07 ? 1 : 0;
  function voice(F, key, vol, gap = 16) { if (F.headless || (F.voiceT || 0) > game.tick) return; F.voiceT = game.tick + gap; SFX.play(key, { vol, rate: pitch(F), jitter: .05 }); }
  function hit(A, O, a, heavy, label, pt, J) {
    if (O.fe && pt.y < J.neck.y + 1) { O.fe.mouth = 1; O.fe.wait = Math.min(O.fe.wait, 30); }
    const m = armour(O), low = pt.y > J.hip.y, big = heavy || label === 'KRİTİK';
    if (a.kind !== 'punch') {
      if (m === 2) { SFX.play('metalhit', { vol: big ? .5 : .32, rate: rnd(.8, .95) }); SFX.play('mail', { vol: big ? .5 : .3 }); sparks(pt.x, pt.y, big ? 9 : 4, -A.face); }
      else if (m === 1) SFX.play('mail', { vol: big ? .55 : .35 });
      else if (a.kind !== 'bash' && familyOf(A) === 'blade') SFX.play('tear', { vol: big ? .45 : .26 });
    }
    if (O.hp <= 0) voice(O, 'v_die', .9, 90);
    else if (big) voice(O, 'v_heavy', .85, 40);
    else if (Math.random() < .7) voice(O, low ? 'v_gasp' : 'v_hurt', low ? .4 : .6, 26);
    if (big) SFX.duck(.25, .22);                                                   // müzik ve kalabalık bir an susar, darbe öne çıkar
    if (O === player && O.hp > 0 && (label === 'KRİTİK' || heavy && pt.y < J.neck.y + 2)) SFX.daze(.75);      // kafaya yiyince dünya boğuk duyulur
  }
  const swing = (F, heavy) => { if (heavy ? Math.random() < .85 : Math.random() < .22) voice(F, 'v_effort', heavy ? .55 : .3, 14); };
  const kick = F => { SFX.play('kick', { vol: 1 }); voice(F, 'v_gasp', .5, 40); };
  function step(F) {
    const m = armour(F); if (m) SFX.play('mail', { vol: .05 + m * .05, rate: rnd(.9, 1.15) }); else SFX.play('cloth', { vol: .12, rate: rnd(.95, 1.2) });
    if (K.noBlood()) return;                                                       // kana basan ayak birkaç adım iz bırakır
    const J = F.joints(), foot = (F.stepSide = !F.stepSide) ? J.ff : J.bf;
    if (game.pools.some(p => p.r > 3 && Math.abs(p.x - foot.x) < p.r)) F.wetFoot = 9;
    if (F.wetFoot > 0) { const n = F.wetFoot--, c = n > 5 ? '#6e0a0c' : '#541012', y = GROUND + (F.stepSide ? 3 : 1); for (let i = 0; i < (n > 4 ? 4 : 2); i++) stamp(foot.x + F.face * i - 1, y, c, 1); if (n > 6) stamp(foot.x - F.face * 3, y, c, 2); }
  }
  let beat = 0;
  function tick() {
    const live = !game.paused && game.state === 'fight' && player.hp > 0 && player.hp < 24;
    SFX.dim(live ? (24 - player.hp) / 24 : 0);                                     // can azaldıkça dışarısı uzaklaşır, kalp duyulur
    if (live && !game.frozen && --beat <= 0) { beat = Math.round(44 + player.hp * .9); SFX.play('heart', { vol: .5 + (24 - player.hp) * .02, jitter: .02 }); }
    if (!live) beat = 0;
  }

  // ---------- silahsız bitiriciler ----------
  const V = { reach: P(18, 88, 96, 86, 98, 98, -26, -10, 26, 10, 3), grab: P(10, 104, 122, 100, 124, 124, -26, -10, 26, 10, 2), twist: P(-4, 62, 150, 138, 84, 84, -32, -12, 30, 10, 3), low: P(44, 30, 50, 34, 44, 40, -34, -40, 52, 26, 11),
    w1: P(-10, 58, 104, -42, 62, 80, -30, -12, 28, 10, 3), h1: P(24, 40, 96, 82, 92, 92, -42, -18, 38, 14, 5), w2: P(12, -38, 60, 58, 104, 90, -32, -14, 32, 12, 4), h2: P(26, 84, 92, 40, 96, 90, -42, -18, 40, 14, 5), up: P(-18, 40, 90, 120, 168, 168, -30, -10, 26, 8, 0),
    nod: P(22, 14, 24, 12, 16, 12, -10, -4, 14, 4, 1), hand: P(22, 76, 66, 8, 16, 14, -26, -10, 28, 10, 3), handS: P(22, 14, 26, 74, 66, 4, -26, -10, 28, 10, 3), chest: P(10, 16, 30, 46, 128, 128, -10, -4, 12, 4, 0), bow: P(34, 14, 24, 40, 118, 118, -10, -4, 14, 4, 1), stand: P(6, 12, 20, 10, 18, 18, -10, -4, 12, 4, 0), point: P(12, 20, 40, 84, 88, 88, -30, -12, 28, 8, 3), away: P(-6, 24, 50, 30, 40, 40, -14, -6, 16, 6, 0) };
  const KNEEL = [-12, -96, 88, 2], kneel = (l, h, y) => P(l, 14, 22, 10, 18, 20, ...KNEEL, y, h);
  const HEAD = { back: kneel(-26, 0, -1), side: kneel(18, 0, 1), limp: kneel(34, 0, 2), floor: kneel(52, 0, 3) };
  const crack = (w, l, big) => { const J = l.joints(); K.blood(J.head.x, J.head.y, w.face, -.4, big); game.feedback(big ? 1 : .55, big ? 9 : 5, w.face, [w, l]); if (big) { game.slow(.25, 60); game.flash = .5; game.zoomPunch = .28; SFX.ko(); SFX.crowdBig(); SFX.duck(.12, .5); } };
  const punch = (pose, big) => (w, l) => { l.finPose = pose; l.finK = .6; SFX.play('fist', { vol: 1, rate: big ? .75 : .95 }); SFX.play('kick', { vol: .6 }); voice(l, big ? 'v_die' : 'v_hurt', .7, 6); crack(w, l, big); };
  const fall = dir => (w, l) => { l.fallDir = dir; l.set('dead'); l.dead = true; };
  const blade = (w, l) => { const p = props.find(q => q.kind === 'sword' && !q.fly && q.own === l); return p; };
  const near = (w, x, d) => Math.abs(clamp(x, 18, WW - 18) - w.x) < d;
  const hold = f => (w, l, fn) => f(w, l, fn) || (fn.waited = (fn.waited || 0) + 1) > 260;
  const LIST = {
    fe_snap: { get name() { return T('BOYNUNU KIRDI!', 'NECK BROKEN!'); }, dist: 15, steps: [
      [0, null, 0, w => { w.finPose = V.reach; w.finK = .14; }], [28, null, 0, (w, l) => { w.finPose = V.grab; w.finK = .25; l.finPose = HEAD.back; l.finK = .2; SFX.play('cloth', { vol: .6 }); voice(l, 'v_gasp', .6); }],
      [64, null, 0, (w, l) => { w.finPose = V.twist; w.finK = .85; l.finPose = HEAD.side; l.finK = .85; SFX.play('g_crack', { vol: 1, rate: .85 }); SFX.play('g_skull', { vol: .8, rate: 1.2 }); const J = l.joints(); game.feedback(.9, 9, w.face, [w, l]); game.slow(.25, 50); game.zoomPunch = .28; SFX.ko(); SFX.duck(.1, .6); K.blood(J.head.x, J.head.y + 2, w.face, .2, false); }],
      [92, null, 0, (w, l) => { l.finPose = HEAD.limp; l.finK = .2; w.finPose = V.stand; w.finK = .1; }], [112, null, 0, fall(1)], [140, null, 0, () => SFX.crowdBig()], [170, null, 0, w => { w.finPose = V.up; w.finK = .1; }]] },
    fe_fists: { get name() { return T('YUMRUKLARIYLA BİTİRDİ!', 'BEATEN DOWN!'); }, dist: 19, steps: [
      [0, null, 0, w => { w.finPose = V.w1; w.finK = .2; }], [20, null, 0, w => { w.finPose = V.h1; w.finK = .8; }], [23, null, 0, punch(HEAD.side)], [32, null, 0, w => { w.finPose = V.w2; w.finK = .25; }],
      [48, null, 0, w => { w.finPose = V.h2; w.finK = .8; }], [51, null, 0, punch(HEAD.back)], [62, null, 0, w => { w.finPose = V.w1; w.finK = .1; }], [70, null, 0, (w, l) => { l.finPose = HEAD.limp; l.finK = .06; }],
      [108, null, 0, w => { w.finPose = V.h1; w.finK = .9; }], [110, null, 0, punch(HEAD.back, true)], [113, null, 0, fall(-1)], [160, null, 0, w => { w.finPose = V.up; w.finK = .1; }]] },
    fe_own: { get name() { return T('KENDİ SİLAHIYLA!', 'BY THEIR OWN WEAPON!'); }, dist: 34, steps: [
      [0, null, 0, (w, l) => { w.walkTo = () => { const p = blade(w, l); return p ? clamp(p.x, 18, WW - 18) : w.x; }; }],
      [4, null, 0, w => { w.walkTo = null; w.finPose = V.low; w.finK = .2; }, hold((w, l) => { const p = blade(w, l); return !p || near(w, p.x, 5) && p.rest; })],
      [26, null, 0, (w, l) => { const p = blade(w, l); if (p) props.splice(props.indexOf(p), 1); w.weapon = p?.w || l.weapon; w.noWeapon = false; SFX.play('draw', { vol: .9 }); SFX.crowd(.7); w.finPose = w.moves.idle; w.finK = .12; }],
      [44, null, 0, (w, l) => { w.walkTo = () => clamp(l.x - w.face * (familyOf(w) === 'pierce' ? 24 : 34), 16, WW - 16); }], [48, null, 0, w => { w.walkTo = null; }, hold((w, l) => near(w, l.x - w.face * (familyOf(w) === 'pierce' ? 24 : 34), 3))],
      [54, 'behW', .14], [90, 'behA', .75, (w, l, fn) => (familyOf(w) === 'pierce' ? K.fin.impale : K.fin.behead).steps[1][3](w, l, fn)], [100, 'behF', .3], [150, null, 0, fall(1)], [196, 'salute', .1]] },
  };
  // ---------- silaha özel bitiriciler: balta, mızrak, topuz ----------
  const X = {
    axeW: P(-22, 40, 80, 128, 206, 262, -26, -10, 30, 10, 3), axeA: P(36, 20, 40, 66, 38, 16, -46, -22, 46, 20, 8),
    spW: P(-16, 60, 60, -66, 34, 91, -34, -14, 30, 10, 5), spLow: P(24, 60, 80, 50, 58, 58, -46, -20, 46, 18, 7), spMid: P(26, 84, 90, 74, 84, 84, -46, -20, 46, 18, 6), spHigh: P(30, 90, 96, 84, 93, 93, -50, -22, 50, 20, 6),
    mcLowW: P(8, 30, 60, -60, -84, -60, -34, -14, 32, 12, 7), mcLow: P(28, 20, 40, 52, 40, 44, -46, -22, 46, 20, 11), mcSideW: P(-8, 30, 60, -40, -90, -110, -28, -10, 28, 8, 3), mcSide: P(22, 16, 40, 88, 104, 112, -42, -18, 40, 14, 4),
    mcTop: P(-24, 130, 160, 158, 188, 208, -20, -8, 28, 8, 1),
    swHighW: P(-16, 30, 60, 146, 190, 236, -28, -10, 30, 10, 3), swDown: P(28, 16, 36, 62, 44, 34, -46, -20, 46, 18, 7), swLowW: P(12, 26, 50, -36, -48, -66, -36, -14, 34, 12, 5), swUp: P(-6, 40, 70, 116, 134, 150, -34, -12, 32, 10, 3),
    thrW: P(-16, 60, 90, -58, 48, 86, -34, -14, 30, 10, 4), thr: P(30, 14, 40, 78, 84, 86, -48, -22, 48, 18, 7), boot: P(-20, 40, 70, 74, 84, 86, -8, -14, 84, 66, 1), free: P(-10, 36, 66, 20, 50, 70, -32, -12, 26, 8, 3),
    cvSideW: P(6, 30, 60, -46, -66, -84, -36, -14, 34, 12, 6), cvLeg: P(32, 24, 50, 46, 40, 44, -50, -26, 50, 24, 12), cvBackW: P(4, 30, 60, 108, 140, 168, -32, -12, 32, 10, 4), cvGut: P(26, 20, 46, 60, 66, 76, -44, -20, 44, 18, 7),
    cvOver: P(-10, 40, 70, 150, 186, 224, -26, -10, 28, 8, 2), cvFlick: P(6, 20, 40, 36, 22, 30, -20, -8, 22, 6, 2),
  };
  const HURT = { gut: kneel(38, 0, 2), chest: P(-22, 40, 70, 30, 50, 20, ...KNEEL, 0, 0), throat: P(-14, 70, 158, 66, 156, 20, ...KNEEL, -1, 0), leg: kneel(22, 0, 7), ribs: kneel(-16, 0, 3) };
  const go = (p, k) => w => { w.finPose = p; w.finK = k; };
  // darbe noktası: gövde boyunca u (0 kalça, 1 boyun)
  const wound = (w, l, u, big) => { const J = l.joints(), x = J.hip.x + (J.neck.x - J.hip.x) * u, y = J.hip.y + (J.neck.y - J.hip.y) * u; K.blood(x, y, w.face, big ? -.5 : -.2, big); K.blood(x, y, -w.face, -.4, false); w.swordBlood = 5; game.feedback(big ? 1 : .6, big ? 9 : 5, w.face, [w, l]); return [x, y]; };
  const stab = (u, pose, big) => (w, l) => { wound(w, l, u, big); l.finPose = pose; l.finK = .55; SFX.play('g_stab', { vol: big ? 1 : .8, rate: big ? .85 : 1.1 }); SFX.flesh(big); voice(l, big ? 'v_die' : 'v_hurt', .7, 6); };
  const smash = (u, pose) => (w, l) => { wound(w, l, u, false); l.finPose = pose; l.finK = .6; SFX.play('g_crack', { vol: .9, rate: .9 }); SFX.play('g_dent', { vol: .7 }); voice(l, 'v_hurt', .8, 6); dust(l.x, 6); };
  // kesik: gövde boyunca u, yön dy (artı aşağı, eksi yukarı)
  const cut = (u, dy, pose, rate = 1) => (w, l) => { const [x, y] = wound(w, l, u, false); K.slash(x, y, w.face, dy); l.finPose = pose; l.finK = .55; SFX.play('cut', { vol: .9, rate }); SFX.flesh(false); voice(l, 'v_hurt', .7, 6); };
  const LONG = new Set(['longsword', 'vsword', 'arming', 'nodachi', 'kilij', 'monokatana', 'katana']);
  const last = () => { game.slow(.25, 60); game.flash = .5; game.zoomPunch = .28; SFX.ko(); SFX.crowdBig(); SFX.duck(.12, .5); };
  const ARMS = {
    // düz kılıç: çapraz iki kesik, kalbe saplama, ayağıyla iterek çeker
    fe_cross: { get name() { return T('ÇARPI ATTI!', 'CROSSED OUT!'); }, get dist() { return LONG.has(game.fin?.w.weapon) ? 50 : 43; }, steps: [
      [0, null, 0, go(X.swHighW, .14)], [28, null, 0, go(X.swDown, .85)], [30, null, 0, cut(.65, .9, HURT.chest)], [46, null, 0, go(X.swLowW, .2)], [64, null, 0, go(X.swUp, .8)], [66, null, 0, cut(.5, -.9, HEAD.back, 1.15)],
      [80, null, 0, (w, l) => { go(X.thrW, .1)(w); l.finPose = HEAD.limp; l.finK = .06; }], [122, null, 0, go(X.thr, .9)], [124, null, 0, (w, l) => { stab(.6, HURT.gut, true)(w, l); last(); }],
      [176, null, 0, go(X.boot, .3)], [192, null, 0, (w, l) => { const [x, y] = wound(w, l, .6, true); K.blood(x, y, -w.face, -.6, true); SFX.play('kick', { vol: 1, rate: .85 }); SFX.play('grab', { vol: .5, rate: .7 }); fall(-1)(w, l); l.vx = w.face * 2.6; go(X.free, .25)(w); }], [246, 'salute', .1]] },
    // eğri kılıç: duraksamadan akan üç kesik (bacak, karın, boğaz); sırtını döner, kanı silkeler, rakip arkasında yıkılır
    fe_flow: { get name() { return T('ÜÇ KESİK, TEK NEFES!', 'THREE CUTS, ONE BREATH!'); }, get dist() { return LONG.has(game.fin?.w.weapon) ? 50 : 43; }, steps: [
      [0, null, 0, go(X.cvSideW, .15)], [26, null, 0, go(X.cvLeg, .8)], [28, null, 0, cut(.05, .3, HURT.leg, 1.2)], [38, null, 0, go(X.cvBackW, .3)], [50, null, 0, go(X.cvGut, .8)], [52, null, 0, cut(.35, .2, HURT.gut, 1.1)], [62, null, 0, go(X.cvOver, .24)],
      [80, 'behA', .8], [82, null, 0, (w, l) => { cut(1, -.1, HURT.throat, .85)(w, l); const J = l.joints(); K.blood(J.neck.x, J.neck.y, w.face, -.8, true); voice(l, 'v_die', .8, 6); last(); }], [92, 'behF', .25],
      [150, null, 0, w => { w.noFace = true; w.face *= -1; go(X.cvBackW, .2)(w); }], [172, null, 0, w => { go(X.cvFlick, .7)(w); const J = w.joints(); for (let i = 0; i < 7; i++) stamp(J.tip.x + w.face * rnd(0, 26), GROUND + rnd(0, 5), pick(['#6e0c0c', '#8f1c1c', '#5e0a0a']), 1 + (i & 1)); w.swordBlood = 0; SFX.play('blade', { vol: .7, rate: 1.2 }); }],
      [206, null, 0, fall(1)], [250, null, 0, w => { w.finPose = V.nod; w.finK = .06; }]] },
    fe_hew: { get name() { return T('ÖNCE KOL, SONRA BAŞ!', 'ARM, THEN HEAD!'); }, dist: 37, steps: [
      [0, null, 0, go(X.axeW, .13)], [34, null, 0, go(X.axeA, .85)], [36, null, 0, (w, l) => { l.severArm('s', w.face, w); l.bleed = 0; l.set('fin'); l.finPose = HURT.chest; l.finK = .5; wound(w, l, .85, false); voice(l, 'v_die', .8, 6); }],
      [74, null, 0, (w, l) => { l.finPose = HEAD.limp; l.finK = .05; }], [82, 'behW', .12], [122, 'behA', .75, (w, l, fn) => K.fin.behead.steps[1][3](w, l, fn)], [130, 'behF', .3], [184, null, 0, fall(1)], [232, 'salute', .1]] },
    fe_thrice: { get name() { return T('ÜÇ SAPLAMA!', 'THREE THRUSTS!'); }, dist: 50, steps: [
      [0, null, 0, go(X.spW, .16)], [26, null, 0, go(X.spLow, .85)], [28, null, 0, stab(.25, HURT.gut)], [38, null, 0, go(X.spW, .28)], [54, null, 0, go(X.spMid, .85)], [56, null, 0, stab(.75, HURT.chest)], [66, null, 0, go(X.spW, .12)],
      [112, null, 0, go(X.spHigh, .9)], [114, null, 0, (w, l) => { stab(1, HURT.throat, true)(w, l); game.slow(.25, 60); game.flash = .5; game.zoomPunch = .28; SFX.ko(); SFX.crowdBig(); SFX.duck(.12, .5); }],
      [160, null, 0, go(X.spW, .2)], [163, null, 0, (w, l) => { const [x, y] = wound(w, l, 1, false); K.blood(x, y, -w.face, -1, true); SFX.play('cut', { vol: .8, rate: 1.2 }); }], [172, null, 0, fall(1)], [224, 'salute', .1]] },
    fe_break: { get name() { return T('KEMİKLERİNİ KIRDI!', 'BONES BROKEN!'); }, dist: 34, steps: [
      [0, null, 0, go(X.mcLowW, .15)], [26, null, 0, go(X.mcLow, .85)], [28, null, 0, smash(0, HURT.leg)], [44, null, 0, go(X.mcSideW, .18)], [66, null, 0, go(X.mcSide, .85)], [68, null, 0, smash(.7, HURT.ribs)], [84, null, 0, (w, l) => { w.finPose = X.mcTop; w.finK = .09; l.finPose = HEAD.limp; l.finK = .05; }],
      [134, 'cleaveA', .85, (w, l, fn) => { SFX.play('g_skull', { vol: 1 }); K.fin.cleave.steps[1][3](w, l, fn); }], [214, 'salute', .1]] },
  };
  Object.assign(LIST, ARMS); Object.assign(K.fin, LIST);
  const HEWS = new Set(['axe', 'daneaxe', 'teber', 'poleaxe', 'boardaxe']), CRUSH = new Set(['mace', 'hammer', 'sefax', 'club']);
  const STRAIGHT = new Set(['gladius', 'longsword', 'vsword', 'xiphos', 'ninjato', 'arming']), CURVED = new Set(['sica', 'katana', 'nodachi', 'falchion', 'kopis', 'kilij', 'harpe', 'khopesh', 'sabre', 'yatagan', 'cutlass', 'monokatana']);
  // silahlı kazanan: beşte ikisinde silahının kendi bitiricisi, kalanında diyarın bitiricileri
  function armed(w, l) {
    if (w.noWeapon || w.weaponHand !== 'w' || w.lost.w || l.headless || K.noSever() || Math.random() > .4) return null;
    if (HEWS.has(w.weapon)) return l.lost.s || l.cut?.s || l.weaponHand !== 'w' || l === player && game.difficulty.id === 'easy' ? null : 'fe_hew';
    if (STRAIGHT.has(w.weapon)) return 'fe_cross'; if (CURVED.has(w.weapon)) return 'fe_flow';
    return CRUSH.has(w.weapon) ? 'fe_break' : K.shaft(w.weapon) && familyOf(w) === 'pierce' ? 'fe_thrice' : null;
  }
  // kazanan silahsızsa diyarın silahlı bitiricileri yerine bunlardan biri
  function unarmed(w, l) {
    if (!w.noWeapon || w.weaponHand === 'none' || l.headless) return null;
    const own = !l.noWeapon && l.weaponHand !== 'none' && !K.free(l.weapon) && !w.lost.w && !K.noSever(); return own && Math.random() < .5 ? 'fe_own' : w.lost.s || w.lost.w ? 'fe_fists' : pick(['fe_snap', 'fe_fists']);
  }
  // rakibin silahı kazananın önüne düşer
  function begin(fn) { if (fn.type !== 'fe_own') return; const p = props.findLast(q => q.kind === 'sword' && q.owner === fn.l); if (p) { p.own = fn.l; p.x = clamp(fn.l.x - fn.w.face * 20, 24, WW - 24); p.vx = -fn.w.face * .4; } }

  // ---------- bağışlama: üç ayrı son ----------
  const walk = (F, x, v) => { const d = clamp(x, 18, WW - 18) - F.x; if (Math.abs(d) < 1) { F.walkAmp *= .8; return true; } F.x += Math.sign(d) * Math.min(v, Math.abs(d)); F.walkAmp = Math.min(1, F.walkAmp + .2); F.walkPh += .2 * Math.sign(d) * F.face; if (game.tick % 16 === 0) step(F); return false; };
  const set = (F, p, k) => { F.finPose = p; F.finK = k; };
  const SCENE = [
    (t, w, l) => {                                                                 // elini uzatır, ayağa kaldırır
      if (t < 46) walk(w, l.x - w.face * 27, 1.3); if (t === 24) set(w, w.shieldType === 'none' || w.noShield ? V.hand : V.handS, .12); if (t === 48) { set(l, P(4, 60, 84, 40, 70, 70, ...KNEEL, 2, 0), .12); SFX.play('grab', { vol: .7 }); }
      if (t === 66) { set(l, V.stand, .09); set(w, V.point, .08); SFX.play('cloth', { vol: .5 }); voice(l, 'v_gasp', .5); } if (t > 74 && t < 110) walk(w, l.x - w.face * 38, .7); if (t === 104) { set(l, V.bow, .1); set(w, V.nod, .1); SFX.crowd(.7); }
    },
    (t, w, l) => {                                                                 // silahını indirir, yolu gösterir; yenilen topallayarak uzaklaşır
      if (t === 2) set(w, V.point, .12); if (t === 34) { set(l, V.stand, .07); voice(l, 'v_gasp', .5); } if (t === 62) { set(w, V.stand, .08); set(l, V.away, .1); } if (t > 66 && t % 34 < 24) { walk(l, l.x + w.face * 60, .8); } else if (t > 66) l.walkAmp *= .9;
      if (t === 90) SFX.crowd(.6);
    },
    (t, w, l) => {                                                                 // yenilen yere kapanır, kalkar, ikisi selamlaşır
      if (t > 8 && t < 60) walk(w, l.x - w.face * 46, .8); if (t === 4) { set(l, HEAD.floor, .1); SFX.play('cloth', { vol: .5 }); } if (t === 58) set(l, V.stand, .08); if (t === 92) { set(l, V.bow, .1); set(w, V.nod, .1); SFX.crowd(.7); } if (t === 134) { set(l, V.chest, .1); set(w, V.stand, .1); }
    },
  ];
  function mercy(fn) { fn.scene ??= (Math.random() * SCENE.length) | 0; const q = K.RUN.on() ? 1.85 : 1, from = Math.floor((fn.t - 1) * q), to = Math.floor(fn.t * q); fn.w.vx = fn.l.vx = 0; for (let t = from + 1; t <= to; t++) { if (t === 1) set(fn.w, V.stand, .1); SCENE[fn.scene](t, fn.w, fn.l); } }

  // ---------- duruş çeşitleri: yalnız çizilen poz değişir; WT.pose çağırır, isabet hesabında kapalıdır ----------
  const bell = u => Math.sin(Math.PI * clamp(u, 0, 1)), ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, one = F => F.weaponHand !== 'none' && !F.noWeapon && !K.free(F.weapon) && !K.shaft(F.weapon);
  const shielded = F => F.shieldType !== 'none' && !F.noShield && !F.lost?.s;
  // ağzına darbe yiyen, ilk boşlukta kanı yere tükürür; kılıcı kanlanan namluyu kolunun altında siler
  function spit(F, s) {
    const J = F.joints(), x = J.head.x + F.face * 5, y = J.head.y + 3; s.mouth = 0; K.blood(x, y, F.face * .5, .5, false); SFX.play('puddle', { vol: .22, rate: 1.7 });
    for (let i = 0; i < 5; i++) stamp(x + F.face * rnd(3, 16), GROUND + rnd(1, 6), pick(['#8f1c1c', '#6e0c0c', '#b3201c']), 1 + (i & 1));
  }
  function wipe(F, t) { const J = F.joints(); SFX.play('cloth', { vol: .4, rate: 1.25 }); if (t > 20) { F.swordBlood = Math.min(F.swordBlood, 1); SFX.play('blade', { vol: .25, rate: 1.4 }); } for (let i = 0; i < 3; i++) stamp(J.wh.x + rnd(-5, 5), GROUND + rnd(0, 4), '#6e0c0c'); }
  function live(F, O) {
    const s = F.fe || (F.fe = { mouth: 0, up: 0, thr: 0, ache: 0, was: '', dodge: 0, idle: 0, wait: 200, fid: null, win: 0 });
    if (F.state !== s.was) { if (F.state === 'dodge') s.dodge = F.slip ? 2 : (s.dodge + 1 + (Math.random() * 2 | 0)) % 3; if (F.state === 'win') s.win = Math.random() * 4 | 0; s.was = F.state; }
    // tepeden gelen darbeye kalkan yukarı, saplamaya karşı öne çıkar
    const a = ['windup', 'active'].includes(O.state) && F.state === 'block' ? O.atk : null, id = a?.vr?.id, high = a && (a.h === 'high' || a.h === 'air' || ['cleave', 'execution', 'crush', 'skull'].includes(id)), thr = a && !high && (a.kind === 'pierce' || ['impale', 'jab'].includes(id));
    s.up += ((high ? 1 : 0) - s.up) * .28; s.thr += ((thr ? 1 : 0) - s.thr) * .28;
    // ağır yaralı: rahat kaldığında boş eliyle yarasını tutar
    s.ache += ((F.hp < 32 && !F.dead && !shielded(F) && !F.lost?.s && F.canAct() && F.state !== 'block' && !F.crouch && F.jy <= 0 && game.state === 'fight' ? 1 : 0) - s.ache) * .1;
    // uzakta beklerken: silahını çevirir, omuzlarını oynatır, kalkanına vurur
    const sp = !!s.mouth && !K.noBlood() && !s.fid || s.fid?.k === 'spit';
    if ((F.state === 'idle' || sp && F.state === 'walk') && game.state === 'fight' && O.canAct() && Math.abs(O.x - F.x) > (sp ? 46 : 72) && (sp || !F.tired && F.hp > 25) && !F.crouch && F.jy <= 0) {
      if (s.fid) { const f = s.fid; f.t++; if (f.k === 'beat' && [14, 30, 46].includes(f.t)) SFX.play('axewood', { vol: .3, rate: 1.15 }); if (f.k === 'spin' && f.t === 8) SFX.play('sswing', { vol: .22, rate: 1.2 });
        if (f.k === 'spit' && f.t === 22) spit(F, s); if (f.k === 'wipe' && [16, 30].includes(f.t)) wipe(F, f.t); if (f.t >= f.n) { s.fid = null; s.wait = rnd(260, 560); } }
      else if (--s.wait <= 0) { const k = s.mouth && !K.noBlood() ? 'spit' : F.swordBlood > 3 && (F.look === 'custom' || F.app) && one(F) && !shielded(F) && !F.lost?.s && Math.random() < .5 ? 'wipe' : pick([...(one(F) ? ['spin'] : []), 'roll', ...(shielded(F) && one(F) ? ['beat', 'beat'] : [])]); s.fid = { k, t: 0, n: k === 'spin' ? 34 : k === 'beat' ? 60 : k === 'spit' ? 44 : 50 }; if (k === 'spit') SFX.play('exhale', { vol: .3, rate: 1.2 }); }
    } else if (s.fid) { s.fid = null; s.wait = Math.max(s.wait, 120); }
  }
  function pose(F, p) {
    const s = F.fe; if (!s) return; const { up, thr } = s;
    if (F.state === 'block' && (up > .02 || thr > .02)) { p.su += up * 26 - thr * 4; p.sf += up * 34 - thr * 8; p.lean -= up * 7 - thr * 5; p.hy += up * 1.5; if (!shielded(F)) { p.wu += up * 24; p.wf += up * 30; p.sw -= up * 26; } }
    if (s.ache > .02 && ['idle', 'walk'].includes(F.state)) { const k = s.ache, w = Math.sin(F.t * .13); p.su += (22 - p.su) * k; p.sf += (112 + w * 4 - p.sf) * k; p.lean += k * (7 + w * 1.6); p.hy += k * 1.4; }
    if (F.parried > 0 && ['block', 'idle', 'walk'].includes(F.state)) { const k = bell(F.parried / 23); p.lean += k * 7; if (shielded(F)) { p.su += k * 24; p.sf -= k * 30; } else { p.wu += k * 22; p.wf += k * 34; p.sw += k * 40; } }       // savuşturan kol darbeyi dışarı süpürür
    if (F.state === 'dodge' && s.dodge) { const k = bell(F.t / 17); if (s.dodge === 1) { p.lean -= k * 20; p.hy += k * 2; p.su += k * 26; p.wu -= k * 18; } else { p.lean += k * 24; p.hy += k * 8; p.su += k * 18; p.sf += k * 16; } }     // geriye yatma, altından kayma
    if (s.fid && (F.state === 'idle' || s.fid.k === 'spit' && F.state === 'walk')) { const f = s.fid, u = f.t / f.n, k = bell(u);
      if (f.k === 'spin') { p.sw += 360 * ease(u); p.wu += k * 14; p.wf += k * 10; }
      else if (f.k === 'spit') { const b = ease(f.t / 14) * (1 - ease((f.t - 16) / 5)), q = ease((f.t - 16) / 5) * (1 - ease((f.t - 28) / 14)); p.lean += q * 20 - b * 9; p.hy += q * 2.5; p.wu += q * 10; }      // başını geri atar, öne eğilip tükürür
      else if (f.k === 'wipe') { const e = ease(Math.min(u, 1 - u) * 4), d = ease((f.t - 12) / 26); p.su += (52 - p.su) * e; p.sf += (108 - p.sf) * e; p.wu += (34 + d * 26 - p.wu) * e; p.wf += (74 + d * 22 - p.wf) * e; p.sw += (96 - p.sw) * e; p.lean += e * 5; }   // namluyu sol kolunun kıvrımından çeker
      else if (f.k === 'roll') { p.lean += Math.sin(u * Math.PI * 2) * 6; p.su += k * 14; p.wu += k * 12; p.hy += k * 1.5; }
      else { const b = [14, 30, 46].reduce((m, c) => Math.max(m, 1 - Math.abs(f.t - c) / 6), 0), e = ease(Math.min(u, 1 - u) * 6); p.su += e * 26; p.sf += e * 30; p.wu += e * 30 + b * 16; p.wf += e * 26 + b * 18; p.sw += (e * -16) + b * 14; } }
    if (F.state === 'win' && s.win) { const u = ease((F.t - 6) / 30), m = (q, v) => { p[q] += (v - p[q]) * u; }, w = Math.sin(F.t * .16);
      if (s.win === 1) { m('wu', 78); m('wf', 86); m('sw', 84); m('lean', 8); }                                                                                  // silahını yerdekine doğrultur
      else if (s.win === 2) { m('su', 128 + w * 8); m('sf', 158 + w * 10); m('wu', 132 - w * 8); m('wf', 160 - w * 10); m('lean', -10); m('hy', 0); }              // iki kolunu açıp haykırır
      else { m('wu', 14); m('wf', 20); m('sw', 14); m('su', 10); m('sf', 18); m('lean', 9 + w * 1.4); } }                                                         // yorgun, silahı aşağıda soluklanır
  }

  const pan = F => SFX.from(F ? clamp((F.x - game.cam - 240) / 240, -1, 1) * .55 : 0);
  return { live, pose, hit, swing, kick, step, tick, unarmed, armed, begin, mercy, pan, voice, LIST };
}
