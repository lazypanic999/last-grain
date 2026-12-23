// Ağırlık fiziği: silahın ataleti, kalkana ve bıçağa çarpınca sekme, itişme, nefes, pelerin ve yerdeki eşyalar.
// Yalnız görüntüyü değiştirir. Hasar, süre ve menzil aynı kalsın diye isabet hesabı exact() içinde ağırlıksız iskeletle yapılır.
//   step(F)                 her adımda bir kez        pose(F, p)   drawPose() sonunda açı ekler
//   clash(A, D, {heavy, parry})  engellenen vuruş     bite(A, D, heavy)  ete giren vuruş     whiff(A)  boşa giden vuruş
//   shove(a, b, v)          göğüs göğüse çarpma       cloth(F, J)  pelerin noktaları      prop(p)   yerdeki eşya
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const STILL = new Set(['down', 'dying', 'dead', 'fin', 'wake']), SWING = new Set(['windup', 'active', 'recover']);
// her yay: [açısal hız, sönüm, en çok]. Ağır silah yavaş döner, geç durur.
const SPR = { sw: [.34, .3, 34], lean: [.2, .42, 14], arm: [.27, .36, 30], off: [.24, .4, 34], head: [.3, .32, 16] };
const LIGHT = { dagger: .55, tanto: .55, gladius: .85, sica: .85, fist: .6 };

