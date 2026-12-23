// Günün yeminleri: her gün üç küçük hedef, herkes için aynı. Tutulan her yemin bir kan mührü verir, üçü birden tutulursa bir mühür daha.
// Bir mühür harcanınca Ölüm Yolu bir nimet seçerek başlar. Kayıt: `lastgrain.oath.v1` = { day, p: { id: ilerleme }, all, seals, streak, last }.
import { rng } from './legends.js';
import { lang } from './lang.js';
const T = (tr, en) => lang() === 'en' ? en : tr;
const KEY = 'lastgrain.oath.v1', MAX = 5;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
const NEAR = ['rome', 'hellas', 'egypt', 'north', 'japan', 'steppe', 'ottoman', 'teuton', 'pirate', 'ninja', 'cyber', 'plasma'];

// on: 'win' dövüş kazanıldı, 'end' dövüş bitti, 'spare' bağışlandı, 'kill' öldürüldü. f(c) ne kadar ilerlediğini verir
const OATHS = {
  realm: { goal: 2, on: 'win', f: (c, d) => c.realm === d.realm ? 1 : 0, s: (d, K) => T(`${K.place(d.realm)} diyarında 2 dövüş kazan.`, `Win 2 fights in the realm of ${K.place(d.realm)}.`) },
  parry: { goal: 6, on: 'end', f: c => c.parries, s: () => T('6 darbeyi tam son anda savuştur.', 'Parry 6 blows at the last moment.') },
  clean: { goal: 1, on: 'win', f: c => c.hp >= 60 ? 1 : 0, s: () => T('Bir dövüşü en az 60 canla kazan.', 'Win a fight with 60 health or more.') },
  spare: { goal: 2, on: 'spare', f: () => 1, s: () => T('Yere serdiğin 2 rakibi bağışla.', 'Spare 2 rivals you have beaten.') },
  kill: { goal: 2, on: 'kill', f: () => 1, s: () => T('Diz çöken 2 rakibi infaz et.', 'Execute 2 rivals on their knees.') },
  fresh: { goal: 1, on: 'win', f: c => c.fresh ? 1 : 0, s: () => T('Salona yeni bir savaşçı kat.', 'Bring a new warrior to the hall.') },
  swift: { goal: 1, on: 'win', f: c => c.time < 2700 ? 1 : 0, s: () => T('Bir dövüşü 45 saniyede bitir.', 'End a fight within 45 seconds.') },
  heavy: { goal: 2, on: 'win', f: c => c.heavy ? 1 : 0, s: () => T('Son darbesi ağır vuruş olan 2 zafer kazan.', 'Win 2 fights with a heavy final blow.') },
  road: { goal: 3, on: 'win', f: c => c.mode === 'run' ? 1 : 0, s: () => T('Ölüm Yolu\'nda 3 rakip yen.', 'Beat 3 rivals on the gauntlet.') },
  daily: { goal: 1, on: 'win', f: c => c.mode === 'daily' && c.last ? 1 : 0, s: () => T('Günün Düellosu\'nu sonuna kadar kazan.', 'Win the Daily Duel to the end.') },
};
export function oathsOf(day, all) {
  const r = rng(day * 11 + 5), ids = Object.keys(OATHS).filter(k => !(all && k === 'fresh')), out = [];
  while (out.length < 3) { const k = ids.splice(Math.floor(r() * ids.length), 1)[0]; if (!(k === 'kill' && out.includes('spare') || k === 'spare' && out.includes('kill'))) out.push(k); }
  return { ids: out, realm: NEAR[Math.floor(r() * NEAR.length)] };
}

