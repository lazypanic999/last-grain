// Beden fiziği: darbe alınca denge kaybı, yere düşünce eklemli bez bebek. Yalnız hit / stagger / down / wake / dying / dead
// durumlarında çalışır; diğer durumlarda pose() ve apply() hiçbir şey yapmaz. İskeletin kendisi main.js joints() içindedir.
//   blow(F, {d, h, p})  darbe: d dünya yönü (+1 sağa iter), h 0 kafa .. 1 ayak, p güç (hafif ~.6, ağır ~1.1)
//   step(F)             her oyun adımında bir kez
//   pose(F, p)          drawPose() sonunda açı ekler      apply(F, J)  joints() sonunda noktaları yerleştirir
const R2D = 180 / Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ez = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const FALL = new Set(['down', 'dying', 'dead']), REEL = new Set(['hit', 'stagger']);
const KEYS = ['hip', 'neck', 'head', 'se', 'sha', 'we', 'wh', 'bk', 'bf', 'fk', 'ff', 'tip'];
const MASS = { hip: 4, neck: 4, head: 1.4, se: .7, sha: .6, we: .7, wh: .7, bk: 1.3, bf: 1, fk: 1.3, ff: 1, tip: .35 };
const RAD = { hip: 5, neck: 5, head: 5, se: 2, sha: 2, we: 2, wh: 2, bk: 3, bf: 1, fk: 3, ff: 1, tip: 1 };   // yerden yükseklik: etin kalınlığı
const PRONE = { hip: [-10, 5], neck: [11, 5], head: [17, 5], bk: [-23, 3], bf: [-37, 2], fk: [-19, 4], ff: [-31, 2], we: [16, 3], wh: [25, 2], se: [2, 3], sha: [10, 2] };       // yüzüstü yatış, gövde ortasına göre
const SLIDE = { bf: .998, ff: .998, bk: .99, fk: .99, neck: .96, head: .96, hip: .95, sha: .99, wh: .99, se: .99, we: .99, tip: .99 };                                                  // yatarken bacaklar yerde kayar
// ağır ağır ölüm: gövde önce bu duruşa çöker, orada sallanır, sonra yere serilir. [ileri, yerden yükseklik]; boyun ve baş gövde boyuna göre eklenir
const SLOW = {
  kneel: { hip: [-6, 15.5], bk: [-4, 3], fk: [3, 3], bf: [-18, 1.5], ff: [-12, 1.5], se: [-2, 24], sha: [3, 19], we: [2, 21], wh: [8, 9] },       // dizlerinin üstünde, bir eli yarasında
  sit: { hip: [-9, 5], bk: [2, 13], fk: [6, 14.5], bf: [9, 1], ff: [15, 1], se: [-15, 11], sha: [-17, 2.5], we: [0, 14], wh: [7, 7] },            // kalçasının üstüne oturur, geriye eline yaslanır
};
const GRAV = .2, DAMP = .99, MTOT = KEYS.reduce((n, k) => n + MASS[k], 0);

