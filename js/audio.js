// Ses: earshot ile üretilip sfxwright ile kırpılıp seviyelenen dosyalar (sfx/), WebAudio ile çalınır.
// Dosya yüklenemezse küçük bir sentez yedeği devreye girer.
import { TRACKS, makeScore, heatOf, musicVolume, saveVolume } from './score.js';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];

const FILES = {
  bugle: ['bugle'],
  e_swing: ['e_swing_1', 'e_swing_2', 'e_swing_3'], e_heavy: ['e_heavy_1', 'e_heavy_2'], e_clash: ['e_clash_1', 'e_clash_2', 'e_clash_3'], e_burn: ['e_burn_1', 'e_burn_2'], e_on: ['e_on'],
  ui_move: ['ui_move_1', 'ui_move_2', 'ui_move_3'], ui_ok: ['ui_ok'], ui_draw: ['ui_draw'], ui_back: ['ui_back'], ui_start: ['ui_start'],
  thump: ['thump_1', 'thump_2', 'thump_3'], ring: ['ring_1', 'ring_2', 'ring_3'], sswing: ['sswing_1', 'sswing_2', 'sswing_3'], hswing: ['hswing_1', 'hswing_2', 'hswing_3'], slice: ['slice_1', 'slice_2', 'slice_3'],
  ringbell: ['ringbell'], flashbulb: ['flashbulb'], ringwhistle: ['ringwhistle'], heaven: ['heaven'], olympus: ['olympus'],
  hooves: ['hooves'], plasmaswing: ['plasmaswing'], plasmaclash: ['plasmaclash'], plasmaburn: ['plasmaburn'], plasmahum: ['plasmahum'], plasmaon: ['plasmaon'],
  x_creak: ['x_creak'], x_splash: ['x_splash'], x_gun: ['x_gun'], x_rope: ['x_rope'], x_moto: ['x_moto'], x_siren: ['x_siren'], x_owl: ['x_owl'], x_stick: ['x_stick'], x_tick: ['x_tick'], lionroar: ['lionroar'], wolfhowl: ['wolfhowl'], dogbark: ['dogbark'],
  zil: ['zil'],
  davul: ['davul'],
  steppe: ['steppe'],
  herd: ['herd'],
  bow: ['bow'],
  temple: ['temple'],
  dune: ['dune'],
  lyre: ['lyre'],
  shore: ['shore'],
  goblet: ['goblet'],
  tavern: ['tavern'],
  fist: ['fist'],
  v_hurt: ['v_hurt_1', 'v_hurt_2', 'v_hurt_3'], v_heavy: ['v_heavy_1', 'v_heavy_2', 'v_heavy_3'], v_effort: ['v_effort_1', 'v_effort_2', 'v_effort_3'], v_gasp: ['v_gasp_1', 'v_gasp_2', 'v_gasp_3'], v_die: ['v_die_1', 'v_die_2'],
  cloth: ['cloth_1', 'cloth_2', 'cloth_3'], mail: ['mail_1', 'mail_2'], tear: ['tear_1', 'tear_2'], kick: ['kick_1', 'kick_2', 'kick_3'], sandthrow: ['sandthrow_1', 'sandthrow_2'], heart: ['heart'],
  jeer: ['jeer'],
  acclaim: ['acclaim'],
  exhale: ['exhale'],
  foot: ['foot'],
  dropcombo: ['dropcombo'],
  perfect: ['perfect'],
  swing: ['swing_1', 'swing_2', 'swing_3'], whoosh: ['whoosh_1', 'whoosh_2'], clash: ['clash_1', 'clash_2', 'clash_3'],
  block: ['block_1', 'block_2'], cut: ['cut_1', 'cut_2', 'cut_3'], crit: ['crit_1', 'crit_2'], fall: ['fall'], bodyfall: ['bodyfall'],
  cheer: ['cheer_1', 'cheer_2'], boo: ['boo'], applause: ['applause'], horn: ['horn'], timpani: ['timpani'], boom: ['boom'],
  roll: ['roll'], gong: ['gong'], step: ['step'], gate: ['gate'],
  crowdRoar: ['crowd_roar'], crowdCheer: ['crowd_cheer'], crowdBoo: ['crowd_boo'],
  snowstep: ['snowstep_1', 'snowstep_2', 'snowstep_3'], gravel: ['gravel_1', 'gravel_2'], puddle: ['puddle_1', 'puddle_2'], axewood: ['axewood_1', 'axewood_2', 'axewood_3'],
  blade: ['blade_1', 'blade_2', 'blade_3'], draw: ['draw_1', 'draw_2'], metalhit: ['metalhit_1', 'metalhit_2', 'metalhit_3'], wolf: ['wolf'], icecrack: ['icecrack'], gongswell: ['gongswell'],
  chain: ['chain'], neigh: ['neigh'], g_dismember: ['g_dismember'], g_stab: ['g_stab'], g_skull: ['g_skull'], g_burn: ['g_burn'], g_stone: ['g_stone'], g_dent: ['g_dent'], g_axespin: ['g_axespin'], g_throw: ['g_throw'], g_slam: ['g_slam'], g_wings: ['g_wings'], g_splash: ['g_splash'], g_crack: ['g_crack'], crow: ['crow_1', 'crow_2'], thunder: ['thunder'], thunderroll: ['thunderroll'], owl: ['owl']
};
const LOOPS = { crowd: 'amb_stadium', fire: 'amb_fire', wind: 'amb_wind', mountain: 'amb_mountain', bigfire: 'amb_bigfire', trees: 'amb_trees', crickets: 'amb_crickets', rain: 'amb_rain', burn: 'amb_burn' };