export function makeOaths(K) {
  const { game, SFX, W, ctx, panel, text, center, menu, OUT, RUN, HALL } = K, GOLD = '#ffdf90', SOFT = '#f4e4c4', DIM = '#a8947c', GREEN = '#89ebbf', RED = '#ff8a6a';
  let toast = null;
  // yeni gün: ilerleme sıfırlanır, mühürler kalır
  function book() {
    const day = K.day(), b = load(); if (b.day === day) return b;
    const n = { day, p: {}, all: false, seals: b.seals || 0, streak: b.last && K.dayNo(day) - K.dayNo(b.last) === 1 ? b.streak || 0 : 0, last: b.last || 0, full: HALL.beaten() >= HALL.total() }; save(n); return n;
  }
  const today = b => oathsOf(b.day, b.full), done = (b, k) => (b.p[k] || 0) >= OATHS[k].goal;
  function event(on, c = {}) {
    const b = book(), d = today(b); let hit = null;
    for (const k of d.ids) { const o = OATHS[k]; if (o.on !== on || done(b, k)) continue; const n = o.f(c, d); if (!n) continue; b.p[k] = Math.min(o.goal, (b.p[k] || 0) + n); if (done(b, k)) { hit = k; b.seals = Math.min(MAX, b.seals + 1); } }
    if (hit && !b.all && d.ids.every(k => done(b, k))) { b.all = true; b.seals = Math.min(MAX, b.seals + 1); b.streak++; b.last = b.day; }
    save(b); if (hit) { toast = { t: 0, a: b.all && d.ids.every(k => done(b, k)) ? T('ÜÇ YEMİN DE TUTULDU', 'ALL THREE OATHS KEPT') : T('YEMİNİNİ TUTTUN', 'OATH KEPT'), b: OATHS[hit].s(d, K), n: b.seals }; SFX.play('perfect'); }
  }
  const seals = () => book().seals;
  function spend() { const b = book(); if (b.seals < 1) return false; b.seals--; save(b); return true; }

  function give() { const b = book(); b.seals = Math.min(MAX, b.seals + 1); save(b); return b.seals; }          // kanlı yolun ödülü

  // ---------- çizim ----------
  const SEAL = ['..#####..', '.#rrrrr#.', '#rroorrr#', '#rorrorr#', '#rorrorr#', '#rroorrd#', '#rrrrrdd#', '.#rrddd#.', '..#####..'], INK = { '#': '#2a0608', r: '#b8281c', o: '#ff9a6a', d: '#7a1410' }, OFF = { '#': '#1a0e10', r: '#33201f', o: '#4a302c', d: '#281818' };
  const seal = (x, y, on, z = 1) => SEAL.forEach((row, j) => [...row].forEach((q, i) => { if (q !== '.') { ctx.fillStyle = (on ? INK : OFF)[q]; ctx.fillRect(x + i * z, y + j * z, z, z); } }));
  function draw() {
    RUN.veil(); const b = book(), d = today(b); panel(70, 22, 340, 226); center(T('GÜNÜN YEMİNLERİ', "TODAY'S OATHS"), 31, 3, GOLD); center(T('Her gün üç yemin. Tuttuğun her yemin bir kan mührü.', 'Three oaths a day. Each one you keep earns a blood seal.'), 55, 1, SOFT);
    d.ids.forEach((k, i) => {
      const o = OATHS[k], y = 72 + i * 31, n = Math.min(o.goal, b.p[k] || 0), ok = n >= o.goal; ctx.fillStyle = ok ? '#2a1c12' : '#160d12'; ctx.fillRect(82, y, 316, 27); ctx.fillStyle = ok ? '#d8a040' : '#4a3426'; ctx.fillRect(82, y, 2, 27);
      seal(90, y + 5, ok, 2); text(o.s(d, K), 116, y + 7, 1, ok ? GOLD : SOFT); for (let q = 0; q < o.goal; q++) { ctx.fillStyle = q < n ? '#d8a040' : '#3a2822'; ctx.fillRect(116 + q * 13, y + 18, 11, 3); }
      text(ok ? T('TUTULDU', 'KEPT') : n + ' / ' + o.goal, 390, y + 16, 1, ok ? GREEN : DIM, OUT, 'r');
    });
    text(T('MÜHÜRLERİN', 'YOUR SEALS'), 90, 172, 1, SOFT); for (let i = 0; i < MAX; i++) seal(152 + i * 13, 169, i < b.seals);
    text(b.streak > 0 ? T(`${b.streak} GÜN ÜST ÜSTE`, `${b.streak} ${b.streak === 1 ? 'DAY' : 'DAYS'} IN A ROW`) : T('ÜÇÜNÜ TUTANA +1 MÜHÜR', 'KEEP ALL THREE: +1 SEAL'), 390, 172, 1, b.streak ? GOLD : DIM, OUT, 'r');
    center(T('Bir mühür harca, Ölüm Yolu\'na bir nimetle başla.', 'Spend a seal to start the gauntlet with a boon.'), 188, 1, '#e0b070');
    menu('oaths', [{ label: T('ÖLÜM YOLU\'NA GİT', 'GO TO THE GAUNTLET'), act: () => { game.menus.runhome = null; game.state = 'runhome'; } }, { label: T('GERİ', 'BACK'), act: RUN.home }], 150, 202, 180, 19, { back: RUN.home });
  }
  // dövüş bittiğinde ekranın altında çıkan haber
  function hud() { if (!toast || game.state === 'fight' && toast.t > 200 || ++toast.t > 320) { toast = null; return; } panel(W / 2 - 130, 208, 260, 28); seal(W / 2 - 122, 217, true); seal(W / 2 + 113, 217, true); center(toast.a + '     ' + T('MÜHÜR', 'SEALS') + ' ' + toast.n + ' / ' + MAX, 213, 1, GOLD); center(toast.b, 224, 1, SOFT); }
  function row() { const b = book(), d = today(b), n = d.ids.filter(k => done(b, k)).length, left = d.ids.find(k => !done(b, k)); return { id: 'oaths', p: 0, label: T('GÜNÜN YEMİNLERİ', "TODAY'S OATHS"), info: left ? `${n} / 3   ` + OATHS[left].s(d, K) : T('Bugünün üç yemini de tutuldu.', 'All three oaths of the day are kept.'), act: () => { game.menus.oaths = null; game.state = 'oaths'; } }; }
  function test() {
    let bad = 0; const seen = new Set(); for (let i = 0; i < 400; i++) { const a = oathsOf(20270101 + i), c = oathsOf(20270101 + i); if (JSON.stringify(a) !== JSON.stringify(c) || new Set(a.ids).size !== 3 || a.ids.includes('spare') && a.ids.includes('kill')) bad++; a.ids.forEach(k => seen.add(k)); }
    return { pass: !bad && seen.size === Object.keys(OATHS).length, detail: seen.size + ' yemin' };
  }
  return { event, seals, spend, give, seal, draw, hud, row, test, book };
}