export function makeBody(K) {
  const { GROUND, WW, rnd } = K, dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const S = F => F.bd ||= { lean: 0, leanV: 0, head: 0, headV: 0, arm: 0, armV: 0, sink: 0, sinkV: 0, push: 0, pushV: 0, feet: null, fw: 0, rag: null, wake: null, hit: null, a: 1 };

  function blow(F, b) {
    const s = S(F), back = b.d * F.face < 0 ? 1 : -1, p = b.p; s.hit = { ...b, at: K.tick() };          // back: önden gelen darbe geriye iter
    if (s.rag) { const r = s.rag; wakeUp(r); for (const k of ['hip', 'neck', 'bk', 'fk']) { r.p[k].px -= b.d * p * .8; r.p[k].py += p * .9; } return; }
    if (b.h < .3) { s.leanV -= back * 6.5 * p; s.headV -= back * 13 * p; s.armV += 9 * p; s.pushV += .3 * p; s.sinkV += .3 * p; }          // kafa: baş önden gider, gövde peşinden
    else if (b.h < .6) { s.leanV += back * 5.2 * p; s.headV += back * 8 * p; s.armV += 7 * p; s.pushV += .95 * p; s.sinkV += .7 * p; }     // karın: iki büklüm, kalça geri kaçar
    else { s.leanV += back * 3.4 * p; s.headV += back * 4 * p; s.armV += 5 * p; s.pushV += .5 * p; s.sinkV += 1.25 * p; }                  // bacak: diz çözülür
  }

  // ---------- ayakta: sönümlü yaylar (baş hızlı, gövde ağır, kollar geriden) ve dengeyi arayan adımlar ----------
  const spring = (s, k, w, z) => { s[k + 'V'] += -w * w * s[k] - 2 * z * w * s[k + 'V']; s[k] += s[k + 'V']; if (Math.abs(s[k]) < .02 && Math.abs(s[k + 'V']) < .02) s[k] = s[k + 'V'] = 0; };
  function step(F) {
    const s = S(F);
    // sersemlik durumla birlikte bıçak gibi kesilmez, birkaç adımda ayılır
    const dizzy = F.state === 'stagger' || (F.state === 'hit' && F.stun > 26) ? Math.min(1, F.t / 14) : 0;
    if (dizzy) { s.dz = Math.max(dizzy, (s.dz || 0) * .86); s.dt = F.t; s.dk = F.state === 'stagger' ? 1 : 0; } else if (s.dz) { s.dz = s.dz < .03 || FALL.has(F.state) ? 0 : s.dz * .86; s.dt++; }
    spring(s, 'lean', .2, .42); spring(s, 'head', .32, .3); spring(s, 'arm', .17, .36); spring(s, 'sink', .24, .5); spring(s, 'push', .2, .55);
    if (FALL.has(F.state) && !F.mountY) { if (!s.rag) s.rag = start(F, s); s.feet = null; s.fw = 0; sim(F, s.rag); return; }
    if (s.rag) { if (F.state === 'wake') s.wake = { from: copy(s.rag), t: 0 }; s.rag = null; F.rot = 0; }
    if (s.wake && (++s.wake.t > 26 || !['wake', 'idle', 'walk', 'block'].includes(F.state))) s.wake = null;
    const reel = REEL.has(F.state) && !(F.jy > 0) && !F.cut?.leg;
    const slide = Math.abs(F.vx), low = !(F.jy > 0) && !F.mountY;
    if (F.state === 'block' && low && slide > 1.2 && s.last && K.onSkid) { K.onSkid(F, s.last.b, F.vx, 2); K.onSkid(F, s.last.f, F.vx, 5); }
    if (!reel) { s.fw = Math.max(0, s.fw - .14); if (!s.fw) s.feet = null; if (!s.feet) return; }
    s.raw = true; const J = F.joints(); s.raw = false;
    if (F.state === 'stagger') { const o = Math.sin(F.t * .17 + .5) * 6 * F.face; J.bf.x += o; J.ff.x += o; }                                  // sendelerken ayaklar gövdenin altını arar
    if (!s.feet) { const O = s.last && Math.abs(s.last.x - F.x) < 14 ? s.last : { b: J.bf.x, f: J.ff.x }; s.feet = { b: { x: O.b, y: 0 }, f: { x: O.f, y: 0 } }; s.fw = 1; }
    if (reel) s.fw = 1;
    const want = { b: J.bf.x, f: J.ff.x }, A = s.feet, going = A.b.go || A.f.go;
    // sert darbede basan ayaklar hemen adım atamaz: topuk yeri kazıyarak sürüklenir
    if (low && slide > 1.2) for (const k of ['b', 'f']) if (!A[k].go) { const d = F.vx * .85; K.onSkid?.(F, A[k].x, d, k === 'b' ? 2 : 5); A[k].x += d; }
    if (!going && slide <= 1.2) { // en çok geride kalan ayak adım atar; savrulma hızlıysa adım da uzun olur
      const eb = Math.abs(want.b - A.b.x), ef = Math.abs(want.f - A.f.x), k = eb > ef ? 'b' : 'f', e = Math.max(eb, ef);
      if (e > (Math.abs(F.vx) > .6 ? 7 : 4)) A[k].go = { from: A[k].x, t: 0, n: clamp(Math.round(9 - Math.abs(F.vx)), 5, 9), lift: clamp(e * .3, 2, 6), lead: clamp(F.vx * 5, -10, 10) };
    }
    for (const k of ['b', 'f']) {
      const q = A[k], g = q.go; if (!g) continue; const u = ez(++g.t / g.n);
      q.x = g.from + (want[k] + g.lead - g.from) * u; q.y = Math.sin(Math.PI * g.t / g.n) * g.lift;
      if (g.t >= g.n) { q.go = null; q.y = 0; if (reel) K.onStep(F, q.x); }
    }
  }
  // durum değişmeden hemen önceki ayak yerleri: darbe anında ayaklar kaymasın, oldukları yerde kalsın
  function note(F, J) { const s = F.bd; if (s && !s.raw && !s.rag) s.last = { x: F.x, b: J.bf.x, f: J.ff.x }; }

  function pose(F, p) {
    const s = F.bd; if (!s || s.rag) return;
    const dz = s.dz || 0;       // sersem: ağırlık bir bacaktan öbürüne gezer, kollar sarkar
    if (dz) { const w = Math.sin(s.dt * .17), q = Math.sin(s.dt * .17 - .9); p.lean += dz * ((s.dk ? 17 : 5) + 13 * w); p.su += dz * q * 20; p.sf += dz * q * 30; p.wu -= dz * q * 14; p.wf -= dz * q * 22; p.sw -= dz * q * 14; }
    if (!(s.lean || s.arm || s.sink || s.push)) return;
    p.lean += clamp(s.lean, -34, 34);
    const a = clamp(s.arm, -30, 46); p.su += a * .8; p.sf += a * 1.1; p.wu += a * .7; p.wf += a; p.sw += a * 1.25;
  }

  // iki kemikli ters kinematik: diz hep öne, dirsek hep arkaya kırılır
  function bend(a, c, la, lb, side) {
    let dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || .01; const m = la + lb - .3;
    if (d > m) { c.x = a.x + dx / d * m; c.y = a.y + dy / d * m; dx = c.x - a.x; dy = c.y - a.y; d = m; }
    const u = clamp((la * la - lb * lb + d * d) / (2 * d), -la, la), h = Math.sqrt(Math.max(0, la * la - u * u));
    return { x: a.x + dx / d * u + dy / d * h * side, y: a.y + dy / d * u - dx / d * h * side };
  }
  const axes = (F, J) => { const x = J.neck.x - J.hip.x, y = J.neck.y - J.hip.y, l = Math.hypot(x, y) || 1; J.u = { x: x / l, y: y / l }; J.fw = { x: -J.u.y * F.face, y: J.u.x * F.face }; };

  function apply(F, J) {
    const s = F.bd; if (!s || s.raw) return;
    if (s.rag) return FALL.has(F.state) ? place(F, s.rag, J, s.a) : undefined;
    const loll = s.dk && s.dz ? Math.sin(s.dt * .17 - 1.3) * 18 * s.dz : 0;
    if (s.head || s.push || loll) {
      const c = clamp(s.push, -4, 9) * -F.face;                                        // kalça geri kaçar, gövde onunla gider, ayaklar kalır
      if (c) for (const k in J) if (!['u', 'fw', 'bf', 'ff', 'bfa', 'ffa', 'gy'].includes(k) && J[k].x != null) J[k].x += k === 'bk' || k === 'fk' ? c * .5 : c;
      const a = clamp(s.head + loll, -38, 38) / R2D * F.face, x = J.head.x - J.neck.x, y = J.head.y - J.neck.y; J.head = { x: J.neck.x + x * Math.cos(a) - y * Math.sin(a), y: J.neck.y + x * Math.sin(a) + y * Math.cos(a) };
    }
    if (s.wake) return rise(F, s.wake, J);
    const low = Math.max(0, clamp(s.sink, 0, 7) + (s.dk && s.dz ? (2.6 - 1.4 * Math.abs(Math.sin(s.dt * .17))) * s.dz : 0));    // dizler gövdenin ağırlığını yutar
    if (low) for (const k in J) if (!['u', 'fw', 'bf', 'ff', 'bk', 'fk'].includes(k) && J[k].y != null) J[k].y += low;
    if (!s.feet || !s.fw) { if (s.push || low) knees(F, J); return; }
    for (const [k, q] of [['bf', s.feet.b], ['ff', s.feet.f]]) J[k] = { x: J[k].x + (q.x - J[k].x) * s.fw, y: J[k].y + (GROUND - q.y - J[k].y) * s.fw };
    J.bfa = J.ffa = 0; if (s.feet.b.y) J.bfa = s.feet.b.y * 4; if (s.feet.f.y) J.ffa = s.feet.f.y * 4;
    knees(F, J);
  }
  function knees(F, J) {
    const th = K.L.thigh, sh = K.L.shin, m = th + sh - .5; let drop = 0;                // bacak yetişmiyorsa kalça alçalır
    for (const k of ['bf', 'ff']) { const dx = clamp(J[k].x - J.hip.x, -m * .9, m * .9), top = J[k].y - Math.sqrt(m * m - dx * dx); drop = Math.max(drop, top - J.hip.y); }
    if (drop > 0) for (const k in J) if (!['u', 'fw', 'bf', 'ff', 'bk', 'fk', 'bfa', 'ffa', 'gy'].includes(k) && J[k].y != null) J[k].y += drop;
    J.bk = bend(J.hip, J.bf, th, sh, F.face); J.fk = bend(J.hip, J.ff, th, sh, F.face);
  }

  // ---------- yerde: Verlet bez bebek ----------
  const wakeUp = r => { r.still = 0; r.sleep = false; };
  function start(F, s) {
    const J = F.joints(); if (F.shieldType === 'none' && F.weaponHand === 'w' && !F.noWeapon && !F.lost.s && !F.cut?.s) { const l = dist(J.wh, J.mid) || 1; J.sha = { x: J.wh.x + (J.mid.x - J.wh.x) / l * 7, y: J.wh.y + (J.mid.y - J.wh.y) / l * 7 }; J.se = bend(J.sh, J.sha, K.L.upper, K.L.fore, -F.face); }   // çift el tutuşu ölünce ışınlanmaz
    const p = {}, now = K.tick(), b = s.hit && now - s.hit.at < 140 && !K.finishing() ? s.hit : null, f = F.face;
    for (const k of KEYS) p[k] = { x: J[k].x, y: Math.min(J[k].y, GROUND - RAD[k] * (k === 'bf' || k === 'ff' ? 1 : .6)), im: 1 / MASS[k] };
    const len = (a, c) => dist(J[a], J[c]), sh = dist(J.hip, J.sh) / (len('hip', 'neck') || 1), W = J.tip, wl = len('wh', 'tip') || 1, wx = (W.x - J.wh.x) / wl, wy = (W.y - J.wh.y) / wl, mx = J.mid.x - J.wh.x, my = J.mid.y - J.wh.y;
    const r = { p, t: 0, sh, face: f, still: 0, sleep: false, landed: false, knee: false, bent: Math.random() < .5 ? 'b' : 'f', slack: Math.random() * 5,
      l: { torso: K.L.torso, head: len('neck', 'head'), su: dist(J.sh, J.se), sf: len('se', 'sha'), wu: dist(J.sh, J.we), wf: len('we', 'wh'), th: K.L.thigh, sn: K.L.shin, wl }, mid: [mx * wx + my * wy, my * wx - mx * wy],
      strut: { b: len('hip', 'bf'), f: len('hip', 'ff') } };
    const down = F.state === 'down', d = b ? b.d : (F.fallDir || -1) * f, pw = b ? clamp(b.p, .5, 1.5) : .7, vx = clamp(F.vx, -5, 5) * .55;
    // nasıl düşeceği vurulduğu yere bağlı: kafa/göğüs → topuk üstünde geriye devrilir, karın → dizler çözülüp öne kapanır, bacak → ayaklar yerden kesilir
    const heavy = b && pw > .75 && (b.h < .34 || Math.random() < .5);
    r.kind = down || heavy || (!b && F.fallDir < 0) ? (b && b.h > .6 ? 'sweep' : 'topple') : 'crumple'; r.hold = r.kind === 'topple' ? 24 : r.kind === 'sweep' ? 5 : 15;
    const v = {}; for (const k of KEYS) v[k] = [vx * (k === 'bf' || k === 'ff' ? .15 : 1), 0];
    const add = (o, x, y = 0) => { for (const k of o.split(' ')) { v[k][0] += x; v[k][1] += y; } };
    if (r.kind === 'topple') { add('neck head', d * 1.9 * pw, -.35 * pw); add('hip', d * .7 * pw, down ? -.5 : 0); add('se we', d * .7 * pw, -.8); add('sha wh tip', -d * .4 * pw, -1.5 * pw); if (down) add('ff fk', -d * .3, -.9); }
    else if (r.kind === 'sweep') { add('bf ff', d * 1.9 * pw, -.6 * pw); add('bk fk', d * 1.2 * pw, -.4 * pw); add('neck head', -d * .7 * pw, 0); add('hip', d * .4, -.3); add('sha wh', -d * .3, -1.3); }
    else { const to = b && b.h < .34 ? d : b ? (rnd(0, 1) < .75 ? f : -f) : (F.fallDir || 1) * f; r.to = to; add('neck head', to * .35, 0); add('hip', -to * .45, .2); add('sha wh', to * .3, -.4); }
    for (const k of KEYS) { p[k].px = p[k].x - v[k][0]; p[k].py = p[k].y - v[k][1]; p[k].ox = p[k].x; p[k].oy = p[k].y; }
    if (F.hp <= 0 && !down && !K.finishing() && !F.headless && !F.cut?.leg && !F.mountY && !(F.jy > 0) && rnd(0, 1) < (r.kind === 'crumple' ? .6 : .3)) {
      r.kind = rnd(0, 1) < .6 ? 'kneel' : 'sit'; r.hold = Math.round(rnd(46, 78)); r.at = p.hip.x + d * 5; r.to = 0;
      for (const k of KEYS) { p[k].px = p[k].x - vx * .4; p[k].py = p[k].y; }
    }
    r.go = 9; return r;
  }
  function stick(a, b, l, k = 1) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, q = (d - l) / d * k / (a.im + b.im); a.x += dx * q * a.im; a.y += dy * q * a.im; b.x -= dx * q * b.im; b.y -= dy * q * b.im; }
  const atLeast = (a, b, l, k = 1) => { if (dist(a, b) < l) stick(a, b, l, k); };
  // kol gövdedeki omuz noktasına bağlı: düzeltme kalça ile boyuna paylaştırılır
  function shoulder(p, e, l, s) {
    const x = p.hip.x + (p.neck.x - p.hip.x) * s, y = p.hip.y + (p.neck.y - p.hip.y) * s, dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy) || .001, a = (1 - s) * p.hip.im, b = s * p.neck.im, q = (d - l) / d / (e.im + a * (1 - s) + b * s);
    e.x -= dx * q * e.im; e.y -= dy * q * e.im; p.hip.x += dx * q * a; p.hip.y += dy * q * a; p.neck.x += dx * q * b; p.neck.y += dy * q * b;
  }
  // eklem yanlış yöne kırılamaz: a-c çizgisinin yasak tarafına geçen eklem çizgiye geri itilir
  function hinge(ax, ay, m, c, side) {
    const dx = c.x - ax, dy = c.y - ay, l = Math.hypot(dx, dy) || .001, off = (dx * (m.y - ay) - dy * (m.x - ax)) / l * side; if (off <= -.4) return;
    const q = off + .4, nx = -dy / l * side, ny = dx / l * side; m.x -= nx * q * .7; m.y -= ny * q * .7; c.x += nx * q * .15; c.y += ny * q * .15;
  }
  // can çekişme: ölen gövde bir süre seğirir; yüzüstü düşen bazen kollarıyla sürünüp yığılır. Bitirici vuruşta sürünmez.
  function agony(F, r) {
    const n = r.t - r.landed, p = r.p, f = r.face;
    if (!r.last) { const arms = !F.lost.w && !F.lost.s && !F.cut?.w && !F.cut?.s; r.last = r.lay && !F.headless && arms && !K.finishing() && Math.random() < .4 ? 'crawl' : Math.random() < .75 ? 'twitch' : 'none'; r.tw = 8; }
    if (r.last === 'none' || n > 170) return;
    r.still = 0;
    if (r.last === 'crawl') { // bir kol uzanır, tutunur, gövdeyi çeker; her seferinde daha zayıf
      if (r.lay < 1 || n < 24) return; r.cr = (r.cr || 0) + 1; const c = (r.cr - 1) / 38 | 0, u = (r.cr - 1) % 38, left = c % 2, e = left ? 'se' : 'we', h = left ? 'sha' : 'wh', wk = 1 - c * .28;
      if (c > 2) { r.last = 'twitch'; r.tw = 14; return; }
      if (u < 16) { const g = p.neck.x + f * 21, dx = (g - p[h].x) * .2, up = u < 8 ? 1.1 : .2; p[h].x += dx; p[h].px += dx * .8; p[h].py += up; p[e].py += up * .7; p.head.py += u < 10 ? .55 : .3; p.neck.py += u < 10 ? .5 : .2; }
      else if (u < 32) { const d = f * .42 * wk; for (const k of KEYS) if (k !== h) { p[k].x += d; p[k].px += d; } const b = left ? 'bk' : 'fk'; p[b].py += .5; p[b].px -= f * .12; if (u === 16) K.onDrag(F, p.hip.x, c); }
      return;
    }
    if (--r.tw <= 0) { const w = 1 - n / 190, k = ['wh', 'sha', 'bf', 'ff', 'fk', 'head'][Math.random() * 6 | 0]; p[k].py += rnd(.7, 1.7) * w; p[k].px += rnd(-.9, .9) * w; r.tw = rnd(5, 26) + n * .12; }
  }
  // ağır ölümün duruşu: kaslar son gücüyle tutar, tutuş giderek gevşer, baş düşer, gövde sallanır
  function sag(F, r) {
    const T = SLOW[r.kind], p = r.p, f = r.face, u = r.t / r.hold, w = Math.min(1, r.t / 16) * (.2 - .07 * u), sway = Math.sin(r.t * .13) * 2.2 * u, tilt = r.kind === 'kneel' ? -3 + u * u * 7 : -4 - u * u * 5;
    const go = (k, x, y, m = 1) => { const q = p[k], dx = (r.at + x * f - q.x) * w * m, dy = (GROUND - y - q.y) * w * m; q.x += dx; q.y += dy; q.px += dx * .85; q.py += dy * .85; };
    for (const k in T) go(k, T[k][0], T[k][1], k === 'wh' || k === 'we' ? .5 : 1);
    const hy = T.hip[1], nx = T.hip[0] + tilt + sway, ny = hy + r.l.torso * .97; go('neck', nx, ny); go('head', nx + 1 + u * 5, ny + r.l.head * (1 - .35 * u));
    if (r.kind === 'sit' && !r.bump && p.hip.y > GROUND - 8) { r.bump = true; K.onKnee(F, p.hip.x); }
    if (r.t >= r.hold) { const s = r.kind === 'kneel' ? 1 : -1; r.free = true; r.to = s * f; p.neck.px -= s * f * .7; p.head.px -= s * f * .9; }
  }
  function sim(F, r) {
    const p = r.p, l = r.l, f = r.face; r.t++;
    for (const k of KEYS) { p[k].ox = p[k].x; p[k].oy = p[k].y; }
    if (F.vx && r.t > 1) { for (const k of KEYS) p[k].px -= clamp(F.vx, -4, 4) * .25; r.go += Math.abs(F.vx) * .25; if (Math.abs(F.vx) > .8) wakeUp(r); }    // sonradan gelen itme (finisher, patlama)
    F.vx = 0; if (r.landed && r.t > r.landed + 14 && F.state === 'dead') agony(F, r); if (r.sleep) return;
    // gövdenin tamamı kendi kendine havalanamaz: eklemlerin kattığı yukarı hız kütle merkezinde kırpılır
    let cy = 0, cx = 0; for (const k of KEYS) { cy += (p[k].y - p[k].py) * MASS[k] / MTOT; cx += (p[k].x - p[k].px) * MASS[k] / MTOT; }
    r.go = Math.min(r.go, Math.abs(cx) + .4) * (r.landed ? .86 : .985); const ex = cx - clamp(cx, -r.go, r.go); if (ex) for (const k of KEYS) p[k].px += ex;   // yere sürtünen gövde kendi kendine yürüyemez
    const up = -(r.t < 12 ? .75 : .3); if (cy < up) for (const k of KEYS) p[k].py -= up - cy;
    const slow = SLOW[r.kind] && !r.free && !r.landed; if (slow) sag(F, r);
    const fast = {}, limpT = r.landed || (SLOW[r.kind] ? r.free : r.t > r.hold + 16); let mv = 0;                                 // kaslar bıraktı: kollar ve dizler gövdeyi taşımaz
    for (const k of KEYS) { const q = p[k], vx = (q.x - q.px) * DAMP, vy = (q.y - q.py) * DAMP; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + GRAV + (limpT && (k === 'hip' || k === 'neck' || k === 'bk' || k === 'fk') ? .3 : 0); fast[k] = q.y - q.py; }
    const hold = r.landed || SLOW[r.kind] ? 0 : clamp(1 - r.t / r.hold, 0, 1), fold = r.landed ? clamp((r.t - r.landed) / 26, 0, 1) : 0;
    if ((limpT || (r.knee && r.to === f)) && (p.neck.x - p.hip.x) * f > 0) { // yüzüstü: önce dizlerin üstüne gelir, sonra gövde dizlerin üstünden öne devrilip yere serilir
      r.lay = Math.min(1, (r.lay || 0) + .045); const m = (p.hip.x + p.neck.x) / 2, kn = Math.max((p.bk.x - p.hip.x) * f, (p.fk.x - p.hip.x) * f) > 0; let net = 0;
      const go = (k, x, y, w) => { const q = p[k], dx = (x - q.x) * w * r.lay, dy = (GROUND - y - q.y) * w * r.lay; q.x += dx; q.y += dy; q.px += dx * .9; q.py += dy * .9; net += dx * MASS[k] / MTOT; };
      if (kn) { go('hip', p.hip.x + f * 9, 15.5, .2); for (const s of ['b', 'f']) { const K1 = p[s + 'k'], back = (K1.x - p.hip.x) * f > -2; if (back) { go(s + 'k', p.hip.x - f * 4, 3, .2); go(s + 'f', K1.x - f * 14, 1.5, .3); } } }
      else { for (const k in PRONE) go(k, m + PRONE[k][0] * f, PRONE[k][1], k === 'hip' || k === 'neck' ? .07 : .1); }
      for (const k of KEYS) { p[k].x -= net; p[k].px -= net * .9; }
    }
    for (let i = 0; i < 9; i++) {
      stick(p.hip, p.neck, l.torso); stick(p.neck, p.head, l.head); atLeast(p.hip, p.head, (l.torso + l.head) * .88);
      stick(p.hip, p.bk, l.th); stick(p.bk, p.bf, l.sn); stick(p.hip, p.fk, l.th); stick(p.fk, p.ff, l.sn);
      shoulder(p, p.se, l.su, r.sh); stick(p.se, p.sha, l.sf); shoulder(p, p.we, l.wu, r.sh); stick(p.we, p.wh, l.wf); stick(p.wh, p.tip, l.wl); atLeast(p.we, p.tip, (l.wf + l.wl) * .62, .5);
      if (!r.lay) { hinge(p.hip.x, p.hip.y, p.bk, p.bf, f); hinge(p.hip.x, p.hip.y, p.fk, p.ff, f); }
      const sx = p.hip.x + (p.neck.x - p.hip.x) * r.sh, sy = p.hip.y + (p.neck.y - p.hip.y) * r.sh; if (!limpT) { hinge(sx, sy, p.se, p.sha, -f); hinge(sx, sy, p.we, p.wh, -f); }
      const gap = 13 - 11 * (r.lay || 0); atLeast(p.neck, p.bk, gap); atLeast(p.neck, p.fk, gap); atLeast(p.hip, p.bf, gap * .7); atLeast(p.hip, p.ff, gap * .7);
      const dip = p.neck.y - p.hip.y - 5; if (dip > 0) { p.neck.y -= dip * .25; p.hip.y += dip * .25; }                 // baş aşağı dikilmez: gövde yatayı geçince kalça da iner
      if (hold) for (const k of ['b', 'f']) atLeast(p.hip, p[k + 'f'], r.strut[k] * (r.kind === 'crumple' ? hold : .55 + .45 * hold), .8);        // bacaklar yavaş yavaş çözülür
      if (fold && p.neck.y > GROUND - 14 && (p.neck.x - p.hip.x) * f < 0) { const q = p[r.bent + 'f']; if (dist(p.hip, q) > 21 + r.slack) stick(p.hip, q, 21 + r.slack, fold * .06); } // sırtüstü yatarken bir diz havada kalır
      for (const k of KEYS) {
        const q = p[k], g = GROUND - RAD[k]; if (q.y > g) { q.y = g; const pin = (k === 'bf' || k === 'ff') && hold && r.kind !== 'sweep'; q.x = q.px + (q.x - q.px) * (pin ? .05 : limpT && SLIDE[k] ? SLIDE[k] : i ? .86 : .6); }
        if (q.x < 8) q.x = 8; else if (q.x > WW - 8) q.x = WW - 8;
      }
    }
    for (const k of KEYS) { // çarpma enerjisi: yer hızı yutar, ağır kısımlar bir kez hafifçe seker
      const q = p[k], v = fast[k]; if (q.y >= GROUND - RAD[k] - .01 && v > 0) q.py = q.y + (v > 1.6 && (k === 'hip' || k === 'neck' || k === 'head') ? v * .24 : 0);
      if (r.landed && r.t > r.landed + 14) q.px += (q.x - q.px) * .15;                                            // yatan gövde durulur
      const s = Math.hypot(q.x - q.px, q.y - q.py), lim = 9; if (s > lim) { q.px = q.x - (q.x - q.px) / s * lim; q.py = q.y - (q.y - q.py) / s * lim; } mv = Math.max(mv, s);
    }
    if (!r.knee && (p.bk.y >= GROUND - RAD.bk - .5 || p.fk.y >= GROUND - RAD.fk - .5) && !r.landed) { r.knee = true; K.onKnee(F, p.fk.y > p.bk.y ? p.fk.x : p.bk.x); }
    if (!r.landed && !slow && p.neck.y >= GROUND - RAD.neck - 1.5) { r.landed = r.t; K.onLand(F, (p.hip.x + p.neck.x) / 2, clamp(fast.neck / 4, .4, 1.2)); }
    if (mv < .12) { if (++r.still > 24) r.sleep = true; } else r.still = 0;
    F.x = clamp(p.hip.x, 16, WW - 16); F.rot = 0; F.jy = F.vy = 0;
  }
  function place(F, r, J, a) {
    const p = r.p; for (const k of KEYS) J[k] = { x: p[k].ox + (p[k].x - p[k].ox) * a, y: p[k].oy + (p[k].y - p[k].oy) * a };
    J.sh = { x: J.hip.x + (J.neck.x - J.hip.x) * r.sh, y: J.hip.y + (J.neck.y - J.hip.y) * r.sh };
    const wx = J.tip.x - J.wh.x, wy = J.tip.y - J.wh.y, l = Math.hypot(wx, wy) || 1; J.mid = { x: J.wh.x + (wx * r.mid[0] - wy * r.mid[1]) / l, y: J.wh.y + (wy * r.mid[0] + wx * r.mid[1]) / l };
    limp(F, J); axes(F, J);
  }
  function limp(F, J) { for (const [k, a, b] of [['bfa', 'bk', 'bf'], ['ffa', 'fk', 'ff']]) J[k] = clamp(Math.atan2((J[b].x - J[a].x) * F.face, J[b].y - J[a].y) * R2D, -110, 110) * (J[b].y > GROUND - 2.5 && Math.abs(J[b].x - J[a].x) < 6 ? .2 : .9); }
  const copy = r => { const o = {}; for (const k of KEYS) o[k] = { x: r.p[k].x, y: r.p[k].y }; o.sh = r.sh; return o; };
  // kalkış: eller yeri iter, önce kalça toplanır, gövde sonra doğrulur, baş en son kalkar
  function rise(F, w, J) {
    const o = w.from; if (w.cane == null) w.cane = F.weaponHand === 'w' && !F.noWeapon && !F.lost.w && !F.cut?.w && !F.cut?.leg && K.cane(F.weapon) && Math.random() < (F.hp < 45 ? .75 : .4);
    const u = (a, b) => ez((w.t - a) / (b - a)), cane = w.cane, mixp = (k, q) => ({ x: o[k].x + (J[k].x - o[k].x) * q, y: o[k].y + (J[k].y - o[k].y) * q });
    const feet = u(0, 14), hip = cane ? .52 * u(2, 9) + .48 * u(13, 24) : u(3, 20), top = u(7, 25), arm = u(12, 26), th = K.L.thigh, sn = K.L.shin, T = { hip: mixp('hip', hip), bf: mixp('bf', cane ? u(12, 23) : feet), ff: mixp('ff', cane ? u(0, 8) : feet) };
    const chain = (a, k, b, q) => { const l = dist(J[b], J[k]) || 1, a0 = Math.atan2(o[k].y - o[b].y, o[k].x - o[b].x), a1 = Math.atan2(J[k].y - J[b].y, J[k].x - J[b].x); let d = a1 - a0; d -= Math.round(d / Math.PI / 2) * Math.PI * 2; if (a1 < 0 && Math.sin(a0 + d / 2) > .2) d -= Math.sign(d) * Math.PI * 2; const g = a0 + d * q; return { x: a.x + Math.cos(g) * l, y: Math.min(GROUND - 1, a.y + Math.sin(g) * l) }; };      // açıyla döner: baş ve gövde kemik boyunu korur, yön atlamaz
    T.neck = chain(T.hip, 'neck', 'hip', top); T.head = chain(T.neck, 'head', 'neck', top); T.sh = { x: T.hip.x + (T.neck.x - T.hip.x) * o.sh, y: T.hip.y + (T.neck.y - T.hip.y) * o.sh };
    const hand = (k, e) => { const m = mixp(k, arm); const pr = Math.min(u(0, 6), 1 - u(10, 19)); if (pr) { m.y += (GROUND - 2 - m.y) * .8 * pr; m.x += (T.neck.x - F.face * 2 - m.x) * .5 * pr; } const lu = dist(J.sh, J[e]) || 1, lf = dist(J[e], J[k]) || 1; T[e] = bend(T.sh, m, lu, lf, -F.face); T[k] = m; };
    hand('sha', 'se'); hand('wh', 'we'); const lean = cane ? Math.min(u(0, 7), 1 - u(16, 25)) : 0;
    if (lean) { const wl0 = dist(J.wh, J.tip) || 1, m = { x: T.wh.x + (T.neck.x + F.face * 11 - T.wh.x) * lean, y: T.wh.y + (Math.max(T.neck.y + 3, GROUND - wl0 * .96) - T.wh.y) * lean }; T.we = bend(T.sh, m, dist(J.sh, J.we) || 1, dist(J.we, J.wh) || 1, -F.face); T.wh = m; }      // silahına yaslanıp tek dizden kalkar
    const q = arm, wl = dist(J.wh, J.tip) || 1, a0 = Math.atan2(o.tip.y - o.wh.y, o.tip.x - o.wh.x), a1 = Math.atan2(J.tip.y - J.wh.y, J.tip.x - J.wh.x); let da = a1 - a0; da -= Math.round(da / Math.PI / 2) * Math.PI * 2;
    let a = a0 + da * q; if (lean) { const h = Math.min(wl * .97, Math.max(2, GROUND - 1 - T.wh.y)); let dd = Math.atan2(h, F.face * Math.sqrt(wl * wl - h * h)) - a; dd -= Math.round(dd / Math.PI / 2) * Math.PI * 2; a += dd * lean; } const ml = dist(J.wh, J.mid), ma = a + Math.atan2(J.mid.y - J.wh.y, J.mid.x - J.wh.x) - a1; T.tip = { x: T.wh.x + Math.cos(a) * wl, y: T.wh.y + Math.sin(a) * wl }; T.mid = { x: T.wh.x + Math.cos(ma) * ml, y: T.wh.y + Math.sin(ma) * ml };
    T.bk = bend(T.hip, T.bf, th, sn, F.face); T.fk = bend(T.hip, T.ff, th, sn, F.face); Object.assign(J, T); if (w.t < 14) limp(F, J); axes(F, J);
  }
  return {
    blow, step, pose, apply, note, knees,
    jolt: (F, n) => { const s = F.bd; if (s && !s.rag) for (const k of ['lean', 'head', 'arm', 'sink', 'push']) s[k] += s[k + 'V'] * n; },      // donmadan önce darbenin ilk karesi
    live: F => !!F.bd && (F.bd.rag ? !F.bd.rag.sleep : !!F.bd.wake || REEL.has(F.state)),
    lying: F => !!F.bd?.rag, tween: (F, a) => { if (F.bd) F.bd.a = a; },
    span: F => { const r = F.bd?.rag; if (!r) return null; let a = 1e9, b = -1e9; for (const k of ['hip', 'neck', 'head', 'bk', 'fk', 'bf', 'ff']) { a = Math.min(a, r.p[k].x); b = Math.max(b, r.p[k].x); } return [(a + b) / 2, b - a + 8]; },
  };
}
