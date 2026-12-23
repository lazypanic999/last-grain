// Dövüşün üstüne eklenen dört şey: yaralar, silah özellikleri, arena (tekme, kum, yerden silah kapma), dövüş sonunda bağışla ya da infaz et.
// Temel dövüş (can, zincir, blok, özel) değişmez; main.js buraya `GR.` ile bağlanır. Metinler T(tr, en) ile burada durur.
import { lang } from './lang.js';
const T = (tr, en) => lang() === 'en' ? en : tr;
const MERCY = 'lastgrain.mercy.v1', HINT = 'lastgrain.grit.hint';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ---------- silah özellikleri: her silah ailesinin tek bir huyu var, ek tuş istemez ----------
const FAMILY = {
  hook: ['axe', 'daneaxe', 'poleaxe', 'teber', 'khopesh'],
  reach: ['hasta', 'trident', 'bident', 'vspear', 'yari', 'jida', 'dory', 'reed', 'naginata', 'plasmastaff', 'keraunos'],
  crush: ['mace', 'hammer', 'club', 'sefax', 'bottle'],
  slash: ['sabre', 'kilij', 'yatagan', 'falchion', 'cutlass', 'sica', 'kopis', 'harpe'],
  first: ['katana', 'nodachi', 'monokatana', 'ninjato'],
  close: ['gladius', 'xiphos', 'dagger', 'tanto', 'vibroknife'],
  answer: ['longsword', 'arming', 'vsword', 'plasmablade'],
};
const TRAIT = Object.fromEntries(Object.entries(FAMILY).flatMap(([t, L]) => L.map(w => [w, t])));
const SAY = {
  hook: ['AĞIR VURUŞUN KALKANI ÇEKİP AÇAR', 'HEAVY HITS HOOK THE SHIELD OPEN'],
  reach: ['ÜSTÜNE YÜRÜYENİ DURDURUR', 'STOPS A RIVAL WHO WALKS IN'],
  crush: ['ZIRHI EZER, NEFES KESER', 'CRUSHES ARMOUR, STEALS BREATH'],
  slash: ['YARASI UZUN SÜRE KANAR', 'ITS WOUNDS KEEP BLEEDING'],
  first: ['BEKLEYİP VURURSAN İLK KESİK DERİN', 'WAIT, AND THE FIRST CUT IS DEEP'],
  close: ['DİBE GİRİNCE DAHA SERT', 'HITS HARDER UP CLOSE'],
  answer: ['SAVUNMADAN SONRA SERT KARŞILIK', 'HITS HARD RIGHT AFTER A BLOCK'],
};
// kum olmayan zeminler: ring, neon şehir, plazma salonu
const NO_SAND = ['boxing', 'cyber', 'plasma'];

