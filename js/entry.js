// Sahaya çıkış: ilk raundda (hızlı maçta her raundda) dövüşçüler kenardan yürüyerek gelir, diyarın selamını verir.
// Yalnız görüntü: dövüş başlarken ikisi de tam başlangıç yerinde ve `idle` durumundadır.
export function makeEntry(K) {
  const { game, player, enemy, P, SFX, GROUND, dust, sparks, props } = K, FAR = 104; let on = null;
  // her selam: [kare, poz, yumuşama]; ses ve kıvılcım `at` karesinde
  const bow = P(44, 12, 22, 8, 14, 40, -8, -4, 12, 8, 1), up = P(-6, 24, 58, 168, 176, 180, -18, -6, 20, 6, 0), low = P(4, 30, 75, 20, 60, 100, -20, -6, 22, 6, 1);
  const face = P(-2, 24, 70, 62, 150, 179, -10, -4, 12, 6, 0), aside = P(4, 24, 60, 40, 30, 24, -10, -4, 14, 6, 0), point = P(10, 28, 64, 84, 90, 91, -26, -8, 28, 10, 1);
  const knock1 = P(-4, 62, 96, 20, 95, 150, -22, -8, 24, 10, 2), knock2 = P(6, 70, 92, 58, 108, 118, -24, -10, 26, 12, 3), chest = P(14, 24, 60, 34, 128, 150, -10, -4, 14, 6, 0), wide = P(-14, 118, 150, 128, 156, 170, -26, -8, 28, 8, 0);
  const jab1 = P(8, 60, 128, 84, 92, 92, -24, -14, 26, 12, 3), jab2 = P(10, 84, 92, 56, 130, 130, -24, -14, 26, 12, 3), pound1 = P(-2, 30, 70, 96, 150, 178, -18, -6, 22, 6, 0), pound2 = P(4, 30, 70, 60, 120, 178, -22, -8, 24, 10, 3);
  const S = {
    raise: { k: [[0, up], [44, low]], at: { 8: 'draw' } }, bow: { k: [[0, bow], [38, low]], at: {} }, knight: { k: [[0, face], [30, aside], [46, low]], at: { 6: 'draw' } },
    drum: { k: [[0, knock1], [8, knock2], [16, knock1], [24, knock2], [32, knock1], [40, knock2], [52, low]], at: { 10: 'clang', 26: 'clang', 42: 'clang' } }, point: { k: [[0, up], [14, point], [48, low]], at: { 14: 'draw' } },
    chest: { k: [[0, chest], [30, up], [50, low]], at: {} }, roar: { k: [[0, wide], [46, low]], at: {} }, box: { k: [[0, jab1], [9, jab2], [18, jab1], [27, jab2], [36, wide], [52, low]], at: {} }, pound: { k: [[0, pound1], [10, pound2], [20, pound1], [30, pound2], [48, low]], at: { 12: 'pound', 32: 'pound' } },
  };
  const REALM = { rome: ['raise', 'drum'], north: ['drum', 'roar'], japan: ['bow'], ninja: ['bow'], teuton: ['knight'], tilt: ['knight'], hellas: ['pound', 'drum'], egypt: ['raise', 'pound'], steppe: ['point', 'roar'], ottoman: ['chest'], alley: ['box', 'roar'], boxing: ['box'], olympus: ['raise', 'pound'], pirate: ['point', 'roar'], cyber: ['point', 'bow'], plasma: ['bow'] };
  const SHAFT = F => K.WEAPONS[F.weapon]?.shaft, bare = F => F.weaponHand === 'none' || F.weapon === 'fists';
  function pick(F) {
    let k = REALM[K.realm()] || ['raise']; k = k[Math.random() * k.length | 0]; if (bare(F) && ['knight', 'point', 'raise', 'pound', 'drum'].includes(k)) k = Math.random() < .5 ? 'box' : 'roar';
    if (k === 'drum' && (F.shieldType === 'none' || SHAFT(F))) k = SHAFT(F) ? 'pound' : 'raise'; if (k === 'pound' && !SHAFT(F)) k = 'raise'; return k;
  }
  const fresh = () => !game.cine && game.mode !== 'practice' && game.mode !== 'demo' && (game.round === 1 || game.mode === 'quick' || game.mode === 'versus') && !(K.rides() && !(game.mode === 'duel' && game.duel?.d.foot));
  function arm() { on = fresh() ? { t: 0, set: false } : null; }
  function step() {
    if (!on || game.state !== 'intro') return; const first = !on.set;
    if (first) { on.set = true; on.F = [player, enemy].map((F, i) => { const o = { F, home: F.x, d: F === player ? -1 : 1, delay: i * 10, done: 0, how: pick(F) }; F.x = Math.max(18, Math.min(K.WW - 18, F.x + o.d * FAR)); return o; }); }
    on.t++; const left = 196 - game.timer;
    for (const o of on.F) {
      const { F } = o; F.vx = 0; if (F.dead || game.mode === 'road' && game.timer > 140) { F.x = o.home; continue; }
      if (!o.done) {
        if (on.t < o.delay) continue; const g = o.home - F.x, sp = Math.max(.95 + (F.moves?.stats?.speed || 1) * .25, Math.abs(g) / Math.max(1, left - 62)), m = Math.min(Math.abs(g), sp); F.x += Math.sign(g) * m; F.walkAmp = Math.min(1, F.walkAmp + .3); F.walkPh += .105 * m * Math.sign(g) * F.face;
        const st = Math.floor(F.walkPh / Math.PI); if (st !== o.st) { if (o.st != null) { SFX.play('step', { vol: .16, rate: .9 + Math.random() * .2 }); dust(F.x - F.face * 4, 2); } o.st = st; }
        if (Math.abs(o.home - F.x) < .6) { F.x = o.home; o.done = 1; if (left > 34) { F.set('salute'); F.salT = o.how; } }
      } else if (F.state === 'salute') {
        F.x = o.home; const a = S[o.how].at[F.t]; if (a === 'draw') SFX.play('draw', { vol: .4, rate: .95 + Math.random() * .1 }); if (a === 'clang') { SFX.play('clash', { vol: .3, rate: .8 }); } if (a === 'pound') { SFX.play('axewood', { vol: .5, rate: .8 }); dust(F.x + F.face * 10, 6); }
        if (F.t === 12) { game.excite = Math.min(1, Math.max(game.excite, .72)); SFX.crowd(.45); } if (F.t > 62 || left < 10) F.set('idle');
      }
    }
  }
  function pose(F) { const s = S[F.salT] || S.raise; let q = s.k[0]; for (const e of s.k) if (F.t >= e[0]) q = e; return [q[1], q[1] === low ? .1 : /drum|box|pound/.test(F.salT) ? .3 : .13]; }
  /** dövüş başlıyor: herkes yerinde */
  function end() { if (on?.set) for (const o of on.F) { o.F.x = o.home; if (o.F.state === 'salute') o.F.set('idle'); } on = null; }
  return { arm, step, pose, end, S, REALM };
}
