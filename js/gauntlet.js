// Ölüm Yolu (15 rakip, taşınan can, nimetler), günün düellosu, hasımlar ve yenilgi analizi.
// Kurallar ve ekranlar burada; main.js yalnız küçük kancalar çağırır (RUN.deal, RUN.parried, RUN.ko ...).
// Metinler T(tr, en) ile iki dilde yazılır, lang.js'e eklenmez.
import { rng } from './legends.js';
import { lang } from './lang.js';

const T = (tr, en) => lang() === 'en' ? en : tr;
const REALMS = ['rome', 'hellas', 'egypt', 'north', 'japan', 'steppe', 'ottoman', 'teuton', 'pirate', 'ninja', 'cyber', 'plasma'];
const FORKS = [3, 7, 9, 13];                     // yol ayrımı olabilen rakip sıraları
export const LENGTH = 15, MAX_BOONS = 6;
const RUN_KEY = 'lastgrain.run.v1', BEST_KEY = 'lastgrain.run.best.v1', FOE_KEY = 'lastgrain.foes.v1', DAY_KEY = 'lastgrain.daily.v1';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const isMaster = n => n % 5 === 0;

// ---------- nimetler: her biri dövüşürken yeni bir karar doğurur. cost: bedeli. pose: karttaki duruş ----------
export const BOONS = {
  igne: { n: ['İĞNE DELİĞİ', "NEEDLE'S EYE"], d: ['Son anda savunma penceresi 0,06 saniye genişler.', 'The perfect parry window is 0.06 s wider.'], c: ['Düz blok %80 fazla nefes yakar.', 'Plain blocks cost 80% more stamina.'], pose: 'block' },
  odunc: { n: ['ÖDÜNÇ ZAMAN', 'BORROWED TIME'], d: ['Savuşturunca 18 nefes kazanırsın, rakibin nefesi 1,2 saniye dolmaz.', 'A parry gives 18 stamina and stops the rival from recovering for 1.2 s.'], pose: 'block' },
  infaz: { n: ['SOĞUK İNFAZ', 'COLD EXECUTION'], d: ['Bloktan ya da savuşturmadan sonraki darben, canı 25 altındaki rakibi öldürür.', 'A counter from a block or parry kills a rival below 25 health.'], c: ['Diğer karşılıklar %20 zayıf.', 'Other counters are 20% weaker.'], pose: 'lightA' },
  matador: { n: ['MATADOR', 'MATADOR'], d: ['Kaçıştan sonraki 0,8 saniyede ilk isabet %50 sert.', 'The first hit within 0.8 s of an evade is 50% harder.'], c: ['Kaçış 6 nefes daha pahalı.', 'Evading costs 6 more stamina.'], pose: 'dodge' },
  okuma: { n: ['OKUMA', 'THE READ'], d: ['Eğilerek yüksek vuruşu boşa çıkar: 0,7 saniye içindeki alçak vuruşun yere serer.', 'Duck a high attack and your low strike within 0.7 s knocks them down.'], pose: 'low' },
  can: { n: ['ÜÇÜNCÜ ÇAN', 'THIRD BELL'], d: ['Üst üste üçüncü kusursuz vuruş %70 sert iner ve yere serer.', 'The third perfect hit in a row lands 70% harder and knocks down.'], pose: 'heavyA' },
  kan: { n: ['KAN RİTMİ', 'BLOOD RHYTHM'], d: ['2 saniyede üç isabet 5 can verir. Dövüş başına iki kez.', 'Three hits in 2 s restore 5 health. Twice per fight.'], c: ['Dövüş arası dinlenme 5 can az.', 'You recover 5 less between fights.'], pose: 'lightA' },
  kalkan: { n: ['KALKAN YİYEN', 'GUARD EATER'], d: ['Bloklanan iki hafif vuruştan sonraki ağır vuruş kalkandan 45 nefes daha söker.', 'After two blocked lights, your heavy tears 45 more stamina from the guard.'], pose: 'heavyW' },
  hepsi: { n: ['YA HEP YA HİÇ', 'ALL IN'], d: ['Nefesin tam doluyken ağır vuruş %60 sert.', 'At full stamina a heavy hits 60% harder.'], c: ['Bütün nefesini yakar, 1,5 saniye dolmaz.', 'It burns all stamina, with no recovery for 1.5 s.'], pose: 'heavyW' },
  celik: { n: ['DEĞİŞEN ÇELİK', 'CHANGING STEEL'], d: ['Hafif, ağır, alçak: bir öncekinden farklı türde isabet 10 nefes verir.', 'Light, heavy, low: landing a different kind than the last returns 10 stamina.'], c: ['Aynı tür 5 nefes yakar.', 'The same kind burns 5.'], pose: 'lightW' },
  ucurum: { n: ['UÇURUM', 'THE EDGE'], d: ['Dövüşte bir kez canın 20 altına inince nefesin dolar ve 3 saniye yarı hasar alırsın.', 'Once per fight, dropping below 20 health refills stamina and halves damage for 3 s.'], c: ['En yüksek canın 90 olur.', 'Your maximum health is 90.'], pose: 'kneel' },
  doner: { n: ['DÖNEN ÇELİK', 'RETURNING STEEL'], d: ['Fırlattığın silah bir saniye sonra eline döner.', 'A thrown weapon returns to your hand after a second.'], c: ['Her dönüş 12 nefes yakar.', 'Each return burns 12 stamina.'], pose: 'heavyW' },
  gunes: { n: ['DÜŞEN GÜNEŞ', 'FALLING SUN'], d: ['Havadan ağır vuruş yere serer ve 20 nefes verir.', 'An airborne heavy knocks down and returns 20 stamina.'], c: ['Havada ıskalarsan 25 nefes gider.', 'Missing in the air burns 25.'], pose: 'heavyA' },
  cilingir: { n: ['ÇİLİNGİR', 'LOCKSMITH'], d: ['Kılıç kilidini kazanınca rakip 2 saniye silahsız kalır.', 'Winning a blade lock disarms the rival for 2 s.'], c: ['Kaybedersen sen silahsız kalırsın.', 'Lose it and you are the one disarmed.'], pose: 'lightA' },
  bedel: { n: ['KAN BEDELİ', 'BLOOD PRICE'], d: ['Dövüşte bir kez, özel hareketini dolmadan yaparsın.', 'Once per fight you can use your special before it is ready.'], c: ['8 can gider.', 'It costs 8 health.'], pose: 'special' },
  merhamet: { n: ['MERHAMETSİZ', 'MERCILESS'], d: ['Ağır vuruşla bitirirsen 10 can fazla dinlenirsin.', 'Finish with a heavy and you rest for 10 more health.'], c: ['Başka bitiriş 5 can az verir.', 'Any other finish gives 5 less.'], pose: 'win' },
  zirh: { n: ['ÖLÜ ADAM ZIRHI', "DEAD MAN'S ARMOUR"], d: ['Aldığın her darbe %25 hafif.', 'Every blow you take is 25% lighter.'], c: ['Kaçış yapamazsın.', 'You cannot evade.'], pose: 'block' },
  cam: { n: ['CAM KILIÇ', 'GLASS BLADE'], d: ['Verdiğin hasar %60 artar.', 'You deal 60% more damage.'], c: ['Aldığın hasar %50 artar.', 'You take 50% more damage.'], pose: 'heavyA' },
};
// günün kuralı: iki tarafı ya da nimet gibi yalnız oyuncuyu değiştirir (boon: aynı kural nimetten gelir)
const TWISTS = [
  { id: 'cam', boon: 'cam' }, { id: 'zirh', boon: 'zirh' }, { id: 'hepsi', boon: 'hepsi' }, { id: 'celik', boon: 'celik' },
  { id: 'olum', n: ['ANİ ÖLÜM', 'SUDDEN DEATH'], d: ['İki taraf da 40 canla başlar.', 'Both sides start with 40 health.'] },
  { id: 'ciger', n: ['DEMİR CİĞER', 'IRON LUNGS'], d: ['İki tarafın da nefesi iki kat hızlı dolar.', 'Both sides recover stamina twice as fast.'] },
  { id: 'borc', n: ['KAN BORCU', 'BLOOD DEBT'], d: ['Son anda savunma 5 can verir, düz blok 2 can götürür.', 'A perfect parry heals 5, a plain block costs 2 health.'] },
];
const nm = o => T(...o.n), ds = o => T(...o.d), cs = o => o.c ? T(...o.c) : '';
const twistOf = id => { const t = TWISTS.find(x => x.id === id); return t.boon ? BOONS[t.boon] : t; };

