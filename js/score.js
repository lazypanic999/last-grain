// Diyarın canlı müziği: üç katman (sakin, sert, öfkeli) aynı anda döner, dövüş kızıştıkça katmanlar açılır.
// Dosyalar sfx/score/<diyar>_<katman>.mp3, notalar ve üreteç vendor/score/. Süre ve vuruş üreteçten gelir, elle değiştirme.
export const TRACKS = { alley: [110, 34.90909], hellas: [66, 29.09091], egypt: [78, 30.76923], steppe: [116, 33.10345], ottoman: [100, 28.8], tilt: [118, 32.54238], boxing: [104, 27.69231], olympus: [84, 34.28571], pirate: [104, 36.92308], ninja: [84, 34.28571], cyber: [128, 30.0], plasma: [118, 32.54238], rome: [88, 32.72728], north: [70, 27.42857], japan: [76, 31.57896], teuton: [96, 30.0] };
const PAD = .12, GAIN = .7, LAYERS = ['calm', 'drive', 'fury'], KEEP = 3, KEY = 'lastgrain.music';
const clamp = v => Math.max(0, Math.min(1, v)), ramp = (v, a, b) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
let saved = .75; try { const v = parseFloat(localStorage.getItem(KEY)); if (v >= 0 && v <= 1) saved = v; } catch {}

// dövüşün harareti 0..1: 0.3 dövüş ritmi, 0.6 üstü öfke. Can 50'nin altına inince yükselir, 15'te doruk
export function heatOf(g, a, b) {
  if (g.state === 'tilt') return .55;
  if (g.state !== 'fight') return g.state === 'killcam' || g.state === 'finish' ? 1 : .08;
  const base = .36 + .14 * clamp(g.excite) + (g.mode !== 'practice' && (g.wins[0] || g.wins[1]) ? .06 : 0), low = clamp((50 - Math.min(a.hp, b.hp)) / 35);
  return base + (.95 - base) * low;
}
export const mixOf = h => [1 - .5 * ramp(h, .62, .9), ramp(h, .12, .42), ramp(h, .56, .86)];

export function makeScore(ac, dest) {
  const G = (v, to) => { const n = ac.createGain(); n.gain.value = v; n.connect(to); return n; };
  const mute = G(1, dest), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 20000; lp.connect(mute);
  const dip = G(1, lp), bus = G(saved * GAIN, dip), stabs = G(saved * GAIN, dip);
  const cache = new Map(), bad = new Set(); let id = null, on = false, cur = null, stab = null, timer = 0, level = 1, dimK = 0, dazeT = 0;
  const go = (p, v, tc) => p.setTargetAtTime(v, ac.currentTime, tc);
  function load(k) {
    if (cache.has(k)) { const p = cache.get(k); cache.delete(k); cache.set(k, p); return p; }
    const p = Promise.all([...LAYERS, 'last'].map(async l => { const r = await fetch(`sfx/score/${k}_${l}.mp3`); if (!r.ok) throw new Error(r.status); return ac.decodeAudioData(await r.arrayBuffer()); }))
      .catch(() => { bad.add(k); cache.delete(k); return null; });
    cache.set(k, p); for (const o of cache.keys()) { if (cache.size <= KEEP) break; if (o !== k && o !== cur?.id) cache.delete(o); }
    return p;
  }
  function drop(c, tc) { go(c.out.gain, 0, tc); for (const s of c.src) s.stop(ac.currentTime + tc * 7); }
  function begin(k, B) {
    if (cur) drop(cur, .3);
    const t0 = ac.currentTime + .06, out = G(0, bus), gains = LAYERS.map((_, i) => G(i ? 0 : 1, out)), len = TRACKS[k][1];
    const src = LAYERS.map((_, i) => { const s = ac.createBufferSource(); s.buffer = B[i]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + len; s.connect(gains[i]); s.start(t0, PAD); return s; });
    go(out.gain, 1, .4); cur = { id: k, src, out, gains, t0, mix: [1, 0, 0], last: B[3] };
  }
  function want() { const k = id; if (!on || !k || bad.has(k) || cur?.id === k) return; load(k).then(B => { if (B && on && id === k && cur?.id !== k) begin(k, B); }); }
  return {
    has: k => k in TRACKS && !bad.has(k), get playing() { return cur?.id; }, get mix() { return cur?.mix; }, get volume() { return saved; },
    // diyar listesinde hızla gezerken her adımda dosya inmesin
    tune(k) { if (!(k in TRACKS)) k = null; id = k; clearTimeout(timer); timer = setTimeout(() => { if (id !== k || !k) return; if (on) want(); else load(k); }, 220); },
    run(v) { if (on === v) return; on = v; if (v) { if (stab) { const s = stab; stab = null; go(s.g.gain, 0, .25); s.s.stop(ac.currentTime + 2); } want(); } else if (cur) { drop(cur, .35); cur = null; } },
    mood(h, v) {
      if (v !== level) { level = v; go(bus.gain, saved * GAIN * v, .5); }
      if (!cur) return; const m = mixOf(h);
      m.forEach((x, i) => { if (Math.abs(x - cur.mix[i]) > .04 || (x === 0 || x === 1) && x !== cur.mix[i]) { go(cur.gains[i].gain, x, x > cur.mix[i] ? .35 : 1.3); cur.mix[i] = x; } });
    },
    // maçı bitiren darbe: katmanlar bir anda kesilir, diyarın kapanış ezgisi tek başına yükselir
    finale() {
      if (!cur || stab) return; const g = G(1, stabs), s = ac.createBufferSource(); s.buffer = cur.last; s.connect(g); s.start(ac.currentTime + .12);
      s.onended = () => { if (stab?.s === s) stab = null; }; stab = { s, g }; on = false; drop(cur, .07); cur = null;
    },
    phase(q) { if (!cur) return null; const t = ac.currentTime - cur.t0; return Math.abs(t - Math.round(t / q) * q); },
    duck(v, t) { const n = ac.currentTime, p = dip.gain; p.cancelScheduledValues(n); p.setTargetAtTime(Math.max(.4, v), n, .012); p.setTargetAtTime(1, n + t, .22); },
    daze(t) { const n = ac.currentTime, p = lp.frequency; dazeT = n + t; p.cancelScheduledValues(n); p.setTargetAtTime(900, n, .015); p.setTargetAtTime(20000 * .5 ** dimK, n + t, .28); },
    dim(k) { dimK = k; if (ac.currentTime > dazeT) go(lp.frequency, 20000 * .5 ** k, .5); },   // can azalınca yalnız biraz boğulur, öfke duyulmalı
    mute(m) { go(mute.gain, m ? 0 : 1, .05); },
    setVolume(v) { saved = v; go(bus.gain, v * GAIN * level, .08); go(stabs.gain, v * GAIN, .08); },
  };
}
export const musicVolume = () => saved;
export function saveVolume(v) { saved = v; try { localStorage.setItem(KEY, v); } catch {} return v; }