export function makeGrit(K) {
  const { game, player, enemy, props, parts, hazards, WEAPONS, POSES, P, GROUND, WW, W, SFX, popup, text, center, feedback, rnd, clamp, dust, sparks, rumble, BD, RUN, TUNE, OUT } = K;
  const lvl = v => v >= 20 ? 2 : v >= 9 ? 1 : 0, leg = F => lvl(F.hurt?.leg || 0), arm = F => lvl(F.hurt?.arm || 0), head = F => lvl(F.hurt?.head || 0);
  const armedW = F => !F.noWeapon && F.weaponHand !== 'none' && !WEAPONS[F.weapon]?.free && !['fist', 'glove'].includes(F.weapon);
  const trait = F => F.noWeapon ? null : TRAIT[F.weapon] || null, stat = { drop: 0, kick: 0, kickHit: 0, sand: 0, sandHit: 0, hook: 0, stop: 0, first: 0, close: 0, answer: 0, crush: 0, steal: 0, wounds: 0 };
  const fresh = () => ({ hurt: { leg: 0, arm: 0, head: 0 }, blind: 0, sandCd: 0, dropCd: 0, calm: 0, guardT: 0, hookCd: 0 });

  // ---------- yaralar ----------
  const speed = F => [1, .84, .68][leg(F)], regen = F => [1, .85, .7][head(F)];
  function pose(F, p, on = +F.canAct()) {
    const l = leg(F), a = arm(F);
    if (l && F.walkAmp > .05 && F.canAct()) { const s = Math.max(0, Math.sin(F.swalk ?? F.walkPh)); p.hy += s * 3.2 * l * F.walkAmp; p.lean += s * 5 * l * F.walkAmp; }
    else if (l === 2 && on > .01) { p.lean += 5 * on; p.hy += 1.5 * on; }
    if (a && on > .01) { p.wu -= 7 * a * on; p.wf -= 9 * a * on; p.sw -= 8 * a * on; }                                // yaralı kol aşağı sarkar
    if (F.blind > 0 && on > .01) { const q = on * Math.min(1, F.blind / 10); p.su += (120 - p.su) * q; p.sf += (165 - p.sf) * q; p.lean -= 8 * q; }                              // eliyle gözünü siler
  }
  function hit(A, O, a, pt, J, dmg, heavy, label) {
    if (O.hp <= 0 || O.state === 'down' && !O.hurt) return;
    const seg = (p, q) => { const vx = q.x - p.x, vy = q.y - p.y, t = clamp(((pt.x - p.x) * vx + (pt.y - p.y) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(pt.x - p.x - vx * t, pt.y - p.y - vy * t); };
    const near = Math.min(seg(J.sh, J.we), seg(J.we, J.wh)), z = a.h === 'low' || pt.y > J.hip.y + 2 ? 'leg' : pt.y < J.neck.y + 1 ? 'head' : near < 6 ? 'arm' : null;
    if (z) {
      const was = lvl(O.hurt[z]); O.hurt[z] += dmg; const now = lvl(O.hurt[z]);
      if (now > was) { stat.wounds++; popup(z === 'leg' ? T('BACAĞI YARALI', 'LEG WOUNDED') : z === 'arm' ? T('KOLU YARALI', 'ARM WOUNDED') : T('SERSEMLEDİ', 'DAZED'), O.x, GROUND - 92, '#ffb07a'); if (z === 'arm' && now === 2) drop(O, A); }
    }
    if (heavy && (label || z === 'arm') && a.kind !== 'bash') drop(O, A);
  }
  // ağır darbe silahı elden düşürür; sahibi ya da rakibi yerden kapabilir
  function drop(F, by) {
    if (!armedW(F) || F.disarmed || F.dropCd > 0 || game.mode === 'practice' || game.bushido || props.some(p => p.kind === 'sword' && p.owner === F)) return;
    const J = F.joints(), d = -F.face; F.noWeapon = true; F.dropCd = 1200; F.reach = 24; stat.drop++;
    props.push({ kind: 'sword', w: F.weapon, owner: F, x: clamp(J.wh.x, 24, WW - 24), y: J.wh.y, vx: d * rnd(1.4, 2.4), vy: -rnd(2, 3), a: rnd(0, 6), va: d * rnd(.2, .4), floor: GROUND + rnd(2, 7), face: F.face });
    popup(T('SİLAHI DÜŞTÜ!', 'DISARMED!'), F.x, GROUND - 102, '#ffd34d'); SFX.play('clash', { vol: .8, rate: .8 }); SFX.crowd(.7); game.excite = Math.min(1, game.excite + .25); if (by) rumble(by, .3, .6, 140); rumble(F, .8, .6, 220);
  }
  function pick(F) {
    if (!F.noWeapon || F.weaponHand === 'none' || F.disarmed || !F.canAct()) return;
    const p = props.find(q => q.kind === 'sword' && !q.fly && Math.abs(q.x - F.x) < 13 && q.y > GROUND - 20 && !(q.owner.dead)); if (!p) return;
    const w = p.w || p.owner.weapon, own = p.owner === F && w === F.weapon; props.splice(props.indexOf(p), 1);
    F.weapon = w; F.reach = WEAPONS[w].reach; F.noWeapon = false; F.set('pickup'); F.t = 16; SFX.play('draw', { vol: .8 }); F.dropCd = Math.max(F.dropCd, 300);
    if (!own) stat.steal++; popup(own ? 'SİLAHINI KAPTI' : T('RAKİBİN SİLAHINI KAPTI', 'TOOK THE RIVAL\'S WEAPON'), F.x, GROUND - 80, '#ffe4ad');
  }
  const FIST = { w: P(-4, 60, 110, -30, 70, 90, -26, -10, 26, 12, 3), a: P(20, 40, 100, 78, 92, 92, -38, -16, 36, 12, 3), f: P(16, 40, 100, 66, 90, 90, -36, -14, 34, 12, 3) };
  function atk(F, a) {
    if (F.noWeapon && F.weaponHand !== 'none' && a.k !== 'special' && a.kind !== 'bash') { const h = a.k === 'heavy'; return { ...a, ...FIST, name: T('YUMRUK', 'PUNCH'), kind: 'punch', h: null, alts: null, vr: null, dir: null, wind: h ? 13 : 7, act: 5, rec: h ? 18 : 11, dmg: h ? 8 : 4, kb: h ? 3 : 1.4, stun: h ? 22 : 13, lunge: 3.6, gdmg: 1, sever: 0 }; }
    const n = arm(F); return n ? { ...a, wind: a.wind + n * 2 } : a;
  }
  function deal(A, O, a, dmg, heavy) {
    dmg *= [1, .9, .78][arm(A)]; const t = a.kind === 'punch' || a.kind === 'bash' ? null : trait(A), d = Math.abs(A.x - O.x), say = (s, e) => popup(T(s, e), A.x, GROUND - 98, '#ffcf73');
    if (t === 'crush') { const ar = O.stats.armor || 0; if (ar > .02) { dmg *= 1 / (1 - ar) * 1.08; if (heavy) say('ZIRHI EZDİ', 'ARMOUR CRUSHED'); } O.st = Math.max(0, O.st - (heavy ? 16 : 7)); stat.crush++; }
    else if (t === 'slash') O.bleed += heavy ? 150 : 70;
    else if (t === 'reach' && O.state === 'walk' && O.vx * O.face > .25 && d > 34) { dmg *= 1.2; O.vx += A.face * 3.2; stat.stop++; say('DURDURDU', 'STOPPED'); }
    else if (t === 'first' && A.calmAtk > 110) { dmg *= 1.3; stat.first++; say('İLK KESİK', 'FIRST CUT'); }
    else if (t === 'close' && d < 27) { dmg *= 1.15; stat.close++; }
    else if (t === 'answer' && game.tick - A.guardT < 48) { dmg *= 1.25; A.guardT = 0; stat.answer++; say('KARŞILIK', 'ANSWER'); }
    return dmg;
  }
  // engellenen vuruş: true dönerse vuruşun geri kalanı işlenmez
  function blocked(A, O, a, heavy) {
    O.guardT = game.tick;
    if (!heavy || trait(A) !== 'hook' || a.kind === 'bash' || O.hookCd > 0 || O.shieldType === 'none' || O.noShield) return false;
    O.hookCd = 420; O.guardBroken = 70; O.vx -= A.face * 3; O.set('stagger'); O.t = 26; stat.hook++;
    popup(T('KALKANI ÇEKTİ', 'SHIELD HOOKED'), O.x, GROUND - 90, '#ffd34d'); SFX.play('axewood', { vol: .9 }); feedback(.5, 5, A.face, [A, O]); return true;
  }

  // ---------- arena: L+O tekme, S+O kum ----------
  function dirty(F, i, O) {
    if (!i.throw || !F.canAct()) return false;
    if (i.block) { if (F.st > 14 && !F.tired) { F.st -= 14; F.set('kick'); F.did = false; stat.kick++; } return true; }
    if (i.down) { if (NO_SAND.includes(K.realm())) { return true; } if (F.sandCd <= 0) { F.set('sand'); F.sandCd = 540; stat.sand++; } else if (F === player) popup(T('BEKLE', 'WAIT'), F.x, GROUND - 74, '#a8947c'); return true; }
    return false;
  }
  const KD = P(-6, 60, 90, 20, 60, 100, -10, -16, 40, 34, 3), KW = P(-8, 50, 95, 20, 70, 110, -12, -20, 78, 6, 2), KA = P(-20, 40, 80, 0, 50, 100, -14, -20, 92, 86, 2), SW = P(40, 60, 40, 30, 60, 70, -30, -40, 60, 0, 13), SA = P(12, 86, 96, 30, 60, 80, -36, -14, 34, 10, 3);
  function act(F, O) {
    const f = F.face, d = Math.abs(O.x - F.x);
    if (F.state === 'kick') {
      if (F.t === 9) SFX.swish(true);
      if (F.t >= 9 && F.t <= 12 && !F.did && K.kickAt(F, O)) { F.did = true; stat.kickHit++; }      // mangal, fener ya da yerdeki rakip
      if (F.t >= 9 && F.t <= 12 && !F.did && d < 40 && !['dodge', 'down', 'wake'].includes(O.state) && !O.invuln && O.jy < 14) {
        F.did = true; stat.kickHit++; const g = O.state === 'block'; O.set('hit'); O.stun = g ? 24 : 18; O.hitPose = POSES.hitLow; O.vx = f * (g ? 7.4 : 6.4); O.st = Math.max(0, O.st - 12); O.hp = Math.max(1, O.hp - 1);
        BD.blow(O, { d: f, h: .55, p: .9 }); SFX.play('kick', { vol: 1 }); SFX.play('v_gasp', { vol: .5, rate: .95 }); SFX.play('g_slam', { vol: .4 }); dust(O.x, 8); feedback(.5, 5, f, [F, O]); rumble(O, .7, .6, 160); popup(T('TEKME', 'KICK'), O.x, GROUND - 80, '#ffcf73');
      }
      if (F.t >= (F.did ? 24 : 32)) F.set('idle'); return [F.t < 9 ? KW : F.t < 17 ? O.state === 'down' && d < 40 ? KD : KA : F.moves.idle, .45];
    }
    if (F.t === 14) {
      const c = K.realm() === 'north' ? ['#ffffff', '#dfe8f8', '#b8c8e4'] : ['#e2c590', '#d6b67f', '#b8935c']; SFX.play('sandthrow', { vol: .9 }); SFX.swish(false);
      for (let i = 0; i < 34; i++) parts.push({ t: 'm', x: F.x + f * 12, y: GROUND - 26 + rnd(-4, 4), vx: f * rnd(2.5, 8.5), vy: -rnd(-.6, 2.4), c: c[i % 3], life: Math.round(rnd(18, 34)) });
      if (d < 66 && !['dodge', 'down', 'wake'].includes(O.state) && !(O.state === 'block' && O.shieldType !== 'none' && !O.noShield) && !O.crouch) { O.blind = 100; stat.sandHit++; if (O.canAct() || O.state === 'windup') { O.set('hit'); O.stun = 14; O.hitPose = POSES.hitHigh; } popup(T('GÖZÜNE GELDİ!', 'IN THE EYES!'), O.x, GROUND - 84, '#ffe4ad'); SFX.crowd(.4); }
    }
    if (F.t >= 26) F.set('idle'); return [F.t < 12 ? SW : SA, .4];
  }
  function tick(F) { for (const k of ['blind', 'sandCd', 'dropCd', 'hookCd']) if (F[k] > 0) F[k]--; if (F.state === 'windup' && F.t <= 1) F.calmAtk = F.calm; F.calm = ['windup', 'active', 'recover', 'hit', 'stagger', 'down'].includes(F.state) ? 0 : (F.calm || 0) + 1; }
  // yapay zekâ: gözüne kum gelince geri çekilir, arkanda ateş ya da duvar varsa tekme atar, silahsızsa silaha koşar
  function ai(i, me, pl) {
    if (!i || me.dead || game.state !== 'fight') return i; const d = Math.abs(pl.x - me.x), dir = pl.x > me.x ? 1 : -1, away = dir > 0 ? 'left' : 'right';
    if (me.blind > 0) return me.blind > 30 ? { [away]: true } : {};
    if (me.noWeapon && me.weaponHand !== 'none' && !props.some(p => p.kind === 'sword' && p.owner === me && !p.fly)) { const p = props.find(q => q.kind === 'sword' && !q.fly); if (p) return { [p.x < me.x ? 'left' : 'right']: true }; }
    if (!me.canAct() || me.tired) return i; const k = .5 + game.difficulty.defense * .5;
    const danger = hazards().some(h => (h.type === 'fire' || h.up) && (h.x - pl.x) * dir > 0 && Math.abs(h.x - pl.x) < 58) || (dir > 0 ? pl.x > WW - 62 : pl.x < 62);
    if (me.st > 40 && d < 74 && hazards().some(h => h.up && (h.x - me.x) * dir > 4 && (h.x - me.x) * dir < 30 && (pl.x - h.x) * dir > 2) && Math.random() < .007 * k) return { block: true, throw: true };
    if (d < 36 && me.st > 40 && Math.random() < (danger ? .03 : pl.state === 'block' ? .012 : .0015) * k) return { block: true, throw: true };
    if (d > 34 && d < 60 && me.sandCd <= 0 && !NO_SAND.includes(K.realm()) && !pl.blind && Math.random() < .0016 * k) return { down: true, throw: true };
    return i;
  }

  // ---------- dövüşün sonu ----------
  const key = () => K.realm() + ':' + enemy.title, story = () => ['quick', 'road', 'career', 'run', 'daily', 'grudge'].includes(game.mode);
  let ask = null, note = null;
  // infaz başlasın mı? Oyuncu kazandıysa karar onun: J infaz, L bağışla. Cevap gelmezse eskisi gibi infaz.
  function choice(fn) {
    if (fn.w !== player || !story() || fn.type === 'headless' || fn.l.headless) return true;
    if (ask?.fn !== fn) { ask = { fn, t: 0 }; SFX.play('timpani', { vol: .6 }); }
    ask.t++; const i = K.input(); if (!i.block) ask.free = true;      // dövüşten basılı kalan L sayılmaz
    if ((i.light || i.heavy) && ask.t > 15) { decide(false); return true; }
    if (i.block && ask.free && ask.t > 15) { spare(fn); return false; }
    if (ask.t > 420) { decide(false); return true; }
    return false;
  }
  function decide(mercy) {
    ask = null; RUN.tally(mercy); const all = load(MERCY, {}), k = key();
    if (mercy) { let h = 0; for (const c of k + (all[k]?.n || 0)) h = h * 31 + c.charCodeAt(0) | 0; all[k] = { n: (all[k]?.n || 0) + 1, mad: !!(h & 1) }; } else { delete all[k]; if (game.mode === 'run' && RUN.S.run) RUN.S.run.fear = true; }
    const am = ambush(); if (am && mercy) { all[k].mad = false; RUN.S.run.ally = { realm: am.realm, title: am.title }; RUN.S.run.helped = false; } else if (am) RUN.S.run.reroll++;   // pusu: bağışlarsan yoldaşın olur, öldürürsen kart hakkı
    save(MERCY, all);
  }
  function spare(fn) {
    decide(true); const { w, l } = fn; fn.phase = 'done'; fn.t = 0; fn.type = 'mercy'; l.finPose = P(52, 20, 10, 20, 10, 20, -12, -96, 88, 2, 0); l.finK = .07; w.finPose = POSES.win; w.finK = .08; w.vx = -w.face * 3.6;
    if (RUN.on()) w.hp = Math.min(100, w.hp + 6);
    popup(T('CANINI BAĞIŞLADIN', 'YOU SPARED THEM'), (w.x + l.x) / 2, GROUND - 84, '#97dfd1'); SFX.crowdBig(); SFX.play('acclaim', { vol: .8 }); game.excite = 1;
  }
  const ambush = () => { const r = game.mode === 'run' && RUN.S.run, f = r && r.path[r.n - 1]; return f?.ambush ? f : null; };
  function round() {
    note = null; ask = null; if (!story()) return; const m = load(MERCY, {})[key()];
    if (m) { if (m.mad) enemy.stats = { ...enemy.stats, dmg: enemy.stats.dmg * 1.1 }; else enemy.hp = enemy.dhp = Math.max(20, enemy.hp - 15);
      note = { t: 0, s: m.mad ? T('CANINI BAĞIŞLAMIŞTIN. KİNİYLE GERİ GELDİ.', 'YOU SPARED THEM ONCE. THEY RETURN WITH A GRUDGE.') : T('CANINI BAĞIŞLAMIŞTIN. ELİ SANA AĞIR GİDİYOR.', 'YOU SPARED THEM ONCE. THEY FIGHT WITH A HEAVY HEART.') }; }
    if (ambush()) { player.st = 55; note = { t: 0, s: T('PUSU! CANINI BAĞIŞLADIĞIN RAKİP YOLUNU KESTİ.', 'AMBUSH! THE RIVAL YOU SPARED CUTS YOU OFF.') }; SFX.play('horn', { vol: .6 }); }
    else if (game.mode === 'run' && RUN.S.run?.fear) { RUN.S.run.fear = false; enemy.hp = enemy.dhp = Math.max(20, enemy.hp - 6); note = { t: 0, s: T('SON İNFAZINI DUYDU. KORKUYOR.', 'THEY HEARD OF YOUR LAST KILL. THEY ARE AFRAID.') }; }
  }

  // ---------- ekran ----------
  const tags = F => [F.noWeapon && !F.disarmed && F.weaponHand !== 'none' && [T('SİLAHSIZ', 'UNARMED'), '#ffe4ad'], F.blind > 0 && [T('KÖR', 'BLIND'), '#ffe4ad'], leg(F) && F.slow <= 0 && [T('TOPAL', 'LIMPING'), leg(F) > 1 ? '#ff9a5a' : '#c8a070'], arm(F) && [T('YARA: KOL', 'BAD ARM'), '#ff9a7a'], head(F) && [T('SERSEM', 'DAZED'), '#d8b0ff']];
  // göze gelen kum: tırtıklı kenarlı lekeler, iki yoğunlukta bir kez çizilip saklanır
  const veils = {};
  function veil(snow, few) {
    const k = snow + '' + few; if (veils[k]) return veils[k]; const c = veils[k] = document.createElement('canvas'); c.width = W; c.height = 250; const g = c.getContext('2d'), C = snow ? ['#8fa2c4', '#c4d2ea', '#eef3ff'] : ['#6e5230', '#a8844e', '#d6b67f'];
    for (let i = 0; i < (few ? 16 : 40); i++) { const x0 = (i * 137.5 + 31) % W, y0 = (i * 83.7 + i * i % 41) % 250, q = 3 + i * 7 % 9;
      for (let y = -q; y <= q; y++) for (let x = -q * 1.5 | 0; x <= q * 1.5; x++) { const d = Math.hypot(x / 1.5, y) / q + ((x * 7 + y * 13 + i * 5 & 7) - 3) * .045; if (d > 1 || d > .72 && (x + y & 1)) continue; g.fillStyle = C[d > .6 ? 0 : y > 0 ? 1 : 2]; g.fillRect(Math.round(x0 + x), Math.round(y0 + y), 1, 1); } }
    return c;
  }
  let seen = null;
  function hud() {
    if (game.state === 'finish') {
      if (ask && game.fin?.phase === 'kneel') { const y = 66; K.panel(W / 2 - 112, y - 8, 224, 34); center(T('J  İNFAZ ET', 'J  EXECUTE') + '        ' + T('L  BAĞIŞLA', 'L  SPARE'), y, 1, '#ffd477'); center(ambush() ? T('İNFAZ: +1 KART DEĞİŞTİRME   BAĞIŞLA: YOLDAŞIN OLUR', 'EXECUTE: +1 CARD DEAL   SPARE: THEY JOIN YOU') : RUN.on() ? T('İNFAZ: SONRAKİ RAKİP KORKAR   BAĞIŞLA: +6 CAN', 'EXECUTE: NEXT RIVAL FEARS YOU   SPARE: +6 HEALTH') : T('BAĞIŞLADIĞIN RAKİP BİR GÜN GERİ DÖNER', 'A RIVAL YOU SPARE WILL RETURN ONE DAY'), y + 11, 1, '#d8c4a8'); }
      return;
    }
    if (game.state !== 'fight') return;
    if (player.blind > 0) K.ctx.drawImage(veil(K.realm() === 'north', player.blind < 45), 0, 10);
    if (note && note.t++ < 230) center(note.s, 100, 1, '#97dfd1');
    else if (!note && game.round === 1 && game.timer < 480 && game.mode !== 'practice') { if (seen == null) seen = load(HINT, 0); if (game.timer < 300 && trait(player)) center(T(...SAY[trait(player)]), 100, 1, '#ffcf73'); if (seen < 8) center(T('L + O  TEKME      S + O  KUM AT      O  SİLAH FIRLAT', 'L + O  KICK      S + O  THROW SAND      O  THROW WEAPON'), 111, 1, '#d8c4a8'); if (game.timer === 479) save(HINT, ++seen); }
  }
  return { fresh, speed, regen, pose, hit, pick, atk, deal, blocked, dirty, act, tick, ai, choice, round, hud, tags, trait, stat, drop, leg, arm, head, SAY: t => T(...SAY[t]), traitOf: w => TRAIT[w] || null, get asking() { return !!ask; } };
}