// dövüş arası toparlanma: düz pay + eksik canın bir kısmı, ustadan sonra daha cömert, taban var
export function recover(hp, max, n, bonus = 0) {
  const m = isMaster(n), miss = max - hp, base = m ? 30 + miss * .25 : [14, 10, 6][Math.min(2, Math.floor((n - 1) / 5))] + miss * .15;
  return Math.round(Math.min(max, Math.max(max * (m ? .6 : .25), hp + Math.max(0, base + bonus))));
}
export const dayId = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const dayNo = id => Math.round((Date.UTC(Math.floor(id / 10000), Math.floor(id / 100) % 100 - 1, id % 100) - Date.UTC(2026, 11, 21)) / 864e5);
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function makeRun(K) {
  const { game, player, enemy, ai, POOLS, popup, SFX, GROUND, props, W } = K;
  const S = { run: null, log: null, why: null, again: null, sel: 0 };
  const on = () => ['run', 'daily', 'grudge'].includes(game.mode);
  const has = (F, id) => F === player && on() && !!S.run && (S.run.boons.includes(id) || S.run.rule === id);
  const maxHp = r => r.boons.includes('ucurum') ? 90 : 100;
  const real = () => !['demo', 'practice', 'versus', 'road'].includes(game.mode);
  const find = (realm, title) => POOLS[realm]?.list.find(v => v.title === title);
  const say = (s, c = '#ffd34d') => popup(s, player.x, GROUND - 92, c);

  // ---------- rakip defteri ----------
  const foes = () => load(FOE_KEY, {});
  const foeKey = () => K.level() + ':' + enemy.title;
  const foeOf = () => foes()[foeKey()];
  function note(won) {
    const all = foes(), k = foeKey(), f = all[k] ||= { w: 0, l: 0, s: 0 };
    f.name = enemy.name; f.t = Date.now();
    S.fresh = won && !f.w && find(K.level(), enemy.title) ? { n: R.hall.beaten() + 1, name: enemy.name } : null;
    if (won) { S.revenge = f.nem ? { ...f, w: f.w + 1 } : null; f.w++; f.s = 0; f.nem = false; }
    else { S.revenge = null; f.l++; f.s++; f.hp = Math.max(1, Math.round(enemy.hp)); if (f.s >= 2 || f.hp <= 5 || (game.mode === 'run' && S.run.n >= 5)) f.nem = true; }
    save(FOE_KEY, all);
  }
  // bitirişteki karar (grit.js): sp bağışladı, ex öldürdü
  function tally(mercy) { R.oath.event(mercy ? 'spare' : 'kill'); const all = foes(), f = all[foeKey()]; if (!f) return; const k = mercy ? 'sp' : 'ex'; f[k] = (f[k] || 0) + 1; save(FOE_KEY, all); }
  const nemeses = () => Object.entries(foes()).filter(([k, f]) => f.nem && find(...k.split(':'))).map(([k, f]) => ({ ...f, realm: k.split(':')[0], title: k.split(':')[1] })).sort((a, b) => b.l - b.w - (a.l - a.w) || b.t - a.t).slice(0, 3);

  // ---------- yenilgi analizi: yalnız gerçekten ölçülen şey söylenir ----------
  const newLog = () => ({ taken: 0, hits: 0, landed: 0, tired: [0, 0], low: [0, 0], by: {}, miss: [0, 0], wind: [0, 0], early: 0, same: {}, open: 0, used: 0, pend: -999 });
  // belirgin bir hata yoksa: canın çoğunu hangi vuruş aldı, o da yoksa sadece skor
  function plain(L, r) {
    const left = Math.max(1, r(enemy.hp)), [k, d] = Object.entries(L.by).sort((a, b) => b[1] - a[1])[0] || [], KIND = {
      light: [T('Hafif vuruşlar seni eritti', 'Light attacks wore you down'), T('hafif vuruşlar', 'light attacks'), T('L\'yi basılı tut, zincir bitince vur.', 'Hold L, strike when their chain ends.')],
      heavy: [T('Ağır vuruşlar seni bitirdi', 'Heavy attacks broke you'), T('ağır vuruşlar', 'heavy attacks'), T('Ağır yavaş gelir: tam inerken L\'ye bas.', 'Heavies are slow: press L as they land.')],
      low: [T('Alçak vuruşlar bacaklarına çalıştı', 'Low attacks took your legs'), T('alçak vuruşlar', 'low attacks'), T('S ile eğilip L ile blok yap.', 'Hold S to crouch, then block with L.')] };
    if (KIND[k] && L.hits >= 3 && d >= L.taken * .5) return [0, KIND[k][0], T(`Kaybettiğin canın ${r(d)} kadarını ${KIND[k][1]} aldı.`, `${KIND[k][1][0].toUpperCase() + KIND[k][1].slice(1)} took ${r(d)} of your health.`), KIND[k][2]];
    const score = T(`${L.landed} vurdun, ${L.hits} yedin.`, `You landed ${L.landed}, took ${L.hits}.`), rest = T('Rakibin canı ' + left + ' kalmıştı.', 'They had ' + left + ' health left.');
    return left <= 30 ? [0, T('Kıl payı gitti', 'It was that close'), score, rest] : [0, T('Rakip bu sefer daha iyiydi', 'They were better this time'), score, rest];
  }
  function diagnose() {
    const L = S.log; if (!L) return null; const c = [], r = Math.round, big = x => x[0] >= 2 && x[1] >= Math.max(10, L.taken * .22);
    if (big(L.miss)) c.push([L.miss[1] * 1.2, T('Boşa savurduğun vuruşlar yaktı', 'Your missed swings cost you'), T(`Iskaladıktan sonra ${L.miss[0]} darbe yedin, ${r(L.miss[1])} can gitti.`, `You took ${L.miss[0]} hits after missing, ${r(L.miss[1])} health.`), T('Önce o ıskalasın, sonra sen vur.', 'Let them miss first, then strike.')]);
    if (big(L.low)) c.push([L.low[1] * 1.3, T('Alçak vuruşlar kalkanının altından girdi', 'Low attacks went under your guard'), T(`Ayakta blok yaparken ${L.low[0]} alçak darbe, ${r(L.low[1])} can.`, `${L.low[0]} low hits while blocking high, ${r(L.low[1])} health.`), T('S ile eğilip L ile blok yap.', 'Hold S to crouch, then block with L.')]);
    if (big(L.tired)) c.push([L.tired[1] * 1.1, T('Nefesin bitti', 'You ran out of breath'), T(`Nefessizken ${L.tired[0]} darbe yedin, ${r(L.tired[1])} can.`, `You took ${L.tired[0]} hits while exhausted, ${r(L.tired[1])} health.`), T('Zinciri iki vuruşta kes, geri çekil.', 'Stop your chain at two hits and back off.')]);
    if (big(L.wind)) c.push([L.wind[1], T('Vururken yakalandın', 'You were caught swinging'), T(`Kolunu kaldırmışken ${L.wind[0]} darbe, ${r(L.wind[1])} can.`, `${L.wind[0]} hits during your wind-up, ${r(L.wind[1])} health.`), T('Yakında ağır yerine J kullan.', 'Up close use J instead of a heavy.')]);
    if (L.early >= 3) c.push([L.early * 7, T('Kalkanı erken kaldırdın', 'You raised your guard too early'), T(`${L.early} blok savuşturmayı kıl payı kaçırdı.`, `${L.early} blocks just missed the parry.`), T('Silah sana inerken L\'ye bas.', 'Press L as the weapon comes down.')]);
    const [m, k] = Object.entries(L.same).sort((a, b) => b[1] - a[1])[0] || [];
    if (k >= 4) c.push([k * 6, T('Seni ezberledi', 'They read you'), T(`${{ light: 'Hafif', heavy: 'Ağır', low: 'Alçak', special: 'Özel' }[m]} vuruşun ${k} kez bloklandı.`, `Your ${m} attack was blocked ${k} times.`), m === 'low' ? T('Arada ayakta J ve K dene.', 'Mix in standing J and K.') : T('Arada S + J ile alttan vur.', 'Mix in S + J to hit low.')]);
    if (L.open - L.used >= 4) c.push([(L.open - L.used) * 5, T('Açıkları kaçırdın', 'You let openings pass'), T(`Rakip yakınında ${L.open} kez ıskaladı, ${L.open - L.used} kez cevap vermedin.`, `They missed near you ${L.open} times, ${L.open - L.used} went unanswered.`), T('O ıskalayınca hemen J.', 'When they miss, answer with J.')]);
    c.sort((a, b) => b[0] - a[0]);
    const b = c[0] || plain(L, r);
    return { head: b[1], fact: b[2], tip: b[3] };
  }

  // ---------- dövüş kancaları ----------
  const tick = () => game.tick;
  function deal(F, opp, a, dmg, heavy) {
    F.forceDown = false; if (game.mode === 'demo' || !S.log) return dmg;
    const L = S.log, X = S.fx, hit = F === player, was = opp.state;
    if (hit) {
      const counter = /^[PB]-/.test(F.sequence || '');
      if (has(F, 'cam')) dmg *= 1.6;
      if (X.all && heavy) { dmg *= 1.6; X.all = false; say(T('YA HEP YA HİÇ', 'ALL IN')); }
      if (has(F, 'infaz') && counter) { if (opp.hp < 25) { dmg = opp.hp + 1; say(T('İNFAZ', 'EXECUTED'), '#ff5a3c'); } else dmg *= .8; }
      if (has(F, 'matador') && X.mat > tick()) { dmg *= 1.5; X.mat = 0; say('MATADOR'); }
      if (has(F, 'okuma') && X.read > tick() && a.h === 'low') { F.forceDown = true; X.read = 0; say(T('OKUDUN', 'READ')); }
      X.bell = F.perfect ? X.bell + 1 : 0;
      if (has(F, 'can') && X.bell >= 3) { dmg *= 1.7; F.forceDown = true; X.bell = 0; say(T('ÜÇÜNCÜ ÇAN', 'THIRD BELL')); SFX.play('gong', { vol: .4 }); }
      if (has(F, 'gunes') && heavy && a.h === 'air') { F.forceDown = true; F.st = Math.min(100, F.st + 20); }
      const kindOf = a.k + (a.h || ''); if (has(F, 'celik')) F.st = X.last === kindOf ? Math.max(0, F.st - 5) : Math.min(100, F.st + 10);
      X.last = kindOf; X.kill = heavy; L.landed++;
      if (has(F, 'kan')) { X.hits = X.hits.filter(t => tick() - t < 120); X.hits.push(tick()); if (X.hits.length >= 3 && X.kan < 2) { X.kan++; X.hits = []; F.hp = Math.min(maxHp(S.run), F.hp + 5); say('+5 ' + T('CAN', 'HP'), '#ff6a5a'); } }
    } else if (opp === player) {
      if (has(opp, 'zirh')) dmg *= .75;
      if (has(opp, 'cam')) dmg *= 1.5;
      if (X.edge > tick()) dmg *= .5;
      L.hits++; L.taken += dmg; { const t = a.h === 'low' ? 'low' : a.k; L.by[t] = (L.by[t] || 0) + dmg; } const add = k => { L[k][0]++; L[k][1] += dmg; };
      if (a.h === 'low' && was === 'block') add('low'); else if (was === 'recover' && opp.miss) add('miss'); else if (opp.tired || opp.st < 8) add('tired'); else if (was === 'windup') add('wind');
      if (has(opp, 'ucurum') && !X.edged && opp.hp - dmg < 20 && opp.hp > dmg) { X.edged = true; X.edge = tick() + 180; opp.st = 100; opp.tired = false; say(T('UÇURUM', 'THE EDGE'), '#7ad8ff'); SFX.play('perfect'); }
    }
    return dmg;
  }
  const parryMs = F => has(F, 'igne') ? 60 : 0;
  function parried(F) {
    if (F !== player || !S.fx) return; S.fx.parries++;
    if (has(F, 'odunc')) { F.st = Math.min(100, F.st + 18); S.fx.freeze = tick() + 72; S.fx.fst = enemy.st; }
    if (has(F, 'borc')) { F.hp = Math.min(100, F.hp + 5); say('+5 ' + T('CAN', 'HP'), '#ff6a5a'); }
  }
  function blocked(def, att, a, heavy) {
    if (game.mode === 'demo' || !S.log) return; const X = S.fx;
    if (def === player) {
      if (def.t < 16) S.log.early++;
      if (has(def, 'igne')) def.st = Math.max(0, def.st - a.dmg * a.gdmg * .8);
      if (has(def, 'borc')) def.hp = Math.max(1, def.hp - 2);
    } else if (att === player) {
      const w = a.h === 'low' ? 'low' : a.k; S.log.same[w] = (S.log.same[w] || 0) + 1;
      if (has(att, 'kalkan')) { if (!heavy) { X.bl = X.bl.filter(t => tick() - t < 90); X.bl.push(tick()); if (X.bl.length >= 2) X.eat = tick() + 75; } else if (X.eat > tick()) { def.st = Math.max(0, def.st - 45); X.eat = 0; say(T('KALKAN YİYEN', 'GUARD EATER')); } }
    }
  }
  // kaçış: true dönerse yapılamaz
  function dodge(F, dry) {
    if (has(F, 'zirh')) { if (F.buffer) F.buffer = null; return true; }
    if (!dry && has(F, 'matador')) { F.st = Math.max(0, F.st - 6); S.fx.mat = tick() + 17 + 48; }
    return false;
  }
  function start(F, a) {
    if (F !== player || !S.log || game.mode === 'demo') return;
    if (tick() - S.log.pend < 50) { S.log.used++; S.log.pend = -999; }
    S.fx.all = false; if (has(F, 'hepsi') && a.k === 'heavy' && F.st >= 99) { S.fx.all = true; S.fx.dry = tick() + 90; }
  }
  function miss(F, a) {
    if (game.mode === 'demo' || !S.log) return;
    if (F === enemy && Math.abs(player.x - enemy.x) < (player.reach || 36) + 8 && player.canAct()) { S.log.open++; S.log.pend = tick(); }
    if (F === player) { S.fx.bell = 0; if (has(F, 'gunes') && a.h === 'air') F.st = Math.max(0, F.st - 25); }
  }
  function duck(F) { if (has(F, 'okuma') && tick() > S.fx.readCd) { S.fx.read = tick() + 42; S.fx.readCd = tick() + 240; } }
  function lock(w, l) { if (!has(player, 'cilingir')) return; l.disarmed = 120; l.noWeapon = true; if (w === player) w.st = Math.min(100, w.st + 25); popup(T('SİLAHSIZ', 'DISARMED'), l.x, GROUND - 88, '#ffd37a'); }
  function frame(pin) {
    if (S.fx) S.fx.steps = (S.fx.steps || 0) + 1;
    if (!on() || !S.fx) return; const X = S.fx, P = player;
    X.time++;
    if (X.freeze > tick()) enemy.st = Math.min(enemy.st, X.fst);
    if (X.dry > tick()) { P.st = Math.min(P.st, 2); }
    if (has(P, 'bedel') && pin?.special && P.cool > 0 && !X.paid && P.hp > 8 && P.canAct() && !P.tired) { X.paid = true; P.hp -= 8; P.cool = 0; say(T('KAN BEDELİ', 'BLOOD PRICE'), '#ff5a3c'); }
    if (has(P, 'doner') && P.noWeapon && P.weaponHand !== 'none' && !P.disarmed) {
      const i = props.findIndex(p => p.kind === 'sword' && p.owner === P && !p.fly);
      if (i >= 0 && ++X.back > 55 && P.st >= 12) { props.splice(i, 1); P.noWeapon = false; P.st -= 12; X.back = 0; SFX.play('draw', { vol: .7 }); say(T('DÖNDÜ', 'RETURNED')); }
    } else X.back = 0;
  }
  // newRound sonunda: her modda defter açılır, yol modlarında can ve rakip ayarlanır
  function round() {
    if (game.mode === 'demo') return;
    S.log = newLog(); S.why = null; S.fresh = null; R.hall.ready(); S.fx = { bell: 0, hits: [], bl: [], kan: 0, mat: 0, read: 0, readCd: 0, edge: 0, eat: 0, freeze: 0, dry: 0, back: 0, parries: 0, time: 0 };
    if (!on()) return;
    const r = S.run, n = r.n, k = game.mode === 'run' ? ((n - 1) / (LENGTH - 1)) ** (game.difficulty.id === 'easy' ? .8 : 1.2) : game.mode === 'daily' ? .15 + (n - 1) * .25 : .5, m = game.mode === 'run' && (isMaster(n) || !!r.path[n - 1].blood);
    player.hp = player.dhp = r.hp;
    const st = enemy.moves.stats; enemy.stats = { ...st, speed: st.speed * (.84 + .22 * k), dmg: st.dmg * (.74 + .46 * k), armor: (st.armor || 0) + (m ? .06 : 0) };
    enemy.hp = enemy.dhp = m || game.mode === 'grudge' ? 100 : Math.min(100, Math.round(55 + 55 * k));
    ai.baseLevel = .22 + .46 * k; ai.baseReact = Math.round(14 - 8 * k);
    if (r.rule === 'olum') { player.hp = player.dhp = Math.min(40, r.hp); enemy.hp = enemy.dhp = 40; }
    if (r.rule === 'ciger') { player.stats = { ...player.stats, regen: player.stats.regen * 2 }; enemy.stats.regen *= 2; }
  }
  // null: karışma. true: infazlı bitiş, false: kısa bitiş
  function ko(winner, loser) {
    if (!real() || !S.log) return null; const won = winner === player;
    note(won); if (!won) S.why = diagnose();
    { const c = { realm: K.level(), mode: game.mode, hp: player.hp, parries: S.fx.parries, time: S.fx.steps || 0, heavy: S.fx.kill, fresh: !!S.fresh, last: on() && S.run.n >= S.run.len }; if (won) R.oath.event('win', c); R.oath.event('end', c); }
    if (!on()) return null;
    return !won || game.mode === 'grudge' || S.run.n >= S.run.len || (game.mode === 'run' && (isMaster(S.run.n) || !!S.run.path[S.run.n - 1].ambush || !!S.run.path[S.run.n - 1].blood));   // pusunun sonunda karar oyuncunun
  }

  // ---------- akış ----------
  function fight() {
    const r = S.run, f = r.path[r.n - 1]; K.demoEnd(); SFX.start(); game.match = null; game.cfight = null; game.duel = null; game.mode = r.mode;
    game.sel = K.LEVEL_ORDER.indexOf(f.realm); K.useLevel(f.realm);
    const body = K.incarnate(r.body.realm, find(r.body.realm, r.body.title)), foe = K.incarnate(f.realm, find(f.realm, f.title));
    player.configure(body); enemy.configure(foe); if (r.mode === 'run') save(RUN_KEY, r); game.newMatch();
  }
  function leave(state) { game.fin = game.kc = game.lock = null; game.timeScale = 1; game.zoomPunch = 0; game.paused = false; SFX.music(false); S.sel = 0; S.t = 0; game.state = state; }
  function next() {
    const r = S.run, won = !player.dead && player.hp > 0 && enemy.hp <= 0; r.time += S.fx.time; r.parries += S.fx.parries;
    if (game.mode === 'grudge') { r.won = won; leave('runend'); SFX.gong(); return; }
    if (won) { r.wins++; r.left = Math.round(player.hp); }
    if (r.mode === 'daily') r.score += won ? 1000 + Math.round(player.hp) * 3 + Math.min(4, S.fx.parries) * 25 + Math.max(0, 60 - Math.round(S.fx.time / 60)) * 2 : 0;
    if (!won || r.n >= r.len) {
      r.won = won;
      if (r.mode === 'run') { save(RUN_KEY, null); const b = load(BEST_KEY, { n: 0, done: 0, runs: 0 }); r.record = r.wins > b.n; b.n = Math.max(b.n, r.wins); b.runs++; if (won) b.done++; save(BEST_KEY, b); }
      else { const all = load(DAY_KEY, {}), d = all[r.day] ||= {}; const q = { score: r.score, wins: r.wins, hp: r.left, par: r.parries }; if (!d.first) d.first = q; r.record = !d.best || q.score > d.best.score; if (r.record) d.best = q; save(DAY_KEY, all); }
      leave('runend'); SFX.gong(); return;
    }
    const bonus = (r.boons.includes('kan') ? -5 : 0) + (r.boons.includes('merhamet') ? (S.fx.kill ? 10 : -5) : 0);
    r.gain = -player.hp; r.hp = r.mode === 'run' ? recover(player.hp, maxHp(r), r.n, bonus) : Math.min(100, Math.round(player.hp + 25)); r.gain += r.hp; r.n++;
    if (r.mode === 'daily') { fight(); return; }
    const prize = r.path[r.n - 2].blood; r.got = prize || null;
    if (prize === 'heal') { const h = Math.min(maxHp(r), r.hp + 35); r.gain += h - r.hp; r.hp = h; } else if (prize === 'seal') R.oath.give(); else if (prize === 'twice') r.extra = 1;
    draw3(r); save(RUN_KEY, r); leave('draft'); SFX.crowd(.6);
  }
  // yol ayrımı: güvenli yol sıradaki rakip, kanlı yol bir diyar ustası ve ödülü. Hasım ya da pusu olan sırada çıkmaz
  const PRIZE = {
    heal: ['+35 CAN', '+35 HEALTH'], seal: ['1 KAN MÜHRÜ', '1 BLOOD SEAL'], twice: ['İKİ NİMET', 'TWO BOONS'],
  };
  function onward() {
    const r = S.run, f = r.path[r.n - 1]; r.got = null;
    if (r.mode === 'run' && FORKS.includes(r.n) && !f.nem && !f.ambush && !f.blood && r.forked !== r.n) {
      const used = new Set([r.body, r.ally, ...r.path].filter(Boolean).map(b => b.realm + b.title)), c = shuffle(REALMS.flatMap(realm => POOLS[realm].list.filter(v => v.boss && !v.final && !used.has(realm + v.title)).map(v => ({ realm, title: v.title }))), Math.random)[0];
      if (c) { r.forked = r.n; r.fork = { ...c, blood: shuffle(['heal', 'twice', ...(R.oath.seals() < 5 ? ['seal'] : [])], Math.random)[0] }; save(RUN_KEY, r); leave('fork'); return; }
    }
    fight();
  }
  function draw3(r) { r.offer = shuffle(Object.keys(BOONS).filter(id => !r.boons.includes(id) && !(r.offer || []).includes(id)), Math.random).slice(0, 3); r.swap = null; }
  // sealed: bir kan mührü harcanır, yol bir nimet seçerek başlar (js/oath.js)
  function newRun(sealed = false) {
    S.seal = sealed;
    const names = shuffle(REALMS, Math.random), list = names.slice(0, 3).map(realm => { const L = POOLS[realm].list.filter(v => !v.final && !v.boss && v.side !== 'e'); return { realm, title: L[Math.floor(Math.random() * L.length)].title }; });
    S.pick = list; S.sel = 0; S.t = 0; game.state = 'runbody';
  }
  function begin(body) {
    let order = shuffle(REALMS, Math.random); while (order.length < LENGTH) order = [...order, ...shuffle(REALMS.filter(x => !order.slice(-3).includes(x)), Math.random)]; order[LENGTH - 1] = 'olympus';
    const ally = R.hall.pickAlly(body), seen = new Set([body.realm + body.title, ...(ally ? [ally.realm + ally.title] : [])]), path = [];
    for (let n = 1; n <= LENGTH; n++) { const realm = order[n - 1], L = POOLS[realm].list, m = isMaster(n); let c = n === LENGTH ? L.filter(v => v.final) : L.filter(v => !v.final && v.side !== 'p' && !!v.boss === m && !seen.has(realm + v.title)); if (!c.length) c = L.filter(v => !v.final && !seen.has(realm + v.title)); if (!c.length) c = L.filter(v => !v.final); const v = c[Math.floor(Math.random() * c.length)]; seen.add(realm + v.title); path.push({ realm, title: v.title }); }
    const nem = nemeses().find(f => REALMS.includes(f.realm) && f.realm + f.title !== body.realm + body.title && !(ally && f.realm + f.title === ally.realm + ally.title)); // hasım yolun ortasında bekler
    if (nem) path[5 + Math.floor(Math.random() * 4)] = { realm: nem.realm, title: nem.title, nem: true };
    S.run = { mode: 'run', len: LENGTH, n: 1, hp: 100, boons: [], body, path, wins: 0, time: 0, parries: 0, reroll: 1 + Math.min(3, R.hall.full()), ally, left: 100 };
    // bağışlanıp kin tutan biri yolda pusu kurar: taslakta asıl rakip (decoy) görünür, dövüşte o çıkar. Bitirişteki kararı grit.js verir
    const mad = shuffle(Object.entries(load('lastgrain.mercy.v1', {})).filter(([k, m]) => m.mad && find(...k.split(':')) && !find(...k.split(':')).final && !seen.has(k.replace(':', ''))), Math.random)[0], spot = shuffle([2, 3, 6, 7, 10, 11].filter(i => !path[i].nem), Math.random)[0];
    if (mad) { const [realm, title] = mad[0].split(':'); path[spot] = { realm, title, ambush: true, decoy: path[spot] }; }
    if (S.seal && R.oath.spend()) { K.demoEnd(); game.mode = 'run'; draw3(S.run); save(RUN_KEY, S.run); leave('draft'); } else fight(); S.seal = false;
  }
  function daily(id = dayId()) {
    const r = rng(id * 7 + 13), realms = shuffle(REALMS, r), one = (realm, boss) => { const L = POOLS[realm].list.filter(v => !v.final && !!v.boss === boss && v.side !== (boss ? 'x' : 'p')); return { realm, title: (L[Math.floor(r() * L.length)] || POOLS[realm].list[0]).title }; };
    const B = POOLS[realms[3]].list.filter(v => !v.final && !v.boss && v.side !== 'e');
    return { id, no: dayNo(id), body: { realm: realms[3], title: B[Math.floor(r() * B.length)].title }, path: [one(realms[0], false), one(realms[1], false), one(realms[2], true)], rule: TWISTS[Math.floor(r() * TWISTS.length)].id };
  }
  function beginDaily() { const d = S.day; S.run = { mode: 'daily', len: 3, n: 1, hp: 100, boons: [], rule: d.rule, body: d.body, path: d.path, day: d.id, wins: 0, time: 0, parries: 0, score: 0, left: 0 }; fight(); }
  function beginGrudge(f) {
    const L = POOLS[f.realm].list.filter(v => !v.final && v.title !== f.title && v.side !== 'e'), last = S.run?.body && S.run.mode !== 'daily' ? S.run.body : null, v = L[Math.floor(Math.random() * L.length)];
    S.run = { mode: 'grudge', len: 1, n: 1, hp: 100, boons: [], body: S.run?.mode === 'grudge' && last ? last : { realm: f.realm, title: v.title }, path: [{ realm: f.realm, title: f.title }], foe: f, wins: 0, time: 0, parries: 0 }; fight();
  }
  function share() {
    const d = S.day || daily(), b = load(DAY_KEY, {})[d.id]; if (!b) return null; const q = b.best;
    return `LAST GRAIN ${T('GÜNÜN DÜELLOSU', 'DAILY DUEL')} #${d.no}\n${nm(twistOf(d.rule))}\n${'⚔️'.repeat(q.wins)}${'💀'.repeat(3 - q.wins)} ${q.wins}/3\n${q.score} ${T('puan', 'points')}, ${q.par} ${T('savuşturma', 'parries')}` + (b.first.score === q.score ? '\n' + T('İlk denemede', 'First attempt') : '');
  }

  // ---------- ekranlar ----------
  const { menu, panel, text, center, wrap, LT, ui } = K, GOLD = '#ffdf90', SOFT = '#f4e4c4', DIM = '#a8947c', RED = '#ff8a6a', GREEN = '#89ebbf';
  const lines = (s, n, x, y, c, max = 4, al) => { const L = wrap(LT(s), n).slice(0, max); L.forEach((l, i) => text(l, x, y + i * 11, 1, c, K.OUT, al)); return L.length * 11; };
  const heroName = b => { const v = find(b.realm, b.title); return K.incarnate(b.realm, v).name; };
  const names = new Map(), nameOf = b => { const k = b.realm + b.title; if (!names.has(k)) names.set(k, heroName(b)); return LT(names.get(k)); }, plural = (n, one) => n + ' ' + one + (n === 1 ? '' : one === one.toUpperCase() ? 'S' : 's');
  // kart zemini ve ışıklı figür
  // kartın arkasındaki noktalı ışık: binlerce nokta, bir kez çizilip saklanır
  const halos = {};
  function halo(col) {
    if (halos[col]) return halos[col]; const s = halos[col] = document.createElement('canvas'); s.width = 100; s.height = 70; const g = s.getContext('2d'); g.fillStyle = col;
    for (let j = -34; j < 36; j++) for (let i = -50 + (j & 1); i < 50; i += 2) if (Math.hypot(i / 1.3, j) < 32 + (j % 3)) g.fillRect(i + 50, j + 34, 1, 1);
    return s;
  }
  function card(x, y, w, h, onIt, pic) {
    panel(x, y, w, h); const c = K.ctx; c.fillStyle = onIt ? '#d8a040' : '#3a241c'; for (const [a, b, p, q] of [[x + 3, y + 3, w - 6, 1], [x + 3, y + h - 4, w - 6, 1], [x + 3, y + 3, 1, h - 6], [x + w - 4, y + 3, 1, h - 6]]) c.fillRect(a, b, p, q);
    if (!pic) return; const X = x + w / 2, Y = y + 48; 
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(halo(onIt ? '#6a3420' : '#341c1a'), X - 50, Y - 34, 100, 70); c.restore();
    c.save(); c.beginPath(); c.rect(x + 4, y + 4, w - 8, h - 8); c.clip(); c.imageSmoothingEnabled = false; if (!onIt) c.globalAlpha = .7; c.drawImage(pic, Math.round(X - pic.width / 2), y + 86 - pic.height); c.restore(); c.fillStyle = '#5a4030'; c.fillRect(x + 14, y + 86, w - 28, 1);
  }
  // yan yana kartlar arasında gezinme: sol/sağ, aşağıda ek seçenekler
  function pickNav(n, extra) {
    const N = ui.nav; if (N) { ui.nav = null; const s = S.sel; if (N[0]) S.sel = s < n ? (s + N[0] + n) % n : n + (s - n + N[0] + extra) % extra; else if (N[1] > 0 && s < n && extra) S.sel = n; else if (N[1] < 0 && s >= n) S.sel = 0; if (s !== S.sel) SFX.blip(); }
  }
  const clicked = (x, y, w, h, i) => { const m = ui.mouse; if (m.x < x || m.x >= x + w || m.y < y || m.y >= y + h) return false; if (m.moved && S.sel !== i) S.sel = i; if (!m.click) return false; m.click = false; S.sel = i; return true; };
  const enter = () => { if (S.t < 14 || !ui.enter) return false; ui.enter = false; SFX.ok(); return true; };
  const back = f => { if (ui.back) { ui.back = false; SFX.back(); f(); return true; } return false; };
  const home = () => { S.run = null; K.goHome(); };
  const veil = () => K.hiDraw(() => K.AT.backdrop(K.ctx));

  function drawHome() {
    const r = load(RUN_KEY, null), b = load(BEST_KEY, { n: 0, done: 0, runs: 0 }); veil(); panel(60, 32, 360, r ? 212 : 184); center(T('ÖLÜM YOLU', 'THE GAUNTLET'), 40, 4, GOLD);
    lines(T('On beş rakip, tek can. Yaraların seninle gelir. Her zaferden sonra bir nimet seçersin, bazılarının bedeli ağırdır.', 'Fifteen rivals, one life. Your wounds come with you. After every win you take a boon, and some of them cost dearly.'), 62, W / 2, 76, SOFT, 3, 'c');
    center(b.runs ? T(`EN İYİ ${b.n} / 15     ${b.runs} DENEME     ${b.done} KEZ TAMAMLANDI`, `BEST ${b.n} / 15     ${plural(b.runs, 'RUN')}     FINISHED ${plural(b.done, 'TIME')}`) : T('Henüz kimse yürümedi.', 'Nobody has walked it yet.'), 116, 1, '#e0b070');
    if (r) { center(nameOf(r.body) + '   -   ' + T('RAKİP', 'RIVAL') + ' ' + r.n + ' / 15   -   ' + T('CAN', 'HEALTH') + ' ' + r.hp, 134, 1, GREEN); center(r.boons.map(x => nm(BOONS[x])).join('   '), 147, 1, DIM); }
    menu('runhome', [...(r ? [{ label: T('KALDIĞIN YERDEN', 'CONTINUE'), act: () => { S.run = r; if (r.offer || r.fork) { K.demoEnd(); game.mode = 'run'; leave(r.offer ? 'draft' : 'fork'); } else fight(); } }] : []), { label: r ? T('YENİDEN BAŞLA', 'START OVER') : T('YOLA ÇIK', 'SET OUT'), act: () => newRun() }, ...(R.oath.seals() ? [{ label: T('MÜHÜRLE BAŞLA', 'START WITH A SEAL') + '  (' + R.oath.seals() + ')', act: () => newRun(true) }] : []), { label: T('GERİ', 'BACK'), act: home }], 150, r ? 164 : 140, 180, r ? 18 : 20, { back: home });
  }
  function drawBody() {
    S.t++; veil(); center(T('KİMİN BEDENİNDE', 'IN WHOSE BODY'), 14, 3, GOLD); center(T('Bu savaşçı yolun sonuna kadar senin.', 'This warrior is yours until the road ends.'), 38, 1, SOFT);
    pickNav(3, 0); let go = enter();
    S.pick.forEach((b, i) => { const x = 14 + i * 154, y = 54, o = S.sel === i; if (clicked(x, y, 144, 184, i)) go = true; card(x, y, 144, 184, o, K.figurine(b.realm, find(b.realm, b.title), 'idle')); const v = find(b.realm, b.title), st = v.spec.moves.stats;
      lines(nameOf(b), 20, x + 72, y + 92, o ? GOLD : DIM, 2, 'c'); text(b.title, x + 72, y + 116, 1, '#d8a878', K.OUT, 'c'); text(K.levelName(b.realm), x + 72, y + 128, 1, DIM, K.OUT, 'c');
      [[T('HASAR', 'DAMAGE'), st.dmg / 1.3], [T('HIZ', 'SPEED'), st.speed / 1.3], [T('ZIRH', 'ARMOUR'), (st.armor || 0) / .35]].forEach(([k, q], j) => { text(k, x + 12, y + 144 + j * 11, 1, SOFT); K.meter(x + 66, y + 145 + j * 11, 64, 4, Math.min(1, Math.max(.05, q)), j === 0 ? '#d8583a' : j === 1 ? '#62c598' : '#8aa0c0'); }); });
    center(T('SOL / SAĞ  SEÇ     ENTER  YOLA ÇIK     ESC  GERİ', 'LEFT / RIGHT  CHOOSE     ENTER  SET OUT     ESC  BACK'), 252, 1, GOLD); if (go) begin(S.pick[S.sel]); else back(() => { game.state = 'runhome'; });
  }
  function hpBar(r, y) { text(T('CAN', 'HEALTH') + ' ' + r.hp + (r.gain > 0 ? '  (+' + Math.round(r.gain) + ')' : ''), 14, y, 1, RED); K.meter(110, y + 1, 90, 4, r.hp / 100, '#c4302a'); for (let i = 1; i <= LENGTH; i++) { const x = 216 + i * 16, m = isMaster(i), c = K.ctx; c.fillStyle = '#0d0608'; c.fillRect(x - 1, y - 1, m ? 11 : 8, 9); c.fillStyle = i < r.n ? '#b83424' : i === r.n ? '#ffd34d' : r.path[i - 1].nem ? '#7a3a8a' : m ? '#6a4420' : '#3a2a2e'; c.fillRect(x, y, m ? 9 : 6, 7); } }
  function drawDraft() {
    const r = S.run; if (!r?.offer) { game.state = 'title'; return; } S.t++; veil(); const foe = r.path[r.n - 1];
    if (r.swap) {
      panel(100, 30, 280, 214); center(T('HANGİSİNİ BIRAKIYORSUN', 'WHICH ONE DO YOU GIVE UP'), 40, 2, GOLD); center(nm(BOONS[r.swap]) + ' ' + T('için yer aç.', 'needs a place.'), 60, 1, SOFT);
      const st = menu('swap', [...r.boons.map((id, i) => ({ label: nm(BOONS[id]), id, act: () => { r.boons[i] = r.swap; go(); } })), { label: T('VAZGEÇ', 'NEVER MIND'), act: () => { r.swap = null; S.t = 0; } }], 140, 78, 200, 17, { back: () => { r.swap = null; S.t = 0; } });
      const id = r.boons[st.sel]; if (id) lines(ds(BOONS[id]), 52, W / 2, 208, DIM, 3, 'c'); return;
    }
    center(T('BİR NİMET SEÇ', 'CHOOSE A BOON'), 10, 3, GOLD); if (r.ally) { text(r.helped ? T('YOLDAŞIN BORCUNU ÖDEDİ', 'YOUR COMPANION HAS PAID') : T('YOLDAŞIN HAZIR', 'COMPANION READY'), 14, 9, 1, r.helped ? DIM : '#97dfd1'); lines(nameOf(r.ally), 22, 14, 20, r.helped ? DIM : SOFT, 1); } hpBar(r, 34); const rest = Math.min(maxHp(r), r.hp + 25), extra = r.reroll > 0 ? 2 : 1; pickNav(r.offer.length, extra); let hit = enter();
    r.offer.forEach((id, i) => { const B = BOONS[id], x = 14 + i * 154, y = 50, o = S.sel === i; if (clicked(x, y, 144, 160, i)) hit = true; card(x, y, 144, 160, o, K.figurine(r.body.realm, find(r.body.realm, r.body.title), B.pose)); text(nm(B), x + 72, y + 92, 1, o ? GOLD : DIM, K.OUT, 'c'); const h = lines(ds(B), 30, x + 72, y + 105, o ? SOFT : DIM, 4, 'c'); if (B.c) lines(cs(B), 30, x + 72, y + 107 + Math.min(h, 33), o ? RED : '#8a5a4a', 2, 'c'); });
    [[rest > r.hp ? T('NİMET ALMA, DİNLEN  +', 'SKIP IT AND REST  +') + (rest - r.hp) + ' ' + T('CAN', 'HP') : T('NİMET ALMA, DEVAM ET', 'TAKE NONE, MOVE ON'), 14], [T('KARTLARI DEĞİŞTİR', 'DEAL NEW CARDS') + (r.reroll > 1 ? '  x' + r.reroll : ''), 245]].slice(0, extra).forEach(([s, x], k) => { const o = S.sel === 3 + k; if (clicked(x, 214, 221, 18, 3 + k)) hit = true; panel(x, 214, 221, 18); text(s, x + 110, 220, 1, o ? GOLD : DIM, K.OUT, 'c'); });
    center(T('SIRADAKİ', 'NEXT') + '   ' + nameOf(foe.decoy || foe) + '   -   ' + K.levelName((foe.decoy || foe).realm) + (foe.nem ? '   -   ' + T('HASMIN', 'YOUR NEMESIS') : isMaster(r.n) ? '   -   ' + T('USTA', 'MASTER') : ''), 240, 1, foe.nem ? '#d890ff' : isMaster(r.n) ? RED : SOFT);
    center(r.got ? T('KANLI YOLUN ÖDÜLÜ:  ', 'THE BLOODY ROAD PAYS:  ') + T(...PRIZE[r.got]) : r.boons.length ? r.boons.map(x => nm(BOONS[x])).join('   ') : T('Yön tuşlarıyla seç, Enter ile al.', 'Choose with the arrows, take with Enter.'), 254, 1, '#b89c78');
    function go() { r.swap = null; if (r.extra) { r.extra = 0; r.got = null; draw3(r); S.sel = 0; S.t = 0; save(RUN_KEY, r); return; } r.offer = null; onward(); }
    if (hit) { if (S.sel < 3) { const id = r.offer[S.sel]; if (r.boons.length >= MAX_BOONS) { r.swap = id; game.menus.swap = null; } else { r.boons.push(id); r.hp = Math.min(r.hp, maxHp(r)); SFX.play('perfect'); go(); } } else if (S.sel === 3) { r.hp = rest; go(); } else { r.reroll--; draw3(r); S.sel = 0; S.t = 0; save(RUN_KEY, r); } } else back(home);
  }
  function drawFork() {
    const r = S.run; if (!r?.fork) { game.state = 'title'; return; } S.t++; veil(); const roads = [r.path[r.n - 1], r.fork];
    center(T('YOL İKİYE AYRILIYOR', 'THE ROAD SPLITS'), 10, 3, GOLD); hpBar(r, 34); pickNav(2, 0); let hit = enter();
    roads.forEach((b, i) => {
      const x = 60 + i * 188, y = 52, o = S.sel === i, v = find(b.realm, b.title), c = i ? RED : GREEN; if (clicked(x, y, 172, 190, i)) hit = true; card(x, y, 172, 190, o, K.figurine(b.realm, v, i ? 'heavyW' : 'idle'));
      text(i ? T('KANLI YOL', 'THE BLOODY ROAD') : T('GÜVENLİ YOL', 'THE SAFE ROAD'), x + 86, y + 93, 1, o ? c : DIM, K.OUT, 'c'); lines(nameOf(b), 26, x + 86, y + 108, o ? GOLD : DIM, 1, 'c'); text(K.levelName(b.realm), x + 86, y + 121, 1, DIM, K.OUT, 'c');
      lines(i ? T('Bir diyar ustası. Tam canla gelir, zırhı ağırdır.', 'A realm master. Full health and heavy armour.') : T('Sıradaki rakip. Ödülü her zamanki gibi bir nimet.', 'The next rival. The usual boon for a win.'), 32, x + 86, y + 138, o ? SOFT : DIM, 2, 'c');
      text(i ? T('YENERSEN  ', 'WIN AND TAKE  ') + T(...PRIZE[b.blood]) : T('EK ÖDÜL YOK', 'NO EXTRA PRIZE'), x + 86, y + 170, 1, o ? i ? '#ffd34d' : SOFT : DIM, K.OUT, 'c');
    });
    center(T('SOL / SAĞ  SEÇ     ENTER  YÜRÜ     ESC  ANA MENÜ', 'LEFT / RIGHT  CHOOSE     ENTER  WALK ON     ESC  MAIN MENU'), 254, 1, GOLD);
    if (hit) { if (S.sel === 1) { r.path[r.n - 1] = r.fork; SFX.play('horn', { vol: .6 }); } r.fork = null; fight(); } else back(home);
  }
  function drawDaily() {
    S.day ||= daily(); const d = S.day, q = load(DAY_KEY, {})[d.id], R = twistOf(d.rule); veil(); panel(30, 14, 420, 244); center(T('GÜNÜN DÜELLOSU', 'DAILY DUEL') + '  ' + d.no, 22, 3, GOLD);
    [d.body, ...d.path].forEach((b, i) => { const x = 40 + i * 102; card(x, 46, 94, 121, !i, K.figurine(b.realm, find(b.realm, b.title), 'idle')); text(i ? T('RAKİP', 'RIVAL') + ' ' + i : T('SEN', 'YOU'), x + 47, 136, 1, i ? RED : GREEN, K.OUT, 'c'); lines(nameOf(b), 15, x + 47, 147, i ? SOFT : GOLD, 2, 'c'); });
    center(nm(R), 171, 1, RED); center(ds(R) + ' ' + cs(R), 183, 1, SOFT);
    center(q ? T(`İLK DENEME ${q.first.score}     EN İYİ ${q.best.score}`, `FIRST TRY ${q.first.score}     BEST ${q.best.score}`) : T('Herkese aynı rakipler. İstediğin kadar dene, ilk skorun ayrıca saklanır.', 'The same rivals for everyone. Try as often as you like, your first score is kept too.'), 196, 1, '#e0b070');
    menu('daily', [{ label: T('DÖVÜŞ', 'FIGHT'), act: beginDaily }, ...(q ? [{ label: S.copied ? T('KOPYALANDI', 'COPIED') : T('SONUCU KOPYALA', 'COPY RESULT'), act: () => { const s = share(); navigator.clipboard?.writeText(s).then(() => { S.copied = true; }, () => {}); } }] : []), { label: T('GERİ', 'BACK'), act: home }], 150, 208, 180, 16, { back: home });
  }
  function drawGrudge() {
    const L = nemeses(); if (!L.length) { home(); return; } veil(); panel(40, 20, 400, 228); center(T('HESAPLAŞMA', 'UNFINISHED BUSINESS'), 30, 3, GOLD); center(T('Seni yere serenler hâlâ ayakta.', 'The ones who put you down are still standing.'), 56, 1, SOFT);
    const st = menu('grudge', [...L.map(f => ({ label: f.name, act: () => beginGrudge(f) })), { label: T('GERİ', 'BACK'), act: home }], 52, 80, 190, 22, { back: home }), f = L[Math.min(st.sel, L.length - 1)], x = 256;
    card(x, 74, 172, 162, true, K.figurine(f.realm, find(f.realm, f.title), 'idle')); text(f.title, x + 86, 168, 1, '#d8a878', K.OUT, 'c'); text(K.levelName(f.realm), x + 86, 180, 1, DIM, K.OUT, 'c');
    text(T(`SENİ ${f.l} KEZ YENDİ`, `BEAT YOU ${plural(f.l, 'TIME')}`), x + 86, 196, 1, RED, K.OUT, 'c'); text(T(`SEN ONU ${f.w} KEZ`, `YOU BEAT THEM ${plural(f.w, 'TIME')}`), x + 86, 208, 1, GREEN, K.OUT, 'c'); text(T(`Son seferinde ${f.hp} canı kalmıştı.`, `Last time they had ${f.hp} health left.`), x + 86, 221, 1, SOFT, K.OUT, 'c');
  }
  // yenilginin sebebi: üç satır
  function drawWhy(y, w = 340) { const q = S.why; if (!q) return; panel(W / 2 - w / 2, y, w, 48); center(q.head, y + 7, 1, GOLD); center(q.fact, y + 20, 1, SOFT); center(q.tip, y + 33, 1, GREEN); }
  function drawEnd() {
    const r = S.run; if (!r) { home(); return; } S.t++; veil(); const foe = r.path[r.n - 1], g = r.mode === 'grudge', d = r.mode === 'daily', nem = foes()[foe.realm + ':' + foe.title];
    panel(50, 16, 380, 240); center(g ? r.won ? T('HESAP KAPANDI', 'SETTLED') : T('HESAP AÇIK', 'STILL OPEN') : d ? T('GÜNÜN DÜELLOSU', 'DAILY DUEL') : r.won ? T('YOL BİTTİ', 'THE ROAD ENDS') : T('YOL BURADA BİTTİ', 'THE ROAD STOPS HERE'), 26, 3, r.won ? '#ffd34d' : '#e23a2a');
    let y = 54; const row = (s, c = SOFT) => { center(s, y, 1, c); y += 13; };
    if (g) { row(r.won && !nem.l ? T(`${LT(nem.name)} yine yerde.`, `${LT(nem.name)} is down again.`) : r.won ? T(`${nem.l} yenilgiden sonra ${LT(nem.name)} yerde.`, `After ${plural(nem.l, 'defeat')}, ${LT(nem.name)} is down.`) : T(`${LT(nem.name)} hâlâ ayakta.`, `${LT(nem.name)} is still standing.`)); row(T('SEN', 'YOU') + ' ' + nem.w + '   -   ' + nem.l + ' ' + T('O', 'THEM'), '#e0b070'); }
    else {
      row(r.won ? T(`${r.len} rakibin hepsi yerde. Kalan can ${r.left}.`, `All ${r.len} rivals are down. ${r.left} health left.`) : T(`${r.wins} zafer. Seni durduran: ${nameOf(foe)}.`, `${plural(r.wins, 'win')}. Stopped by ${nameOf(foe)}.`));
      if (d) row(r.score + ' ' + T('PUAN', 'POINTS') + (r.record ? '   ' + T('EN İYİN', 'YOUR BEST') : ''), GOLD); else row(T(`${r.parries} SAVUŞTURMA`, `${r.parries} ${r.parries === 1 ? 'PARRY' : 'PARRIES'}`) + '     ' + Math.floor(r.time / 3600) + ':' + String(Math.floor(r.time / 60) % 60).padStart(2, '0') + (r.record ? '     ' + T('YENİ REKOR', 'NEW RECORD') : ''), r.record ? GOLD : '#e0b070');
      if (r.boons.length) row(r.boons.slice(0, 3).map(x => nm(BOONS[x])).join('   '), DIM); if (r.boons.length > 3) row(r.boons.slice(3).map(x => nm(BOONS[x])).join('   '), DIM);
    }
    if (!r.won) drawWhy(112);
    const again = g ? () => beginGrudge(r.foe) : d ? beginDaily : () => newRun(), rows = [{ label: g ? T('RÖVANŞ', 'REMATCH') : T('BİR DAHA', 'ONE MORE'), act: again }];
    if (g && r.won) rows.shift(); if (!g && !r.won && nem?.nem) rows.push({ label: T('HESAPLAŞ: ', 'SETTLE IT: ') + nameOf(foe), act: () => beginGrudge({ ...nem, realm: foe.realm, title: foe.title }) });
    if (d) rows.push({ label: S.copied ? T('KOPYALANDI', 'COPIED') : T('SONUCU KOPYALA', 'COPY RESULT'), act: () => navigator.clipboard?.writeText(share()).then(() => { S.copied = true; }, () => {}) });
    rows.push({ label: T('ANA MENÜ', 'MAIN MENU'), act: home }); if (S.t < 16) ui.enter = false; menu('runend', rows, 120, 172, 240, 19, { back: home });
  }
  function hud() { if (S.fresh && game.state !== 'fight') { panel(W / 2 - 130, 238, 260, 26); center(T(`SALONA GİRDİ     ${S.fresh.n} / ${R.hall.total()}`, `ENTERED THE HALL     ${S.fresh.n} / ${R.hall.total()}`), 243, 1, GOLD); center(S.fresh.name, 253, 1, SOFT); } if (!on() || !S.run) return; const r = S.run; if (r.mode === 'grudge') { center(T('HESAPLAŞMA', 'UNFINISHED BUSINESS'), 60, 1, '#d890ff'); return; } center(r.n + ' / ' + r.len + (r.rule ? '   ' + nm(twistOf(r.rule)) : ''), 60, 1, r.path[r.n - 1].nem ? '#d890ff' : '#e0b070'); }
  const SCREENS = { runhome: drawHome, runbody: drawBody, draft: drawDraft, fork: drawFork, daily: drawDaily, grudge: drawGrudge, runend: drawEnd };
  // ana menü satırları: hasım varsa en üstte
  function titleRows() {
    const L = nemeses(), r = load(RUN_KEY, null), open = s => () => { S.copied = false; game.menus[s] = null; S.day = daily(); game.state = s; };
    return [...(L.length ? [{ id: 'grudge', p: 0, label: T('HESAPLAŞMA', 'UNFINISHED BUSINESS'), info: LT(L[0].name) + T(` seni ${L[0].l} kez yendi. Son seferinde ${L[0].hp} canı kalmıştı.`, ` beat you ${plural(L[0].l, 'time')}. Last time they had ${L[0].hp} health left.`), act: open('grudge') }] : []),
      { id: 'runhome', p: 0, label: T('ÖLÜM YOLU', 'THE GAUNTLET'), info: r ? T(`Rakip ${r.n} / 15 seni bekliyor.`, `Rival ${r.n} of 15 is waiting.`) : T('On beş rakip, tek can, her zaferde bir nimet.', 'Fifteen rivals, one life, a boon for every win.'), act: open('runhome') },
      { id: 'daily', p: 0, label: T('GÜNÜN DÜELLOSU', 'DAILY DUEL'), info: T('Bugün herkes aynı üç rakiple dövüşüyor.', 'Today everyone fights the same three rivals.'), act: open('daily') }];
  }
  function test() {
    const A = daily(20261222), B = daily(20261222), ok = b => !!find(b.realm, b.title); let bad = 0;
    for (let i = 0; i < 60; i++) { const d = daily(20270101 + i); if (![d.body, ...d.path].every(ok) || !twistOf(d.rule)) bad++; }
    return { pass: JSON.stringify(A) === JSON.stringify(B) && !bad && recover(10, 100, 1) >= 25 && recover(10, 100, 5) >= 60 && recover(99, 100, 1) === 100 && Object.keys(BOONS).length === 18, detail: Object.keys(BOONS).length + ' nimet, ' + TWISTS.length + ' günlük kural' };
  }
  const R = { hall: null, oath: null, dayId, dayNo, veil, home, tally, S, on, deal, parryMs, parried, blocked, dodge, start, miss, duck, lock, frame, round, ko, next, drawWhy, hud, SCREENS, titleRows, test, begin, fight, daily, beginDaily, beginGrudge, nemeses, foeOf, share,
    rematch: () => { S.again = game.lastPair; }, again: () => { const p = S.again; S.again = null; return p; }, lost: () => !!S.why };
  return R;
}