export function makeWeight(K) {
  const { GROUND, WW, rnd } = K; let raw = 0;
  const S = F => F.wt ||= { sw: 0, swV: 0, lean: 0, leanV: 0, arm: 0, armV: 0, off: 0, offV: 0, head: 0, headV: 0, vx: 0, a: null, dir: 1, cape: null };
  const mass = F => F.noWeapon ? .6 : LIGHT[F.weapon] || (F.moves?.mass || 1) * (K.WEAPONS[F.weapon]?.shaft ? 1.12 : 1);
  const exact = fn => { raw++; try { return fn(); } finally { raw--; } };

  function step(F) {
    const s = S(F), m = mass(F), a = F.pose.sw, still = STILL.has(F.state);
    const turn = s.a == null || Math.abs(a - s.a) > 90 ? 0 : a - s.a; s.a = a; if (Math.abs(turn) > 1.2) s.dir = Math.sign(turn);
    const ax = clamp((F.vx - s.vx) * F.face, -3, 3); s.vx = F.vx;
    if (!still) {
      s.swV -= turn * .13 * m * (F.state === 'active' ? .5 : 1);                                         // uç elden sonra gelir, el durunca taşar
      const own = F.state === 'hit' || F.state === 'stagger' ? .25 : SWING.has(F.state) ? .45 : 1;       // darbe hareketi body.js'in işi
      s.leanV -= ax * 1.5 * own; s.headV -= ax * 1.1 * own; s.armV -= ax * 2 * own; s.swV -= ax * 1.6 * m * own;
    }
    if (s.stop && ((s.stop.t += F.state === 'windup' ? 3 : 1) >= s.stop.n || !SWING.has(F.state) && F.state !== 'idle' && F.state !== 'walk')) s.stop = null;
    if (F.state === 'windup' || (F.state === 'active' && F.t < 1)) s.first = exact(() => F.drawPose());                 // savuruşun başladığı poz
    for (const k in SPR) {
      const [w0, z, lim] = SPR[k], w = k === 'sw' ? w0 / Math.sqrt(m) : w0;
      s[k + 'V'] += -w * w * s[k] - 2 * z * w * s[k + 'V']; s[k] += s[k + 'V'];
      if (Math.abs(s[k]) > lim) { s[k] = Math.sign(s[k]) * lim; s[k + 'V'] *= .4; }
      if (still) { s[k] *= .8; s[k + 'V'] *= .7; }
    }
    cape(F, s);
  }

  // temas: silah değdiği yerde durur. Çizilen kol o anki açıda tutulur, sonra bırakılır; oyunun kendi pozu alttan işlemeye devam eder.
  const HOLD = ['wu', 'wf', 'sw', 'lean'];
  function hold(F, D, deep, n, keep) {
    const s = S(F), now = F.drawPose(), from = s.first || now, plane = D.x - F.face * deep, c = {}; let best = 1, low = 1e9;           // exact() içinde çağrılır: ağırlıksız poz
    const reach = u => { const q = { ...now }; for (const k of HOLD) q[k] = from[k] + (now[k] - from[k]) * u; const J = F.joints(q); return Math.max((J.tip.x - plane) * F.face, (J.mid.x - plane) * F.face); };
    // savuruşun yolunda geriye yürü: silahın karşıdakinin yüzeyini geçmediği en ileri an temas anıdır
    for (let i = 8; i >= 0; i--) { const o = reach(i / 8); if (o <= 0) { best = i / 8; break; } if (o < low - .5) { low = o; best = i / 8; } }
    for (const k of HOLD) c[k] = from[k] + (now[k] - from[k]) * best;
    s.stop = { c, t: 0, n, keep };
  }
  function pose(F, p) {
    const s = F.wt; if (!s || raw || STILL.has(F.state)) return;
    K.extra?.(F, p);                                                               // duruş çeşitleri (js/feel.js)
    if (s.stop) { const { c, t, n, keep } = s.stop, u = clamp((t - keep) / (n - keep), 0, 1), w = 1 - u * u * (3 - 2 * u); for (const k of HOLD) p[k] += (c[k] - p[k]) * w; }
    const act = F.state === 'active' ? .55 : 1;
    p.sw += s.sw * act; p.wf += s.arm * .55 + s.sw * .22 * act; p.wu += s.arm * .4; p.lean += s.lean;
    p.sf += s.off; p.su += s.off * .55 + s.arm * .2;
    const tired = clamp(1 - F.st / 100, 0, 1), rest = F.canAct() ? 1 : .3;
    const b = Math.sin(K.tick() * (.05 + .07 * tired) + (F.face > 0 ? 0 : 1.7)), q = (.5 + 3.2 * tired * tired) * rest * b;       // yoruldukça göğüs iner kalkar
    p.lean += q; p.su += q * .8; p.wu -= q * .8; p.sw += q * .5;
    const L = K.lock(); if (L && F.state === 'lock') { const w = (L.a === F ? 1 : -1) * L.p, j = Math.sin(K.tick() * 1.9 + (F.face > 0 ? 0 : 2)) * 1.6; p.lean += w * 13 + j; p.wf += w * 9 + j * 1.5; p.sw += j * 1.8 - w * 7; }
  }

  // engellenen vuruş: saldıranın silahı geri seker, savunanın kolu gövdeye gömülür; kimin silahı ağırsa o az oynar
  function clash(A, D, { heavy, parry }) {
    const a = S(A), d = S(D), r = Math.sqrt(mass(A) / mass(D)), p = heavy ? 1 : .62; hold(A, D, D.shieldType === 'none' || D.noShield ? 9 : 13, heavy ? 24 : 17, 4);
    a.swV = -a.dir * (parry ? 11 : 7) * p / r; a.armV -= a.dir * (parry ? 7 : 4) * p / r; a.leanV -= (parry ? 3.2 : 1.7) * p / r; a.headV -= 1.2 * p;
    if (parry) { d.offV += 3 * p; d.swV += 5 * p; d.leanV += 1.2; return; }                               // savan kol dışarı iter
    d.offV -= 7.5 * p * r; d.armV -= 3 * p * r; d.leanV -= 2.6 * p * r; d.headV -= 2.6 * p * r; d.swV -= 4 * p * r;
  }
  function bite(A, D, heavy) { const a = S(A), p = heavy ? 1 : .6; hold(A, D, heavy ? -5 : -2, heavy ? 8 : 5, heavy ? 2 : 1); a.swV *= .15; a.sw *= .4; a.swV -= a.dir * 2.4 * p; a.armV -= a.dir * 1.6 * p; a.leanV += 1.3 * p; }      // et silahı yavaşlatır
  function whiff(A) { const a = S(A), m = mass(A); a.swV += a.dir * 6.5 * m; a.armV += a.dir * 3 * m; a.leanV += 2.7 * m; a.headV += 1.6 * m; }                              // durduran olmayınca silah sahibini çeker
  function shove(a, b, v) { const p = clamp(v, 0, 3.5); if (p < .7) return; for (const F of [a, b]) { const s = S(F); if (s.sh > K.tick()) continue; s.sh = K.tick() + 16; s.leanV -= p * .9; s.headV += p * 1.1; s.offV -= p * 1.6; } }

  // ---------- pelerin: sırta asılı 6 noktalı kumaş; yürüyünce geride kalır, durunca öne savrulur, düşünce yere serilir ----------
  const N = 6, SEG = 5.3;
  function cape(F, s) {
    if (!F.cape) { s.cape = null; return; }
    const J = F.joints(), back = -F.face, at = (o, f, u) => ({ x: o.x + J.fw.x * f + J.u.x * u, y: o.y + J.fw.y * f + J.u.y * u }), top = at(J.neck, -3, -1);
    let c = s.cape; if (!c || Math.abs(c[0].x - top.x) > 26) c = s.cape = Array.from({ length: N }, (_, i) => ({ x: top.x + back * i * 1.8, y: top.y + i * SEG * .95, px: top.x + back * i * 1.8, py: top.y + i * SEG * .95 }));
    const w = K.wind(), t = K.tick(), lying = !!F.bd?.rag;
    c[0].x = c[0].px = top.x; c[0].y = c[0].py = top.y;
    for (let i = 1; i < N; i++) {
      const q = c[i], vx = clamp((q.x - q.px) * .93, -6, 6), vy = clamp((q.y - q.py) * .93, -6, 6), gust = (w + .035) * Math.sin(t * .07 + i * .8 + (F.face > 0 ? 0 : 2)) * (lying ? 0 : i / N);
      q.px = q.x; q.py = q.y; q.x += vx + gust + back * (lying ? 0 : .035); q.y += vy + .3;
    }
    for (let k = 0; k < 5; k++) for (let i = 1; i < N; i++) {
      const a = c[i - 1], b = c[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, e = (d - SEG) / d, h = i === 1 ? 0 : .5; a.x += dx * e * h; a.y += dy * e * h; b.x -= dx * e * (1 - h); b.y -= dy * e * (1 - h);
      // gövdenin ve arka bacağın önüne geçmez
      if (!lying) { const u = clamp((b.y - J.neck.y) / Math.max(1, J.hip.y - J.neck.y), 0, 1), bx = J.neck.x + (J.hip.x - J.neck.x) * u + back * (3 + u * 3), o = (b.x - bx) * back; if (o < 0) b.x -= o * back; }
      if (b.y > GROUND - 1) { b.y = GROUND - 1; b.px += (b.x - b.px) * .5; }
    }
  }
  const cloth = F => F.wt?.cape || null;

  // ---------- yerdeki eşya: silah, kalkan, uzuv iki ucu olan çubuk; kafa ve miğfer yuvarlanan top ----------
  const BAR = { sword: [-9, 13], shield: [-8, 8], arm: [-9, 9], leg: [-7, 7] }, FLESH = new Set(['arm', 'leg', 'head']);
  const ends = p => { if (p.L) return p.L; let e = BAR[p.kind]; if (p.kind === 'arm' && p.short) e = [-3, 5]; if (p.kind === 'sword') { const W = K.WEAPONS[p.w || p.owner.weapon]; if (W) { const n = W.curve ? W.mid + W.tip * .9 : W.tip; e = [W.shaft ? -n * .55 : -9, n - 6]; } } return p.L = e; };
  function noise(p, v) {
    if (v < .9 || (p.snd || 0) > K.tick()) return; p.snd = K.tick() + 5; const f = FLESH.has(p.kind); K.dust(p.x, v > 2 ? 4 : 2);
    const G = K.floor(), hard = f || p.kind === 'shield' ? 1 : G.drop[3]; K.play(G.drop[0], { vol: clamp(v * .3, .12, .9) * G.drop[1], rate: G.drop[2] * rnd(.92, 1.08) });      // zemin yumuşaksa metal boğuk kalır
    K.play(f ? 'fall' : p.kind === 'shield' ? 'axewood' : 'clash', { vol: clamp(v * .14, .06, .42) * hard, rate: (f ? 1.45 : p.kind === 'helmet' ? 1.25 : .85) + rnd(-.08, .12) });
    if (p.kind === 'head') K.splat(p.x, p.floor);
  }
  function settle(p, slow) { p.still = slow ? (p.still || 0) + 1 : 0; p.age = (p.age || 0) + 1; if (p.still < 6 && p.age < 170) return; p.rest = true; p.vx = p.vy = p.va = 0; p.age = p.still = 0; if (BAR[p.kind]) { p.a = Math.round(p.a / Math.PI) * Math.PI; p.y = p.floor; } }
  // kopan elin tuttuğu silah yere değince gevşeyip yatar, havada dik kalmaz
  function slack(p) { if (!p.weapon) return; const from = p.short ? 1.3 : 1.2; p.grip ??= from; if (p.rest || p.y > p.floor - 6) p.grip += ((p.short ? 0 : -p.bend) - p.grip) * .16; }
  function prop(p) {
    slack(p); if (p.rest) return kick(p);
    p.vy += .2; p.x += p.vx; p.y += p.vy; p.a += p.va;
    if (p.x < 6 || p.x > WW - 6) { p.x = clamp(p.x, 6, WW - 6); p.vx *= -.45; p.va *= .6; noise(p, Math.abs(p.vx) * 2); }
    if (!BAR[p.kind]) { // top: sürtünme kaymayı yuvarlanmaya çevirir
      if (p.y < p.floor) return; p.y = p.floor; noise(p, p.vy);
      p.vy = p.vy > 1 ? -p.vy * .36 : 0; const rot = p.vx / 5; p.va += (rot - p.va) * .45; p.vx += (p.va * 5 - p.vx) * .3; p.vx *= .965; if (!p.vy) p.vx -= Math.sin(p.a * 2 + .4) * .018;      // tam yuvarlak değil, sallanarak durur
      return settle(p, !p.vy && Math.abs(p.vx) < .12);
    }
    const [e0, e1] = ends(p), I = ((e1 - e0) ** 2) / 10, soft = FLESH.has(p.kind) ? .12 : p.kind === 'shield' ? .3 : .38; let touch = 0;
    for (let k = 0; k < 2; k++) for (const e of [e0, e1]) {
      const rx = Math.cos(p.a) * e, ry = Math.sin(p.a) * e, deep = p.y + ry - p.floor; if (deep < 0) continue; touch++; p.y -= deep * .8;
      const vn = p.vy + p.va * rx, vt = p.vx - p.va * ry; if (vn <= 0) continue; if (!k) noise(p, vn);
      const j = -(1 + (vn > .9 ? soft : 0)) * vn / (1 + rx * rx / I); p.vy += j; p.va += j * rx / I;
      const f = clamp(-vt / (1 + ry * ry / I), j * .5, -j * .5); p.vx += f; p.va -= f * ry / I;
    }
    if (touch) { p.va *= .93; p.vx *= .94; }
    settle(p, touch && Math.abs(p.vy) < .45 && Math.abs(p.va) < .035 && Math.abs(p.vx) < .2 && Math.abs(Math.sin(p.a)) < .12);
  }
  // ayağa takılan kafa, miğfer ve bacak yuvarlanır; yakına düşen gövde hepsini zıplatır. Geri alınacak silaha dokunulmaz.
  function kick(p) {
    if (p.kind !== 'head' && p.kind !== 'helmet' && p.kind !== 'leg' || (p.kicked || 0) > K.tick()) return;
    for (const F of K.fighters()) {
      if (F.dead || F.jy > 0 || Math.abs(F.vx) < .7) continue; const d = p.x - F.x; if (Math.abs(d) > 9 || d * F.vx < 0) continue;
      p.kicked = K.tick() + 26; p.rest = false; p.vx = F.vx * rnd(.9, 1.4); p.vy = -rnd(.5, 1.3); p.va = p.vx * .12; return;
    }
  }
  function thump(x, v) { for (const p of K.props()) if (p.rest && !p.fly && !p.weapon && p.kind !== 'stone' && Math.abs(p.x - x) < 34) { p.rest = false; p.vy = -v * rnd(.7, 1.3); p.vx = Math.sign(p.x - x || 1) * rnd(.1, .5) * v; p.va = rnd(-.09, .09) * v; } }

  const jolt = (F, n) => { const s = S(F); for (const k in SPR) s[k] = clamp(s[k] + s[k + 'V'] * n, -SPR[k][2], SPR[k][2]); };
  return { raw: () => raw > 0, jolt, step, pose, exact, clash, bite, whiff, shove, cloth, prop, thump, mass, ends };
}
