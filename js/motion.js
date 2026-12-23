// Hareket akışı: çizilen poz, isabet pozundan ayrı yürür. Oyunun kendi pozu (F.pose / F.spose) menzili ve isabeti belirlemeye devam eder;
// burası yalnız görüneni kurar: kuruluş, süpürme, darbenin içinden geçme, toparlanma, yere basan ayaklar ve darbenin ilk karesi.
//   step(F, target)      her oyun adımında, F.pose güncellendikten sonra      view(F)   drawPose() için görünen poz (yoksa null)
//   feet(F) / plant(F, J)  yere basan ayaklar, joints() içinden               trail(F)  silahın bu adımda süpürdüğü yay
//   impact(A, O, heavy, blocked)  temas: donma başlamadan kurban darbeyi göstermiş olur      frozen(F)  donmanın her karesi
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, out = u => 1 - (1 - clamp(u, 0, 1)) ** 3, ez = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const KEYS = ['lean', 'su', 'sf', 'wu', 'wf', 'sw', 'bt', 'bs', 'ft', 'fs', 'hy'];
// güç yerden başlar: bacak ve gövde önden, üst kol, ön kol, en son silah
const LAG = { bt: 0, bs: 0, ft: 0, fs: 0, hy: 0, lean: .04, su: .1, sf: .14, wu: .08, wf: .18, sw: .28 };
const LEAD = { bt: 1.5, bs: 1.5, ft: 1.7, fs: 1.7, hy: 1.4, lean: 1.45, su: 1.2, sf: 1.15, wu: 1.2, wf: 1.08, sw: 1 };
// durum: [yayın hızı, sönümü]. 1'in altı biraz taşar ve oturur
const SPRING = { idle: [.24, .82], walk: [.26, .85], block: [.5, .68], hit: [.46, .5], stagger: [.3, .55], dodge: [.42, .72], jump: [.34, .8], kick: [.62, .7], sand: [.5, .72], throw: [.5, .7], pickup: [.34, .8], win: [.14, .9], taunt: [.24, .75] };
const FIXED = new Set(['u', 'fw', 'bf', 'ff', 'bk', 'fk', 'bfa', 'ffa', 'gy']);
const PLANT = new Set(['idle', 'walk', 'block', 'windup', 'active', 'recover', 'dodge', 'throw', 'taunt', 'salute', 'win', 'pickup', 'sand']);