export const SFX = (() => {
  let ac = null, master, amb, tone, side = 0, dimK = 0, dazeT = 0, sfx, mus, verb, muted = false, buf = {}, loops = {}, loaded = false;
  let score = null, musicOn = false, nextBeat = 0, beat = 0, intensity = 0, lastPlay = {}, cfg = { loops: { crowd: 0.5, wind: 0.1, fire: 0.08 }, step: 'step', swing: 'swing', clash: 'clash', crowdRate: 1, music: 'rome' }, loopSrc = {}, loopMute = false, burnL = [0, 0];
  async function load(name, ext) {
    try { const r = await fetch(`sfx/${name}.${ext}`); if (!r.ok) throw 0; buf[name] = await ac.decodeAudioData(await r.arrayBuffer()); } catch (e) { /* yedek sentez kullanılır */ }
  }
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0.85; tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 20000; master.connect(tone); tone.connect(comp);
    amb = ac.createGain(); amb.connect(master);                                    // müzik ve ortam: ağır darbede kısılır (duck)
    sfx = ac.createGain(); sfx.connect(master);
    mus = ac.createGain(); mus.gain.value = 0; mus.connect(amb);
    score = makeScore(ac, comp); score.mute(muted); score.tune(cfg.music); score.run(musicOn);      // diyarın canlı müziği: js/score.js. Alttaki davul deseni yalnız dosyalar yüklenemezse çalar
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
      const g = ac.createGain(); g.gain.value = 0; s.connect(g); g.connect(amb); s.start();
      loops[k] = g; loopSrc[k] = s;
    }
    applyLoops();
  }
  let wx = {};
  function applyLoops() { for (const k in loops) if (k !== 'burn') setLoop(k, loopMute ? 0 : Math.max(cfg.loops[k] || 0, wx[k] || 0), 0.8); if (loopSrc.crowd) loopSrc.crowd.playbackRate.value = cfg.crowdRate; }
  function setLoop(k, v, tc = 0.4) { if (loops[k] && ac) loops[k].gain.setTargetAtTime(muted ? 0 : v, ac.currentTime, tc); }
  // Işın kılıcı diyarında hiçbir çelik sesi çıkmaz: oyunun her yerinden gelen metal/kesik istekleri burada karşılığına çevrilir
  // (null = hiç çalma). Tahta, taş, düşme ve seyirci sesleri aynen kalır.
  const ENERGY = { swing: 'e_swing', blade: 'e_swing', sswing: 'e_swing', whoosh: 'e_heavy', hswing: 'e_heavy', plasmaswing: 'e_swing', clash: 'e_clash', plasmaclash: 'e_clash', metalhit: 'e_clash', block: 'e_clash', g_dent: 'e_clash', chain: null, ring: null, mail: null, tear: null,
    slice: 'e_burn', cut: 'e_burn', plasmaburn: 'e_burn', g_stab: 'e_burn', crit: 'e_burn', draw: 'e_on', ui_draw: 'ui_draw' };
  // tek atım: varyantlardan rastgele, hafif pitch/ses farkı (tekrar hissini kırar)
  function play(key, { vol = 1, rate = 1, jitter = 0.06, delay = 0, out = sfx, verbOnly = false } = {}) {
    if (!ac || muted) return false;
    if (/plasma/.test(cfg.clash) && key in ENERGY) { key = ENERGY[key]; if (!key) return true; if (cfg.music === 'cyber') rate *= 1.22; }
    const now = ac.currentTime; if (lastPlay[key] && now - lastPlay[key] < 0.03) return true; lastPlay[key] = now;
    const name = pick(FILES[key] || [key]), b = buf[name]; if (!b) return false;
    const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * rnd(1 - jitter, 1 + jitter);
    const g = ac.createGain(); g.gain.value = vol * rnd(0.88, 1);
    s.connect(g); if (side && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = side; g.connect(p); p.connect(out); } else g.connect(out);
    s.start(now + delay);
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
  // bölüme göre davul desenleri: [hız (bpm), kick, tom, vurgu, kick perdesi, tom perdesi, vurgu sesi]
  const STYLES = {
    rome:   [88, KICK, TOM, HEY, 0.62, 1.25, 'step'],
    north:  [70, [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], 0.45, 0.8, 'axewood'],   // kalkan duvarı: gümm .. ŞAK
    japan:  [76, [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], 0.9, 1.5, 'gravel'],          // taiko
    teuton: [96, [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1], [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], 0.7, 1.6, 'chain'],          // yürüyüş marşı
  };
  function schedule() {
    if (!ac || !musicOn || muted || !buf.timpani || score.has(cfg.music)) return;
    const [bpm, K, T, A, kr, tr, acc] = STYLES[cfg.music] || STYLES.rome, spb = 60 / bpm / 4;
    if (nextBeat < ac.currentTime) nextBeat = ac.currentTime + 0.05;
    while (nextBeat < ac.currentTime + 0.2) {
      const i = beat % 16, dt = nextBeat - ac.currentTime;
      if (K[i]) play1(cfg.music === 'ottoman' && buf.davul ? 'davul' : 'timpani', 0.55, kr, dt);
      if (T[i] && intensity > 0.3) play1('timpani', 0.3, tr, dt);
      if (A[i] && intensity > (cfg.music === 'north' || !['rome','japan','teuton'].includes(cfg.music) ? 0.2 : 0.72) && buf[FILES[acc][0]]) play1(FILES[acc][0], cfg.music === 'north' ? 0.5 : 0.35, cfg.music === 'north' ? 0.9 : 0.5, dt);
      nextBeat += spb; beat++;
    }
  }
  function play1(name, vol, rate, dt) {
    const s = ac.createBufferSource(); s.buffer = buf[name]; s.playbackRate.value = rate;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime + dt); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dt + 0.6 / rate);
    s.connect(g); g.connect(mus); s.start(ac.currentTime + dt); s.stop(ac.currentTime + dt + 0.7 / rate);
  }
  return {
    init, play, setLoop, has: k => k in FILES,
    pulse() {
      const quarter = 60 / STYLES.ottoman[0], live = musicOn && !muted ? score?.phase(quarter) : null; if (live != null) return live;
      const offset = ac && musicOn && !muted && nextBeat ? ac.currentTime-nextBeat+beat*quarter/4 : performance.now()/1000;
      return Math.abs(offset - Math.round(offset/quarter)*quarter);
    },
    style(id,[bpm,k,t,a,kr,tr,acc]) {
      const bar = hits => Array.from({length:16},(_,i)=>hits.includes(i));
      STYLES[id]=[bpm,bar(k),bar(t),bar(a),kr,tr,acc];
    },
    // sesin geldiği yan: -1 sol, 1 sağ. FE.pan her dövüşçünün adımından önce verir
    from(v) { side = Math.abs(v) < .04 ? 0 : v; },
    duck(v, t) { if (!ac) return; const n = ac.currentTime; amb.gain.cancelScheduledValues(n); amb.gain.setTargetAtTime(v, n, .012); amb.gain.setTargetAtTime(1, n + t, .22); score.duck(v, t); },
    // dünya boğuklaşır: daze kısa süreli, dim can azaldıkça sürekli (0..1)
    daze(t) { if (!ac) return; score.daze(t); const n = ac.currentTime; dazeT = n + t; tone.frequency.cancelScheduledValues(n); tone.frequency.setTargetAtTime(620, n, .015); tone.frequency.setTargetAtTime(20000 * .16 ** dimK, n + t, .28); },
    dim(k) { if (!ac || Math.abs(k - dimK) < .04 && !(k === 0 && dimK)) return; dimK = k; score.dim(k); if (ac.currentTime > dazeT) tone.frequency.setTargetAtTime(20000 * .16 ** k, ac.currentTime, .5); },
    get ready() { return loaded; },
    ready() { return !!ac && ac.state === 'running'; },
    toggle() { muted = !muted; if (ac) { master.gain.setTargetAtTime(muted ? 0 : 0.85, ac.currentTime, 0.05); score.mute(muted); } return muted; },
    hush(k) { if (ac) sfx.gain.setTargetAtTime(k, ac.currentTime, .15); },          // menünün arkasındaki dövüş kısık duyulur
    // her karede: hararet katmanları açar. Menüde ve diyar seçiminde sakin ezgi kısık çalar
    mood(g, a, b, menu) { if (menu && !musicOn) this.music(true); if (score) score.mood(menu ? .2 : g.paused ? .05 : heatOf(g, a, b), menu ? .5 : g.paused ? .45 : 1); },
    finale() { score?.finale(); },
    scored: ids => ids.every(k => k in TRACKS), score: () => score,
    musicVolume, setMusicVolume(v) { saveVolume(v); score?.setVolume(v); },
    music(on) { musicOn = on; score?.run(on); if (ac) mus.gain.setTargetAtTime(on && !muted ? 0.9 : 0, ac.currentTime, 0.6); },
    setIntensity(v) { intensity = v; if (!loopMute) setLoop('crowd', (cfg.loops.crowd || 0) * (0.9 + v * 1.1), 0.8); },
    setLevel(c) { cfg = c; score?.tune(c.music); wx = {}; applyLoops(); },
    weather(o) { wx = o || {}; applyLoops(); },
    setBurn(v, i) { burnL[i] = v; const m = Math.max(burnL[0], burnL[1]); if (loops.burn && ac) loops.burn.gain.setTargetAtTime(loopMute || muted ? 0 : m * 0.6, ac.currentTime, 0.2); },
    setLoopMute(m) { loopMute = m; applyLoops(); },
    blip() { play('ui_move', { vol: 0.55, jitter: 0.1 }) || play('step', { vol: 0.3, rate: 2 }); },
    ok() { play('ui_ok', { vol: 0.7 }); },
    back() { play('ui_back', { vol: 0.6 }); },
    start() { play('ui_start', { vol: 0.75 }); play('ui_draw', { vol: 0.5, delay: 0.05 }); },
    swish(h) { const std = cfg.swing === 'blade' || cfg.swing === 'swing'; if (h && std) play('hswing', { vol: 0.55, rate: 1.05 }); else if (!h && std && Math.random() < 0.5) return play('sswing', { vol: 0.6, jitter: 0.1 }); play(h ? 'whoosh' : cfg.swing, { vol: h ? 0.9 : 0.75, rate: h ? 0.9 : 1.05 }) || nz(h ? 0.28 : 0.16, 'bandpass', h ? 500 : 900, h ? 2600 : 4200, 1.4, 0.3); },
    clang(h) { if (cfg.clash !== 'clash') play(cfg.clash, { vol: 0.9, rate: h ? 0.85 : 1 }); play('clash', { vol: h ? 1 : 0.8, rate: h ? 0.85 : 1 }) || nz(0.3, 'highpass', 3000, 5000, 0.7, 0.4); if (h) play('block', { vol: 0.8, rate: 0.9 }); if (!/plasma/.test(cfg.clash)) play('ring', { vol: h ? 0.45 : 0.22, rate: h ? 0.9 : 1.1, jitter: 0.08 }); },
    flesh(h) { if (cfg.clash === 'metalhit') play('metalhit', { vol: 0.6, rate: 0.8 }); play(cfg.flesh || 'cut', { vol: h ? 0.9 : 0.8, rate: h ? 0.85 : 1.05 }) || nz(0.2, 'lowpass', 1800, 300, 0.8, 0.6); if (h) { play('crit', { vol: 0.9 }); play('thump', { vol: 0.85 }); } else if (Math.random() < 0.4) play('slice', { vol: 0.4, rate: 1.1 }); },
    crack() { play('crit', { vol: 1, rate: 1.25 }); play('clash', { vol: 0.7, rate: 0.7 }); },
    thud() { play('bodyfall', { vol: 0.9 }); play('fall', { vol: 1, rate: 0.85 }); play('boom', { vol: 0.7, delay: 0.05 }); },
    step() { play(cfg.step, { vol: cfg.step === 'step' ? 0.35 : 0.5, rate: 1.1, jitter: 0.15 }); },
    // stadyum kalabalığı: sfxwright scene ile 30 kaynaktan katmanlanmış earshot kayıtları
    crowd(i) { const r = cfg.crowdRate; if (i > 0.6) { play('crowdRoar', { vol: 1, rate: r }); play('applause', { vol: 0.35, delay: 0.6 }); } else play('crowdCheer', { vol: 0.35 + i * 0.6, rate: r + rnd(-0.04, 0.04) }); },
    crowdBig() { play('crowdRoar', { vol: 1, jitter: 0.03, rate: cfg.crowdRate }); play('crowdCheer', { vol: 0.7, delay: 0.35, rate: cfg.crowdRate }); },
    boo() { play('crowdBoo', { vol: 0.9 }); },
    horn() { play('horn', { vol: 0.8, jitter: 0 }); play('roll', { vol: 0.6, delay: 0.3 }); },
    fight() { play('timpani', { vol: 1, rate: 0.8, jitter: 0 }); play('clash', { vol: 0.6, rate: 0.6 }); },
    gong() { play('gong', { vol: 0.9, jitter: 0 }); },
    gate() { play('gate', { vol: 0.7, rate: 0.8 }); },
    ko() { play('boom', { vol: 1, rate: 0.9 }); play('timpani', { vol: 0.8, rate: 0.7, delay: 0.1 }); }
  };
})();
