// Ses: earshot ile üretilip sfxwright ile kırpılıp seviyelenen dosyalar (sfx/), WebAudio ile çalınır.
// Dosya yüklenemezse küçük bir sentez yedeği devreye girer.
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];

const FILES = {
  swing: ['swing_1', 'swing_2', 'swing_3'], whoosh: ['whoosh_1', 'whoosh_2'], clash: ['clash_1', 'clash_2', 'clash_3'],
  block: ['block_1', 'block_2'], cut: ['cut_1', 'cut_2', 'cut_3'], crit: ['crit_1', 'crit_2'], fall: ['fall'], bodyfall: ['bodyfall'],
  cheer: ['cheer_1', 'cheer_2'], boo: ['boo'], applause: ['applause'], horn: ['horn'], timpani: ['timpani'], boom: ['boom'],
  roll: ['roll'], gong: ['gong'], step: ['step'], gate: ['gate'],
  crowdRoar: ['crowd_roar'], crowdCheer: ['crowd_cheer'], crowdBoo: ['crowd_boo']
};
const LOOPS = { crowd: 'amb_stadium', fire: 'amb_fire', wind: 'amb_wind' };

export const SFX = (() => {
  let ac = null, master, sfx, mus, verb, muted = false, buf = {}, loops = {}, loaded = false;
  let musicOn = false, nextBeat = 0, beat = 0, intensity = 0, lastPlay = {};
  async function load(name, ext) {
    try { const r = await fetch(`sfx/${name}.${ext}`); if (!r.ok) throw 0; buf[name] = await ac.decodeAudioData(await r.arrayBuffer()); } catch (e) { /* yedek sentez kullanılır */ }
  }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0.85; master.connect(comp);
    sfx = ac.createGain(); sfx.connect(master);
    mus = ac.createGain(); mus.gain.value = 0; mus.connect(master);
    // taş arena yankısı
    const conv = ac.createConvolver(), len = ac.sampleRate * 1.8, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    conv.buffer = ir; verb = ac.createGain(); verb.gain.value = 0.18; conv.connect(verb); verb.connect(master);
    sfx.connect(conv);
    const all = [...Object.values(FILES).flat().map(n => load(n, 'mp3')), ...Object.values(LOOPS).map(n => load(n, 'wav'))];
    Promise.all(all).then(() => { loaded = true; startLoops(); });
    setInterval(schedule, 50);
  }
  function startLoops() {
    for (const [k, n] of Object.entries(LOOPS)) {
      if (!buf[n]) continue;
      const s = ac.createBufferSource(); s.buffer = buf[n]; s.loop = true;
      const g = ac.createGain(); g.gain.value = 0; s.connect(g); g.connect(master); s.start();
      loops[k] = g;
    }
    setLoop('crowd', 0.5); setLoop('wind', 0.1); setLoop('fire', 0.08);
  }
  function setLoop(k, v, tc = 0.4) { if (loops[k] && ac) loops[k].gain.setTargetAtTime(muted ? 0 : v, ac.currentTime, tc); }
  // tek atım: varyantlardan rastgele, hafif pitch/ses farkı (tekrar hissini kırar)
  function play(key, { vol = 1, rate = 1, jitter = 0.06, delay = 0, out = sfx, verbOnly = false } = {}) {
    if (!ac || muted) return false;
    const now = ac.currentTime; if (lastPlay[key] && now - lastPlay[key] < 0.03) return true; lastPlay[key] = now;
    const name = pick(FILES[key] || [key]), b = buf[name]; if (!b) return false;
    const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * rnd(1 - jitter, 1 + jitter);
    const g = ac.createGain(); g.gain.value = vol * rnd(0.88, 1);
    s.connect(g); g.connect(out); s.start(now + delay);
    return true;
  }
  // yedek sentez (dosya yoksa)
  function nz(dur, type, f0, f1, q, vol, t0 = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime + t0, len = ac.sampleRate * dur, nb = ac.createBuffer(1, len, ac.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = nb; const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfx); s.start(t);
  }
  // savaş davulları: earshot timpani'si farklı hızlarda (kick, tom), yoğunlukla katman eklenir
  const KICK = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0], TOM = [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0], HEY = [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0];
  function schedule() {
    if (!ac || !musicOn || muted || !buf.timpani) return;
    const spb = 60 / 88 / 4;
    if (nextBeat < ac.currentTime) nextBeat = ac.currentTime + 0.05;
    while (nextBeat < ac.currentTime + 0.2) {
      const i = beat % 16, dt = nextBeat - ac.currentTime;
      if (KICK[i]) play1('timpani', 0.55, 0.62, dt);
      if (TOM[i] && intensity > 0.3) play1('timpani', 0.3, 1.25, dt);
      if (HEY[i] && intensity > 0.72) play1('step', 0.35, 0.5, dt);
      nextBeat += spb; beat++;
    }
  }
  function play1(name, vol, rate, dt) {
    const s = ac.createBufferSource(); s.buffer = buf[name]; s.playbackRate.value = rate;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime + dt); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dt + 0.6 / rate);
    s.connect(g); g.connect(mus); s.start(ac.currentTime + dt); s.stop(ac.currentTime + dt + 0.7 / rate);
  }
  return {
    init, play, setLoop,
    get ready() { return loaded; },
    toggle() { muted = !muted; if (ac) { master.gain.setTargetAtTime(muted ? 0 : 0.85, ac.currentTime, 0.05); } return muted; },
    music(on) { musicOn = on; if (ac) mus.gain.setTargetAtTime(on && !muted ? 0.9 : 0, ac.currentTime, 0.6); },
    setIntensity(v) { intensity = v; setLoop('crowd', 0.45 + v * 0.55, 0.8); },
    swish(h) { play(h ? 'whoosh' : 'swing', { vol: h ? 0.9 : 0.75, rate: h ? 0.9 : 1.05 }) || nz(h ? 0.28 : 0.16, 'bandpass', h ? 500 : 900, h ? 2600 : 4200, 1.4, 0.3); },
    clang(h) { play('clash', { vol: h ? 1 : 0.8, rate: h ? 0.85 : 1 }) || nz(0.3, 'highpass', 3000, 5000, 0.7, 0.4); if (h) play('block', { vol: 0.8, rate: 0.9 }); },
    flesh(h) { play('cut', { vol: h ? 0.9 : 0.8, rate: h ? 0.85 : 1.05 }) || nz(0.2, 'lowpass', 1800, 300, 0.8, 0.6); if (h) play('crit', { vol: 0.9 }); },
    crack() { play('crit', { vol: 1, rate: 1.25 }); play('clash', { vol: 0.7, rate: 0.7 }); },
    thud() { play('bodyfall', { vol: 0.9 }); play('fall', { vol: 1, rate: 0.85 }); play('boom', { vol: 0.7, delay: 0.05 }); },
    step() { play('step', { vol: 0.35, rate: 1.1, jitter: 0.15 }); },
    // stadyum kalabalığı: sfxwright scene ile 30 kaynaktan katmanlanmış earshot kayıtları
    crowd(i) { if (i > 0.6) { play('crowdRoar', { vol: 1 }); play('applause', { vol: 0.35, delay: 0.6 }); } else play('crowdCheer', { vol: 0.35 + i * 0.6, rate: 1 + rnd(-0.04, 0.04) }); },
    crowdBig() { play('crowdRoar', { vol: 1, jitter: 0.03 }); play('crowdCheer', { vol: 0.7, delay: 0.35 }); },
    boo() { play('crowdBoo', { vol: 0.9 }); },
    horn() { play('horn', { vol: 0.8, jitter: 0 }); play('roll', { vol: 0.6, delay: 0.3 }); },
    fight() { play('timpani', { vol: 1, rate: 0.8, jitter: 0 }); play('clash', { vol: 0.6, rate: 0.6 }); },
    gong() { play('gong', { vol: 0.9, jitter: 0 }); },
    gate() { play('gate', { vol: 0.7, rate: 0.8 }); },
    ko() { play('boom', { vol: 1, rate: 0.9 }); play('timpani', { vol: 0.8, rate: 0.7, delay: 0.1 }); }
  };
})();