export function makeMotion(K) {
  const { GROUND, BD, WT } = K, S = F => F.mo ||= { v: null, d: {}, from: null, st: '', atk: null, ref: null, feet: null, dip: 0, dipV: 0, land: 0, last: null };
  const view = F => F.mo && F.mo.v && F.mo.ref === F.spose && !WT.raw() ? F.mo.v : null;
  // gardın çizilen ekleri (yüklenen duruş, kişisel duruş, öndeki kalkan) durum değişince bir anda gelip gitmez
  const rest = (F, on) => WT.raw() || !F.mo?.v ? +on : F.mo.rest ?? +on, held = (F, on) => WT.raw() || !F.mo?.v ? +on : F.mo.held ?? +on;
  const hop = F => WT.raw() || !F.mo?.v ? +(F.state === 'jump') : F.mo.hop ?? +(F.state === 'jump');      // zıplama duruşunun payı
  const sweepOf = a => a.k === 'heavy' ? 3 : 3;

  function spring(s, to, w, z, only) { for (const k of KEYS) { const x = s.v[k] - to[k]; let q = (s.d[k] || 0); q += -w * w * x - 2 * z * w * q; s.d[k] = q; s.v[k] += q; } }
  function step(F, target) {
    const s = S(F), a = F.atk, fresh = F.state !== s.st || a !== s.atk && ['windup', 'active'].includes(F.state);
    if (!s.v) { s.v = { ...F.pose }; s.d = {}; }
    if (fresh) { s.from = { ...s.v }; s.st = F.state; s.atk = a; s.t0 = F.t; }
    const was = { ...s.v };
    if (F.state === 'windup' && a) {
      const n = Math.max(3, a.wind * (F.rage > 0 ? .7 : 1) - s.t0), u = clamp((F.t - s.t0 + 1) / n, 0, 1);
      // çabuk gerilir, doruğa yakın yavaşça daha da geriye çekilir: vuruşun geleceği okunur
      for (const k of KEYS) { const e = n < 8 ? ez(.12 + .88 * clamp((u - LAG[k] * .3) / .9, 0, 1)) : out((u - LAG[k] * .5) / .62), more = (a.w[k] - a.a[k]) * .07 * ez((u - .5) * 2); s.v[k] = s.from[k] + (a.w[k] - s.from[k]) * e + (k === 'hy' ? 0 : more); s.d[k] = s.v[k] - was[k]; }
    } else if (F.state === 'active' && a && !a.spin) {
      const n = Math.min(a.act, sweepOf(a)), u = (F.t + 1) / n;
      for (const k of KEYS) { const e = u >= 1 ? 1 : clamp(u * LEAD[k], 0, 1) ** (k === 'sw' ? 1.35 : 1.1), past = u > 1 && a.f ? .06 * (u - 1) : 0; s.v[k] = s.from[k] + (a.a[k] - s.from[k]) * e + (past ? (a.f[k] - a.a[k]) * past : 0); s.d[k] = (s.v[k] - was[k]) * (u >= 1 ? .3 : 1); }
    } else if (F.state === 'recover' && a) {
      // kılıç durmaz, yolunun devamını kesip geçer; ağırlık onu izler, sonra gard geri gelir
      const whole = a.rec + F.penalty, hold = clamp(whole * .42, 7, a.k === 'heavy' ? 17 : 11), hit = F.contact != null;
      if (F.t < hold) spring(s, a.f || a.a, hit ? .5 : .42, .58); else spring(s, target, .2, .86);
    } else if (SPRING[F.state] && F.pose) { let [w, z] = SPRING[F.state]; if (F.state !== 'block') s.give = 0; else if (s.give > 0) { s.give--; w = .27; z = .55; } if (F.state === 'kick' && F.t > 14) { w = .32; z = .8; } spring(s, F.state === 'jump' || F.state === 'salute' ? F.pose : target, w, z); }
    else { s.v = { ...F.pose }; s.d = {}; }
    if (F.run > .02) s.v.lean += F.run * .9;
    const on = F.canAct() ? 1 : 0, sh = on || F.state === 'windup' || F.state === 'recover' ? 1 : 0; s.rest = s.rest == null ? on : s.rest + (on - s.rest) * .24; s.held = s.held == null ? sh : s.held + (sh - s.held) * (sh ? .22 : .5);
    const up = F.state === 'jump' ? 1 : 0; s.hop = s.hop == null ? up : s.hop + (up - s.hop) * .3;
    s.ref = F.spose; s.soft = (s.soft || 0) * .74; walk(F, s);
    s.dipV += -.12 * s.dip - .42 * s.dipV; s.dip += s.dipV;
  }

  // ---------- ayaklar: basan ayak yerinde kalır, gövde üstünden geçer; geride kalan ayak kalkıp öne basar ----------
  const drop = s => { s.feet = null; };
  const feet = F => !!F.mo?.feet && !WT.raw();
  function walk(F, s) {
    if (F.jy > 0) s.fall = F.joints().hip.y; else if (s.fall != null) {      // iniş: gövde bir karede çökmez, dizler düşüşü birkaç karede yutar
      s.want = true; const y = F.joints().hip.y; s.want = false; if (!F.dead && !F.rot && PLANT.has(F.state)) s.soft = clamp(y - s.fall - 5, 0, 13); s.fall = null; }
    if (!PLANT.has(F.state) || F.jy > 0 || F.vy < 0 || F.mountY || F.cut?.leg || F.dead || F.rot) return drop(s);
    const old = F.bd?.feet, b = F.bd; if (b?.wake) return drop(s);
    const kept = s.feet; s.feet = null; if (old) { b.feet = null; b.fw = 0; } s.want = true; const J = F.joints(); s.want = false; s.feet = kept;
    if (!s.feet || old) s.feet = { b: { x: old ? old.b.x : J.bf.x, y: 0 }, f: { x: old ? old.f.x : J.ff.x, y: 0 } };
    const A = s.feet, f = F.face, v = F.vx, sp = Math.abs(v), a = F.atk, want = { b: J.bf.x, f: J.ff.x };
    if (Math.abs(A.b.x - want.b) > 46 || Math.abs(A.f.x - want.f) > 46) { A.b = { x: want.b, y: 0 }; A.f = { x: want.f, y: 0 }; }
    const go = (k, n, lift, lead, hard = 0) => { A[k].go = { from: A[k].x, t: 0, n, lift, lead, hard }; };
    if (F.state === 'active' && F.t === 0 && a && s.stepAt !== K.tick()) { s.stepAt = K.tick(); const e = Math.abs(want.f - A.f.x); if (e > 2 || sp > 1) go('f', 3, a.k === 'heavy' ? 5 : 3, v * 2.1, a.k === 'heavy' ? 1 : .55); }   // öne adım vuruşla aynı karede yere iner
    else if (F.state === 'dodge' && F.t <= 1 && !A.b.go) { const k = v * f < 0 ? 'b' : 'f'; go(k, 6, 5, v * 3); }
    else if (!A.b.go && !A.f.go) {
      const n = Math.round(clamp(9.5 - sp * 1.7, 5, 9)), dir = sp > .25 ? Math.sign(v) : 0, late = k => dir ? (want[k] - A[k].x) * dir : Math.abs(want[k] - A[k].x), lb = late('b'), lf = late('f'), k = lb > lf ? 'b' : 'f', e = Math.max(lb, lf);
      if (e > (dir ? 4 : F.state === 'windup' ? 6 : 3.5)) go(k, n, clamp(2 + sp * 1.8, 2, 6), dir ? v * n * .85 : 0, sp > 1.5 ? .4 : .12);
    }
    for (const k of ['b', 'f']) {
      const q = A[k], g = q.go; if (!g) { const o = q.x - F.x, m = sp > .5 ? 28 : 24; if (Math.abs(o) > m) q.x = F.x + Math.sign(o) * m; continue; }     // yetişemeyen ayak sürüklenir
      const u = ez(++g.t / g.n); q.x = g.from + (want[k] + g.lead * (1 - g.t / g.n * .35) - g.from) * u; q.y = Math.sin(Math.PI * Math.min(1, g.t / g.n)) * g.lift;
      if (g.t >= g.n) { q.go = null; q.y = 0; s.dipV += g.hard * 1.5 + .1; if (g.hard > .5) K.stomp(F, q.x, g.hard); }
    }
  }
  function plant(F, J) {
    const s = F.mo; if (!s || s.want || !s.feet || WT.raw() || F.bd?.feet || !PLANT.has(F.state) || s.ref !== F.spose) return;
    const A = s.feet, f = F.face, d = clamp(s.dip, -1, 4.5) - (s.soft > .1 ? s.soft : 0);
    if (Math.abs(d) > .05) for (const k in J) if (!FIXED.has(k) && J[k]?.y != null) J[k].y += d;
    for (const [k, j, t] of [['b', 'bf', 'bfa'], ['f', 'ff', 'ffa']]) {
      const q = A[k], g = q.go; let y = q.y, tilt = 0;
      if (g) { const u = g.t / g.n; tilt = u < .55 ? 30 * (1 - u) : -16 * (u - .5) * 2; }
      else if ((J.hip.x - q.x) * f > 11) { tilt = 24; y = 1; }                        // ağırlık önde, arka topuk kalkık
      J[j] = { x: q.x, y: GROUND - y }; J[t] = tilt;
    }
    BD.knees(F, J);
    // diz yere girecek kadar çöküldüyse gövde o kadar kalkar: kemik boyları bozulmaz
    for (let i = 0; i < 3; i++) { const o = Math.max(J.bk.y, J.fk.y) - (GROUND - 3); if (o <= 0) break; for (const k in J) if (!FIXED.has(k) && J[k]?.y != null) J[k].y -= o + .4; BD.knees(F, J); }
  }

  // ---------- silahın izi: iki adım arası el çevresindeki açıyla doldurulur, hızlı savuruşta da yay kopmaz ----------
  function trail(F) {
    const s = S(F), on = F.state === 'active' || F.state === 'recover' && F.t < 5, T = F.trail;
    if (!on) { if (T.length) T.splice(0, 5); s.last = null; if (F.state === 'windup' && F.t >= (F.atk?.wind || 9) - 2) s.last = grab(F); return; }
    const J = grab(F), o = s.last || J; s.last = J;
    const ang = q => Math.atan2(q.tip.y - q.wh.y, q.tip.x - q.wh.x), len = q => Math.hypot(q.tip.x - q.wh.x, q.tip.y - q.wh.y), a0 = ang(o), l0 = len(o), l1 = len(J), ml = Math.hypot(J.mid.x - J.wh.x, J.mid.y - J.wh.y), mo = Math.atan2(J.mid.y - J.wh.y, J.mid.x - J.wh.x) - ang(J);
    let da = ang(J) - a0; const swing = F.mo.v.sw - (s.sw ?? F.mo.v.sw); s.sw = F.mo.v.sw; da -= Math.round(da / Math.PI / 2) * Math.PI * 2; if (Math.abs(da) > 2.4 && Math.sign(da) === Math.sign(swing) * F.face) da -= Math.sign(da) * Math.PI * 2;      // dönüş yönü pozdan gelir
    const n = clamp(Math.ceil(Math.abs(da) * 32 / 14), 1, 5);
    for (let i = 1; i <= n; i++) { const u = i / n, a = a0 + da * u, l = l0 + (l1 - l0) * u, x = o.wh.x + (J.wh.x - o.wh.x) * u, y = o.wh.y + (J.wh.y - o.wh.y) * u; T.push({ x: x + Math.cos(a) * l, y: y + Math.sin(a) * l, m: { x: x + Math.cos(a + mo) * ml, y: y + Math.sin(a + mo) * ml } }); }
    const cap = F.state === 'active' ? 13 : Math.max(2, 11 - F.t * 3); if (T.length > cap) T.splice(0, T.length - cap);
  }
  const grab = F => { const J = F.joints(); return { wh: J.wh, mid: J.mid, tip: J.tip }; };

  // ---------- temas ----------
  function impact(A, O, heavy, blocked) {
    const o = S(O), p = heavy ? 1 : .7; WT.jolt(O, blocked ? 1.7 : 1.1); if (blocked) {
      WT.jolt(A, 1.2); if (o.v && O.state === 'block') { const k = heavy ? 1.3 : .8, m = { lean: -13, wu: -34, wf: 16, sw: 12, su: -28, sf: 14, hy: 3 }; for (const q in m) { o.v[q] += m[q] * k * .6; o.d[q] = m[q] * k * .22; } o.give = 16; o.dipV += 1.1 * k; }      // gard darbeyi taşır: kollar göğse gömülür, dizler esner
      return; }
    BD.jolt(O, 1.5 * p); const to = O.hitPose;
    if (O.state === 'hit' && to && o.v) { const k = heavy ? .62 : .45; for (const q of KEYS) { const d = (to[q] - o.v[q]) * k; o.v[q] += d; o.d[q] = d * .22; } o.st = 'hit'; o.from = { ...o.v }; o.ref = O.spose; }
  }
  // donarken bile et ezilmeye, baş savrulmaya devam eder; yalnız çok daha yavaş
  function frozen(F) { const s = F.mo; if (!s?.v || F.state !== 'hit' || !F.hitPose) return; for (const q of KEYS) s.v[q] += (F.hitPose[q] - s.v[q]) * .07; BD.jolt(F, .1); s.ref = F.spose; }
  return { hop, rest, held, step, view, feet, plant, trail, impact, frozen };
}
