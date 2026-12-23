// Tarihi düellolar, dövüş okulları ve havuzlara eklenen yeni gerçek savaşçılar.
// Kişilerin hayatı ve sözleri js/heroes.js içinde; burada yalnız veri ve küçük kurallar var, çizim yok.
// KURAL: her düello gerçekten anlatılmış bir karşılaşmadır. Kaynağı tartışmalıysa truth metni bunu söyler.

const V = (title, base, weapon, o = {}) => ({ title, base, weapon, ...o });
// ---------- yeni savaşçılar: havuzların sonuna eklenir, var olan silah ve kafa çizimlerini kullanır ----------
export const EXTRA = {
  alley: [
    V('KÖMÜR HAMALI', 'brawler', 'fist', { body: 'bare', look: 'hair', pal: { cloth: '#d8ccb0', hair: '#2a1a12', skin: '#e0b090' }, stats: { armor: .14, speed: .94, dmg: 1.08 } }),
    V('BOĞUCU', 'brawler', 'fist', { body: 'bare', look: 'hair', pal: { cloth: '#1c2a4a', hair: '#3a2416', skin: '#e6b898' }, stats: { armor: .14, speed: .96, dmg: 1.06 } }),
    V('AMERİKALI', 'brawler', 'fist', { body: 'bare', look: 'hair', pal: { cloth: '#c8b48a', hair: '#0c0808', skin: '#5a3420' }, stats: { armor: .1, speed: 1.02, dmg: 1.12 } }),
  ],
  rome: [
    V('KOLEZYUM GLADYATÖRÜ', 'hoplite', 'hasta', { shield: 'parma', helm: 'thraex', body: 'bare', legs: 'greave', manica: true, pal: { shield: '#2a5a4a', crest: '#c8a040', metal: '#b88a50' } }),
    V('ROMA ASKERİ', 'murmillo', 'gladius', { shield: 'scutum', helm: 'hellas', body: 'tunic', legs: 'greave', manica: false, pal: { cloth: '#8a2a22', metal: '#b88a50', crest: '#e8e0d0', shield: '#8a2a22', skin: '#d09a72' }, stats: { speed: 1.04, armor: .16 } }),
    V('GALYALI DEV', 'viking', 'vsword', { shield: 'round', look: 'blond', body: 'bare', legs: 'trousers', cape: false, fur: false, pal: { cloth: '#3a6a4a', leg: '#a83a2a', wrap: '#d8b040', skin: '#e4b498', hair: '#c88a3a', beard: '#c88a3a', shield: '#2a5a8a', shield2: '#d8b040', gold: '#ffd060' }, stats: { dmg: 1.16, speed: .92, armor: .1 } }),
  ],
  egypt: [
    V('SÜRGÜN SARAYLI', 'medjay', 'dagger', { shield: 'none', look: 'wig', pal: { cloth: '#e8dcc0', skin: '#a8643e' }, stats: { speed: 1.2, armor: .14, dmg: 1.3 } }),
    V('RETENU YİĞİDİ', 'viking', 'axe', { shield: 'round', look: 'darkbeard', body: 'tunic', legs: 'greave', cape: false, fur: false, pal: { cloth: '#b8502a', skin: '#b87a50', hair: '#17100e', beard: '#17100e', metal: '#c89048', shield: '#c8a060' }, stats: { dmg: 1.14, speed: .92, armor: .12 } }),
  ],
  hellas: [
    V('PANKREASÇI', 'brawler', 'club', { shield: 'none', look: 'hair', body: 'bare', legs: 'greave', pal: { skin: '#c88a5a', hair: '#1a100a', cloth: '#d8c8a0' }, stats: { speed: 1.2, armor: 0 } }),
    V('MAKEDON ASKERİ', 'hoplite', 'dory', { shield: 'round', helm: 'hellas', pal: { metal: '#c8d0d8', cloth: '#5a2a7a', shield: '#d8a840', crest: '#5a2a7a' }, stats: { armor: .26, speed: .9 } }),
  ],
  north: [V('GEZGİN DÜELLOCU', 'viking', 'vsword', { shield: 'round', helm: 'wolf', body: 'tunic', fur: true, pal: { cloth: '#8a8478', skin: '#f0dcd0', hair: '#e8e0c8', shield: '#3a3a3a' }, stats: { dmg: 1.14, armor: .1 } })],
  japan: [
    V('GENJİ SAVAŞÇISI', 'samurai', 'katana', { helm: 'kabuto', pal: { lacquer: '#2a3a5a', lace: '#e8e4d8', cloth: '#2a3a5a' }, stats: { armor: .12 } }),
    V('HEİKE PRENSİ', 'samurai', 'katana', { helm: 'kabuto', pal: { lacquer: '#7aa06a', lace: '#d8f0c8', cloth: '#e8dcc0', gold: '#ffd880' }, stats: { speed: 1.14, armor: .06, dmg: .94 } }),
    V('MUSASHİ GÜÇLÜSÜ', 'samurai', 'katana', { helm: 'kabuto', pal: { lacquer: '#4a2a1a', lace: '#d8a040', cloth: '#3a4a2a' }, stats: { armor: .2, speed: .92, dmg: 1.12 } }),
    V('KAİ KAPLANI', 'samurai', 'katana', { helm: 'kabuto', cape: true, pal: { lacquer: '#7a1a1a', lace: '#f0e8d0', cloth: '#7a1a1a', gold: '#ffd060' }, stats: { armor: .22, speed: .9 } }),
  ],
  steppe: [
    V('MASSAGET KRALİÇESİ', 'keshig', 'sabre', { shield: 'round', look: 'braids', body: 'tunic', legs: 'trousers', pal: { hair: '#5a2a14', beard: null, cloth: '#a03a1a', metal: '#e0b050', shield: '#a03a1a' }, stats: { speed: 1.08 } }),
    V('KİEV PRENSİ', 'brawler', 'fist', { duel: true, look: 'darkbeard', body: 'tunic', legs: 'trousers', pal: { cloth: '#8a1a2a', gold: '#ffd060', hair: '#2a1a12', skin: '#d8a484' }, stats: { armor: .12 } }),
    V('KASOG BEYİ', 'brawler', 'fist', { duel: true, look: 'pehlivan', body: 'bare', legs: 'trousers', pal: { cloth: '#3a4a3a', hair: '#17100e', skin: '#c88e66' }, stats: { armor: .16, speed: .92, dmg: 1.12 } }),
  ],
  ottoman: [
    V('İNGİLİZ YÜZBAŞI', 'akinci', 'falchion', { shield: 'none', look: 'hair', body: 'mail', legs: 'trousers', pal: { cloth: '#6a4a2a', metal: '#9aa2ac', hair: '#7a4a24', beard: '#7a4a24', skin: '#e2b090' }, stats: { armor: .14, speed: 1.04 } }),
    V('KANATLI SİPAHİ', 'janissary', 'kilij', { shield: 'round', look: 'turban', cape: true, pal: { cloth: '#1e6a5a', cape: '#e8e0d0', shield: '#e8c050', metal: '#e8c050', gold: '#ffd060', skin: '#c8946a' }, stats: { armor: .14, dmg: 1.06 } }),
  ],
  boxing: [
    V('BOSTONLU', 'slugger', 'glove', { look: 'boxer', pal: { glove: '#5a3a22', cloth: '#2a6a3a', hair: '#1a1210', skin: '#e8b898' }, stats: { speed: .84, dmg: 1.26, armor: .12 } }),
    V('CENTİLMEN', 'outboxer', 'glove', { look: 'boxer', pal: { glove: '#6a4a2a', cloth: '#e8e4d8', hair: '#3a2414', skin: '#ecc4a4' }, stats: { speed: 1.26, dmg: .92 } }),
  ],
  tilt: [
    V('ORLÉANS BAKİRESİ', 'rider', 'longsword', { shield: 'heater', look: 'hair', pal: { cloth: '#f0ecdc', metal: '#d8dce4', hair: '#2a1a12', beard: null, shield: '#2a4a9a', gold: '#ffd060' }, stats: { speed: 1.08 } }),
    V('İSKOÇ KRALI', 'viking', 'axe', { shield: 'heater', helm: 'bascinet', body: 'mail', legs: 'mail', cape: false, fur: false, pal: { cloth: '#e8b830', metal: '#b8c0cc', shield: '#e8b830', shield2: '#c02a22', gold: '#ffd060' }, stats: { armor: .2, dmg: 1.12 } }),
    V('GENÇ ŞÖVALYE', 'rider', 'arming', { shield: 'heater', helm: 'greathelm', pal: { cloth: '#2a4a9a', shield: '#2a4a9a', metal: '#c8d0d8', gold: '#ffd060' }, stats: { speed: 1.04 } }),
    V('JARNAC BARONU', 'rider', 'arming', { shield: 'parma', look: 'hair', body: 'tunic', legs: 'trousers', cape: false, pal: { cloth: '#2a2430', metal: '#a8b0ba', hair: '#4a3020', beard: '#4a3020', shield: '#8a8f98' }, stats: { speed: 1.14, armor: .06 } }),
    V('SARAY DÜELLOCUSU', 'marshal', 'arming', { shield: 'parma', look: 'hair', body: 'tunic', legs: 'trousers', cape: false, pal: { cloth: '#d8d0c0', metal: '#a8b0ba', hair: '#1a1210', beard: '#1a1210', shield: '#8a8f98' }, stats: { dmg: 1.14, armor: .1 } }),
  ],
};
export function addDuelists(POOLS) { for (const [id, list] of Object.entries(EXTRA)) for (const v of list) if (!POOLS[id].list.some(x => x.title === v.title)) POOLS[id].list.push(v); }

// ---------- dövüş okulları ----------
// stats: çarpan (armor toplanır). light / heavy: hamle değerlerine çarpan. perk: kariyerdeki yeteneklerden biri.
// ai: rakip bu okuldaysa ne sıklıkla (p) hangi huyu gösterir. fist: yalnız silahsız diyarlarda geçerli.
export const SCHOOLS = {
  niten: { name: 'NİTEN İCHİ-RYU', en: 'NITEN ICHI-RYU', who: 'MUSASHİ', note: ['Ritmi bozar. Hafif saldırılar daha çabuk, zincir penceresi geniş.', 'Breaks the rhythm. Faster light attacks and a wider combo window.'], light: { wind: .8, rec: .88 }, stats: { dmg: .96 }, perk: 'USTA ZİNCİR', ai: { p: .4, mode: 'light' } },
  ganryu: { name: 'GANRYU', who: 'KOJİRO', note: ['Kırlangıç kesiği: ağır saldırı uzağa erişir ve çabuk toparlanır.', 'The swallow cut: heavy attacks reach far and recover fast.'], heavy: { lunge: 1.45, rec: .7, wind: .92 }, stats: { armor: -.03 }, ai: { p: .4, mode: 'heavy' } },
  shinkage: { name: 'YAGYU SHİNKAGE-RYU', en: 'YAGYU SHINKAGE-RYU', who: 'YAGYU', note: ['Bekler ve karşılar. Daha hafif vurur, sersemlemesi yarıya iner.', 'Waits and answers. Hits lighter, but is stunned for half as long.'], light: { wind: .88 }, stats: { dmg: .94, regen: 1.15 }, perk: 'YIKILMAZ', ai: { p: .45, mode: 'guard' } },
  shinto: { name: 'KASHİMA SHİNTO-RYU', en: 'KASHIMA SHINTO-RYU', who: 'BOKUDEN', note: ['Tek ve kesin darbe. Ağır saldırı çok sert, hafif saldırı yavaş.', 'One decisive blow. Very hard heavies, slower lights.'], heavy: { dmg: 1.22, wind: 1.06 }, light: { wind: 1.1 }, ai: { p: .35, mode: 'heavy' } },
  muto: { name: 'MUTO-RYU', who: 'TESSHU', note: ['Kılıçsız kılıç. Saldırılar az yorar, soluk çabuk döner.', 'The sword of no sword. Attacks cost less and breath returns fast.'], light: { cost: .75 }, heavy: { cost: .8 }, stats: { regen: 1.2, dmg: .95 }, ai: { p: .25, mode: 'approachAtk' } },
  tennen: { name: 'TENNEN RİSHİN-RYU', en: 'TENNEN RISHIN-RYU', who: 'HİJİKATA', note: ['Sokak savaşı için. Sert basar, geri itmez, peşini bırakmaz.', 'Made for street fighting. Presses hard and stays on you.'], light: { lunge: 1.4, kb: .7, dmg: 1.06 }, stats: { speed: 1.04, armor: -.03 }, ai: { p: .45, mode: 'approachAtk' } },
  hokushin: { name: 'HOKUSHİN İTTO-RYU', en: 'HOKUSHIN ITTO-RYU', who: 'RYOMA', note: ['Uçtan dürter. İlk hamle hızlı ve uzun.', 'Works from the tip. The first move is quick and long.'], light: { wind: .86, lunge: 1.25, dmg: .95 }, ai: { p: .35, mode: 'light' } },
  armizare: { name: 'ARMİZZARE', en: 'ARMIZARE', who: 'FIORE', note: ['Zırhın boşluğunu arar. Kalkanı yorar, zırhlıya karşı güçlüdür.', 'Finds the gaps in armour. Wears down shields.'], light: { gdmg: 1.5 }, heavy: { gdmg: 1.4, rec: .9 }, stats: { speed: .98 }, perk: 'KALKAN KIRAN', ai: { p: .3, mode: 'heavy' } },
  silver: { name: 'GERÇEK DÖVÜŞ', en: 'TRUE FIGHT', who: 'SILVER', note: ['Önce kendini koru. Az zarar görür, az zarar verir.', 'Guard yourself first. Takes less, deals less.'], stats: { armor: .08, dmg: .93 }, light: { rec: .85 }, ai: { p: .45, mode: 'guard' } },
  french: { name: 'FRANSIZ OKULU', en: 'FRENCH SCHOOL', who: 'SAINT-GEORGES', note: ['Hafif ayak, uzun hamle. Hızlı ama narin.', 'Light feet and a long lunge. Fast but fragile.'], light: { lunge: 1.5, wind: .84, dmg: .92 }, stats: { speed: 1.08, armor: -.05 }, perk: 'RÜZGÂR', ai: { p: .4, mode: 'approachAtk' } },
  ludus: { name: 'LUDUS', who: 'SPARTAKÜS', note: ['Kalabalık için dövüşür. Yorulmaz, kanasa da sürdürür.', 'Fights for the crowd. Tires slowly and shrugs off bleeding.'], stats: { regen: 1.18 }, light: { cost: .88 }, perk: 'DEMİR DERİ', ai: { p: .2, mode: 'light' } },
  phalanx: { name: 'FALANKS', en: 'PHALANX', who: 'LEONİDAS', note: ['Yerinden kıpırdamaz. Zırhı kalın, adımı ağır.', 'Does not give ground. Thick armour, heavy step.'], stats: { armor: .07, speed: .94 }, light: { kb: 1.35 }, ai: { p: .4, mode: 'guard' } },
  pankration: { name: 'PANKREAS', en: 'PANKRATION', who: 'DİOKSİPPOS', note: ['Silahı atlatır, içeri girer, yere serer.', 'Slips the weapon, steps in and throws.'], heavy: { knock: true, lunge: 1.5, dmg: .9, wind: .9 }, stats: { speed: 1.06 }, ai: { p: .45, mode: 'approachAtk' } },
  holmgang: { name: 'HOLMGANG', who: 'EGİL', note: ['Ada düellosu. Kalkan kırar, geri adım atmaz.', 'The island duel. Breaks shields and never steps back.'], light: { gdmg: 1.5, kb: 1.2 }, heavy: { gdmg: 1.4 }, stats: { armor: .03, speed: .97 }, perk: 'KALKAN KIRAN', ai: { p: .4, mode: 'approachAtk' } },
  tahtib: { name: 'TAHTİB', en: 'TAHTIB', who: 'SAHURE', note: ['Mısır\'ın sopa sanatı. Başa uzanır, hafif saldırılar uzun ve çabuk.', 'The Egyptian art of the stick. Reaches for the head with long, quick light attacks.'], light: { lunge: 1.3, wind: .86, dmg: .94 }, stats: { speed: 1.03 }, ai: { p: .35, mode: 'light' } },
  matrak: { name: 'MATRAK', who: 'NASUH', note: ['Matrakçı Nasuh\'un oyunu. Kalkan ve sopa birlikte çalışır, az yorar.', 'The game of Matrakçı Nasuh. Shield and stick work as one and tire you little.'], light: { cost: .82, rec: .88 }, stats: { armor: .04, dmg: .95 }, ai: { p: .4, mode: 'guard' } },
  zettel: { name: 'LİECHTENAUER', en: 'LIECHTENAUER', who: 'LİECHTENAUER', note: ['Alman uzun kılıcı. Önce sen vur: ağır saldırı erken çıkar.', 'The German longsword. Strike first: heavy attacks come out early.'], heavy: { wind: .82, lunge: 1.15 }, light: { rec: .94 }, stats: { armor: -.02 }, ai: { p: .4, mode: 'heavy' } },
  tourney: { name: 'TURNUVA', en: 'TOURNEY', who: 'KRAL RENÉ', note: ['Kör kılıç ve topuz. Kesmez ama ezer: iter, kalkanı yorar.', 'Blunt sword and mace. Made to batter: pushes back and wears down shields.'], light: { kb: 1.3, gdmg: 1.35 }, heavy: { kb: 1.25, gdmg: 1.3 }, stats: { armor: .03, speed: .97 }, ai: { p: .35, mode: 'approachAtk' } },
  steppe: { name: 'BOZKIR AKINI', en: 'STEPPE RAID', who: 'CEBE', note: ['Vurur, çekilir, yeniden gelir.', 'Strikes, draws back and comes again.'], light: { rec: .8, dmg: .94 }, stats: { speed: 1.07 }, perk: 'RÜZGÂR', ai: { p: .4, mode: 'retreat' } },
  boarding: { name: 'BORDA', en: 'BOARDING', who: 'KARASAKAL', note: ['Dar güvertede kaba kuvvet. Sert vurur, çok yorulur.', 'Brute force on a crowded deck. Hits hard, tires fast.'], light: { dmg: 1.12, cost: 1.15 }, heavy: { dmg: 1.12, cost: 1.15 }, ai: { p: .4, mode: 'light' } },
  pehlivan: { name: 'PEHLİVAN', en: 'PEHLIVAN', who: 'KOCA YUSUF', fist: true, note: ['Er meydanının gücü. Ağır darbe yere serer.', 'The strength of the wrestling field. Heavy blows put men down.'], heavy: { knock: true, kb: 1.3, wind: 1.05 }, stats: { armor: .06, speed: .95 }, ai: { p: .3, mode: 'heavy' } },
  bareknuckle: { name: 'ÇIPLAK YUMRUK', en: 'BARE KNUCKLE', who: 'CRIBB', fist: true, note: ['Otuz raundluk dayanıklılık. Sersemlemesi yarıya iner.', 'Built for thirty rounds. Stunned for half as long.'], stats: { armor: .05, regen: 1.12, speed: .97 }, perk: 'YIKILMAZ', ai: { p: .3, mode: 'approachAtk' } },
  science: { name: 'BİLİMSEL BOKS', en: 'SCIENTIFIC BOXING', who: 'CORBETT', fist: true, note: ['Vur ve orada olma. Hızlı direkt, ucuz kaçış.', 'Hit and be gone. Quick jabs and cheap dodges.'], light: { wind: .78, rec: .85, dmg: .9 }, stats: { speed: 1.06 }, perk: 'RÜZGÂR', ai: { p: .35, mode: 'retreat' } },
  roll: { name: 'DEMPSEY SALLANIŞI', en: 'DEMPSEY ROLL', who: 'DEMPSEY', fist: true, note: ['Sallanarak içeri girer, zincirle vurur.', 'Weaves inside and strings punches together.'], light: { lunge: 1.4, cost: .85 }, stats: { armor: -.03, dmg: 1.05 }, perk: 'USTA ZİNCİR', ai: { p: .5, mode: 'approachAtk' } },
};
const MEMBERS = {
  alley: { 'LİMAN HAMALI': 'pehlivan', 'KABADAYI': 'pehlivan', 'KÖMÜR HAMALI': 'bareknuckle', 'AMERİKALI': 'bareknuckle', 'ÇETE BAŞI': 'bareknuckle' },
  rome: { 'THRAEX': 'ludus', 'SECUTOR': 'ludus', 'HOPLOMACHUS': 'ludus', 'KOLEZYUM GLADYATÖRÜ': 'ludus', 'MURMILLO': 'ludus' },
  hellas: { 'SPARTALI': 'phalanx', 'KRAL MUHAFIZI': 'phalanx', 'HOPLİT': 'phalanx', 'MAKEDON ASKERİ': 'phalanx', 'PANKREASÇI': 'pankration' },
  north: { 'BERSERKER': 'holmgang', 'GEZGİN DÜELLOCU': 'holmgang' },
  boxing: { 'AĞIR SIKLET': 'roll', 'CENTİLMEN': 'science', 'SOLAK': 'science', 'BOSTONLU': 'bareknuckle', 'DÜNYA ŞAMPİYONU': 'science' },
  japan: { 'RONİN': 'niten', 'ODAÇİ USTASI': 'ganryu' },
  egypt: { 'TAPINAK MUHAFIZI': 'tahtib', 'MEDJAY': 'tahtib' },
  ottoman: { 'YENİÇERİ': 'matrak', 'AKINCI': 'matrak', 'YENİÇERİ AĞASI': 'matrak' },
  teuton: { 'TÖTON ŞÖVALYESİ': 'zettel', 'TEBERLİ PİYADE': 'zettel', 'BÜYÜK USTA': 'zettel' },
  tilt: { 'TURNUVA ŞAMPİYONU': 'tourney', 'MAVİ ŞÖVALYE': 'tourney', 'KIZIL MAREŞAL': 'tourney', 'YEŞİL ŞÖVALYE': 'zettel' },
  steppe: { 'MERGEN': 'steppe', 'MIZRAKLI': 'steppe', 'MASSAGET KRALİÇESİ': 'steppe' },
  pirate: { 'KORSAN': 'boarding', 'KORSAN KAPTAN': 'boarding', 'TOPÇU': 'boarding', 'KADIN KORSAN': 'boarding' },
  ninja: { 'RONİN AVCISI': 'tennen', 'GECE SAMURAYI': 'hokushin' },
  plasma: { 'IŞIK ŞÖVALYESİ': 'shinkage', 'SÜRGÜN': 'shinkage', 'MOR USTA': 'muto', 'KIZIL LORD': 'shinto' },
  cyber: { 'KROM SAMURAY': 'french', 'ŞİRKET AJANI': 'french', 'GLITCH': 'french', 'SOKAK SAMURAYI': 'silver', 'ŞİRKET CELLADI': 'armizare' },
};
export const schoolOf = (realm, title) => MEMBERS[realm]?.[title] || null;
export const fistRealm = r => r === 'alley' || r === 'boxing';
export const schoolName = id => SCHOOLS[id]?.name || 'YOK';

const mulMove = (m, k) => {
  if (!m || !k) return m; const o = { ...m };
  for (const [f, x] of Object.entries(k)) if (f === 'knock') o.knock = true; else if (typeof o[f] === 'number') o[f] = f === 'wind' ? Math.max(3, Math.round(o[f] * x)) : f === 'rec' ? Math.max(6, Math.round(o[f] * x)) : o[f] * x;
  return o;
};
// FS.flavor çıktısının kopyasına okulu uygular; makeCombos bundan sonra kurulmalı
export function applySchool(M, id) {
  const S = SCHOOLS[id]; if (!S) return M;
  const stats = { ...M.stats };
  for (const [k, x] of Object.entries(S.stats || {})) stats[k] = k === 'armor' ? Math.max(0, (stats.armor || 0) + x) : (stats[k] ?? 1) * x;
  return { ...M, stats, light: M.light.map(m => mulMove(m, S.light)), heavy: mulMove(M.heavy, S.heavy), school: id };
}
export const schoolPerks = id => new Set(SCHOOLS[id]?.perk ? [SCHOOLS[id].perk] : []);
// yapay zekâ yeni bir karar verirken okulunun huyuna döner; menzil dışındaysa ya da nefesi yoksa karışmaz
export function temper(F, mode, dist, reach) {
  const a = SCHOOLS[F.moves?.school]?.ai; if (!a || F.st < 30 || Math.random() > a.p) return mode;
  if (a.mode === 'approachAtk') return dist < reach + 60 ? 'approachAtk' : mode;
  if (a.mode === 'retreat') return dist < reach ? 'retreat' : mode;
  return dist <= reach + 4 ? a.mode : mode;
}
// kariyer: yenilen ustanın okulu öğrenilir. Yeni öğrenildiyse adı döner.
export function learnSchool(c, realm, title) {
  const id = schoolOf(realm, title); if (!id) return null;
  c.schools ||= []; if (c.schools.includes(id)) return null;
  c.schools.push(id); const slot = SCHOOLS[id].fist ? 'fistSchool' : 'school'; c[slot] ||= id; return id;
}
export const careerSchool = (c, realm) => fistRealm(realm) ? c.fistSchool : c.school;
export function cycleSchool(c, fist, d) {
  const l = [null, ...(c.schools || []).filter(s => !!SCHOOLS[s].fist === fist)], k = fist ? 'fistSchool' : 'school';
  c[k] = l[(l.indexOf(c[k] || null) + d + l.length) % l.length];
}

// ---------- tarihi düellolar ----------
// Havuz kaydında duel: true olan savaşçı yalnız düelloda çıkar (POOLS[realm].duel), rastgele rakip olmaz.
// noBow: bozkırda yay kapalı, silahsız güreş.
// foot: turnuva diyarında at sırtında geçiş oynanmaz, düello yaya başlar.
// a / b: havuzdaki unvanlar, won: tarihte kazanan ('a', 'b' ya da null). rule: yeşil satırda yazan özel kural.
// mod: iki tarafın stat çarpanları (armor toplanır). wx: hava. ring: taş çemberin yarıçapı. touch: her temiz vuruşun en az götürdüğü can.
// open: ilk turda başlangıç durumu ({ slow, bleed }).
export const DUELS = [
  { id: 'dioxippus', names: ['DİOKSİPPOS - KORAGOS', 'DIOXIPPUS - CORAGUS'], realm: 'hellas', year: ['MÖ 326', '326 BC'], place: ['PENCAP, İSKENDER\'İN ORDUGÂHI', 'PUNJAB, ALEXANDER\'S CAMP'], a: 'PANKREASÇI', b: 'MAKEDON ASKERİ', won: 'a', mod: { a: { speed: 1.08 }, b: { armor: .06 } },
    rule: ['Biri çıplak ve sopalı, öteki baştan ayağa zırhlı.', 'One man naked with a club, the other in full armour.'],
    intro: ['Koragos Dioksippos\'a meydan okudu. Pahalı zırhı, ciriti, mızrağı ve kılıcıyla geldi. Dioksippos yağlı bedeniyle ve bir sopayla çıktı.', 'Coragus challenged Dioxippus and came in costly armour with javelin, lance and sword. Dioxippus walked out oiled and naked, carrying a club.'],
    truth: ['Dioksippos ciritten sıyrıldı, mızrağı sopasıyla parçaladı, kılıcına davranan Koragos\'u yere yıkıp ayağını boynuna koydu. Sonra çadırına altın bir kadeh saklayıp ona hırsız dediler. İskender\'e bir mektup yazdı ve kılıcının üstüne düştü.', 'Dioxippus slipped the javelin, smashed the lance with his club, threw Coragus as he reached for his sword and set a foot on his neck. Later a golden cup was hidden to brand him a thief. He wrote to Alexander and fell on his sword.'] },
  { id: 'priscus', names: ['VERUS - PRISCUS', 'VERUS - PRISCUS'], realm: 'rome', year: ['MS 80', 'AD 80'], place: ['KOLEZYUM\'UN AÇILIŞI', 'THE OPENING OF THE COLOSSEUM'], a: 'HOPLOMACHUS', b: 'KOLEZYUM GLADYATÖRÜ', won: null, mod: { a: { armor: .16, regen: 1.35 }, b: { armor: .16, regen: 1.35 } },
    rule: ['İkisi de çok dayanıklı ve çabuk toparlanır.', 'Both are very tough and recover fast.'],
    intro: ['Kolezyum yeni açılmıştı. Verus ile Priscus o kadar denk dövüştü ki şair Martialis onlar için bir şiir yazdı.', 'The Colosseum had just opened. Verus and Priscus were so evenly matched that the poet Martial wrote them a poem.'],
    truth: ['Kimse kaybetmedi. Denk dövüştüler, denk pes ettiler. İmparator Titus ikisine de tahta kılıç ve zafer dalı gönderdi. Tahta kılıç özgürlük demekti.', 'Nobody lost. Equal they fought, equal they yielded. The emperor Titus sent wooden swords and palms to both. The wooden sword meant freedom.'] },
  { id: 'ljot', names: ['EGİL - LJOT', 'EGIL - LJOT'], realm: 'north', year: ['10. YÜZYIL', '10TH CENTURY'], place: ['NORVEÇ, DÜELLO ÇEMBERİ', 'NORWAY, THE DUELLING RING'], a: 'BERSERKER', b: 'GEZGİN DÜELLOCU', won: 'a', ring: 104, mod: { b: { dmg: 1.06 } },
    rule: ['Taş çemberden çıkan korkak sayılır ve nefesi tükenir.', 'Step outside the ring of stones and you are called a coward and lose your breath.'],
    intro: ['Solgun Ljot insanları düelloya zorlayıp mallarını alarak yaşıyordu. Bu kez karşısına genç rakibinin yerine Egil çıktı ve ona bir şiirle cevap verdi.', 'Ljot the Pale lived by forcing men into duels and taking what they owned. This time Egil stood in for the young man he had challenged, and answered him in verse.'],
    truth: ['Ljot ilk bölümde çemberin dışına kadar geriledi ve dinlenmek istedi. İkincide Egil\'in darbesi dizinin üstüne indi ve bacağını kopardı. Ljot oracıkta öldü. Bunu saga böyle anlatır.', 'Ljot was driven outside the stones and asked for a rest. In the second bout Egil\'s blow landed above the knee and took off his leg. Ljot soon died. So the saga tells it.'] },
  { id: 'atsumori', names: ['KUMAGAİ - ATSUMORİ', 'KUMAGAI - ATSUMORI'], realm: 'japan', year: ['1184', '1184'], place: ['ICHİ-NO-TANİ KIYISI', 'THE SHORE AT ICHI-NO-TANI'], a: 'GENJİ SAVAŞÇISI', b: 'HEİKE PRENSİ', won: 'a', wx: 'clear', mod: { b: { speed: 1.06 } },
    rule: ['Genç prens hızlı ama zırhı ince.', 'The young prince is fast, but his armour is thin.'],
    intro: ['Heike gemilerine kaçarken Kumagai kıyıda güzel zırhlı bir atlı gördü ve onu dönmeye çağırdı. Atlı döndü. Miğferi açılınca yüzü bir çocuğun yüzüydü.', 'As the Heike fled to their ships, Kumagai saw a rider in fine armour and called him back. The rider turned. Under the helmet was the face of a boy.'],
    truth: ['Kumagai onu bırakmak istedi ama kendi askerleri yaklaşıyordu. Ağlayarak öldürdü. Belinde bir flüt buldu: sabah surların içinden gelen müziği çalan oydu. Kumagai daha sonra kılıcı bırakıp keşiş oldu.', 'Kumagai wanted to spare him, but his own side was closing in. He killed the boy in tears and found a flute at his waist: the music heard from the walls that morning. Kumagai later gave up the sword and became a monk.'] },
  { id: 'carrouges', names: ['CARROUGES - LE GRIS', 'CARROUGES - LE GRIS'], realm: 'tilt', year: ['1386', '1386'], place: ['PARİS, SAINT-MARTİN', 'PARIS, SAINT-MARTIN'], a: 'TURNUVA ŞAMPİYONU', b: 'MAVİ ŞÖVALYE', won: 'a', open: { a: { slow: 420, bleed: 160 } }, mod: { a: { dmg: 1.08 } },
    rule: ['Carrouges ilk tura uyluğundan yaralı başlar.', 'Carrouges starts the first round wounded in the thigh.'],
    intro: ['Marguerite de Carrouges, Jacques Le Gris\'i kendisine tecavüz etmekle suçladı. Mahkeme kararı kılıca bıraktı. Kocası yenilirse Marguerite de yakılacaktı.', 'Marguerite de Carrouges accused Jacques Le Gris of rape. The court left the verdict to the sword. If her husband lost, she would burn.'],
    truth: ['Carrouges uyluğundan yaralandı ama Le Gris\'i yere yıkıp kılıcını gövdesine sapladı. Sonra seyircilere görevini yapıp yapmadığını sordu. Yaptın, dediler.', 'Carrouges was wounded in the thigh, yet he threw Le Gris down and ran him through. Then he asked the crowd if he had done his duty. They answered that he had.'] },
  { id: 'kawanakajima', names: ['KENSHİN - SHİNGEN', 'KENSHIN - SHINGEN'], realm: 'japan', year: ['1561', '1561'], place: ['KAWANAKAJİMA', 'KAWANAKAJIMA'], a: 'DAİMYO KILICI', b: 'KAİ KAPLANI', won: null, wx: 'fog', mod: { a: { speed: 1.1, armor: -.04 }, b: { armor: .08, speed: .94, regen: 1.2 } },
    rule: ['Sis var. Kenshin hızlı, Shingen yerinden kıpırdamıyor.', 'There is fog. Kenshin is quick, Shingen does not budge.'],
    intro: ['Anlatıya göre Kenshin savaşın ortasında karargâha kadar daldı ve kılıcını Shingen\'e indirdi.', 'As the tale goes, Kenshin broke through to the enemy headquarters and brought his sword down on Shingen.'],
    truth: ['Shingen\'in darbeyi demir savaş yelpazesiyle karşıladığı söylenir. İkisi de sağ kaldı. Tarihçiler bu sahneye renkli bir efsane olarak bakar. Savaşın kendisi ve ağır kayıplar gerçektir.', 'Shingen is said to have caught the blow on his iron war fan. Both lived. Historians treat the scene as a colourful legend. The battle itself and its heavy losses were real.'] },
  { id: 'ganryujima', names: ['MUSASHİ - KOJİRO', 'MUSASHI - KOJIRO'], realm: 'japan', year: ['1612', '1612'], place: ['GANRYUJİMA ADASI', 'GANRYUJIMA ISLAND'], a: 'RONİN', b: 'ODAÇİ USTASI', won: 'a', touch: 34, wx: 'clear', mod: {},
    rule: ['Üç temiz vuruş turu bitirir.', 'Three clean hits end the round.'],
    intro: ['Kojiro\'nun kılıcı o kadar uzundu ki ona çamaşır sırığı derlerdi. Musashi adaya geç geldi. Çoğu anlatıda elinde kürekten yontulmuş bir tahta kılıç vardır.', 'Kojiro\'s sword was so long they called it the laundry pole. Musashi came late. In most versions he carried a wooden sword carved from an oar.'],
    truth: ['Musashi kazandı. Gecikmesi hile miydi yoksa gelgit mi, bilinmiyor. Bir kayıt adaya gizlice öğrencilerini getirdiğini yazar. Ada bugün yenilenin okulunun adını taşıyor.', 'Musashi won. Whether he was late by design or because of the tide is not known. One account says he brought followers in secret. The island is named after the loser\'s school.'] },
  { id: 'ocracoke', names: ['MAYNARD - KARASAKAL', 'MAYNARD - BLACKBEARD'], realm: 'pirate', year: ['1718', '1718'], place: ['OCRACOKE KÖRFEZİ', 'OCRACOKE INLET'], a: 'DONANMA SUBAYI', b: 'KORSAN KAPTAN', won: 'a', mod: { a: { speed: 1.08 }, b: { armor: .16, dmg: 1.08, speed: .94 } }, open: { b: { bleed: 700 } },
    rule: ['Karasakal yaralı ama devrilmiyor.', 'Blackbeard is wounded, but he will not fall.'],
    intro: ['Teğmen Maynard adamlarını ambara saklayıp güverteyi boş gösterdi. Karasakal gemiye atladı ve ikisi yüz yüze geldi.', 'Lieutenant Maynard hid his men below and let the deck look empty. Blackbeard jumped aboard and the two came face to face.'],
    truth: ['Johnson\'a göre Karasakal beş kurşun ve yirmi kadar kılıç yarasıyla ancak düştü. Maynard başını kesip geminin ucuna astırdı.', 'By Johnson\'s account Blackbeard fell only after five gunshots and some twenty cuts. Maynard hung his head from the bowsprit.'] },
  { id: 'carlton', names: ['D\'ÉON - SAINT-GEORGES', 'D\'EON - SAINT-GEORGES'], realm: 'cyber', year: ['1787', '1787'], place: ['LONDRA, CARLTON HOUSE', 'LONDON, CARLTON HOUSE'], a: 'ŞİRKET AJANI', b: 'KROM SAMURAY', won: 'a', touch: 25, mod: { a: { speed: .97 }, b: { speed: 1.04 } },
    rule: ['Dört dokunuş turu bitirir. ARES sahneyi geleceğe taşıdı.', 'Four touches take the round. ARES moved the scene to the future.'],
    intro: ['Galler Prensi\'nin önünde bir eskrim gösterisi. Saint-Georges Avrupa\'nın en ünlü kılıcıydı. Karşısına elli dokuz yaşındaki d\'Éon üç kat etekle çıktı.', 'A fencing match before the Prince of Wales. Saint-Georges was the most famous blade in Europe. D\'Éon, aged fifty-nine, faced him in three petticoats.'],
    truth: ['D\'Éon kazandı. Dönemin yazdığına göre Saint-Georges dokunuşu açıkça kabul etti ve savuşturmak için elinden geleni yaptığını söyledi. Bu bir gösteriydi, kimse ölmedi.', 'D\'Éon came out ahead. A period account says Saint-Georges openly granted the touch and said he had done all he could to ward it off. It was an exhibition and nobody died.'] },
  { id: 'cribb', names: ['CRIBB - MOLINEAUX', 'CRIBB - MOLINEAUX'], realm: 'alley', year: ['1810', '1810'], place: ['COPTHORNE, YAĞMUR ALTINDA', 'COPTHORNE, IN THE RAIN'], a: 'KÖMÜR HAMALI', b: 'AMERİKALI', won: 'a', wx: 'rain', mod: { a: { armor: .06 }, b: { armor: .04, dmg: 1.05 } },
    rule: ['Yağmur yağıyor, zemin kaygan. İkisi de kolay düşmez.', 'It is raining and the ground is slick. Neither goes down easily.'],
    intro: ['İngiltere şampiyonu Tom Cribb\'in karşısına Amerika\'dan gelen siyah bir boksör çıktı. Eldiven yoktu. Yağmur bütün gün dinmedi.', 'A Black boxer from America stood up to Tom Cribb, champion of England. There were no gloves. It rained all day.'],
    truth: ['Molineaux kazanmak üzereyken kalabalık ringe girdi ve elini yaraladı. Cribb\'in çizgiye vaktinde dönüp dönmediği hâlâ tartışılır. Otuzdan fazla raundun sonunda Molineaux devam edemedi. Kayıtlar Cribb\'i galip yazar.', 'With Molineaux on top, the crowd broke into the ring and hurt his hand. Whether Cribb came back to the line in time is still argued. After more than thirty rounds Molineaux could not go on. The records give it to Cribb.'] },
  { id: 'corbett', names: ['CORBETT - SULLIVAN', 'CORBETT - SULLIVAN'], realm: 'boxing', year: ['1892', '1892'], place: ['NEW ORLEANS, OLYMPIC CLUB', 'NEW ORLEANS, OLYMPIC CLUB'], a: 'CENTİLMEN', b: 'BOSTONLU', won: 'a', mod: { a: { dmg: 1.12, armor: .1 }, b: { dmg: .94, speed: .97 } },
    rule: ['Sullivan yavaş ama çok sert vurur.', 'Sullivan is slow, but he hits very hard.'],
    intro: ['John L. Sullivan on yıldır şampiyondu. Karşısına güçle değil teknikle dövüşen genç bir adam çıktı. On binden fazla kişi izledi.', 'John L. Sullivan had been champion for ten years. Across from him stood a young man who fought with technique, not strength. More than ten thousand people watched.'],
    truth: ['Corbett yirmi bir raunt boyunca onun hücumlarından sıyrıldı, direktlerle yıprattı ve sonunda yere serdi. Sullivan ringden kalabalığa seslendi ve onu bir Amerikalının yendiğine sevindiğini söyledi.', 'For twenty-one rounds Corbett slipped his rushes, wore him down with jabs and finally knocked him out. Sullivan spoke to the crowd and said he was glad an American had beaten him.'] },
  { id: 'ketchel', names: ['JOHNSON - KETCHEL', 'JOHNSON - KETCHEL'], realm: 'boxing', year: ['1909', '1909'], place: ['COLMA, KALİFORNİYA', 'COLMA, CALIFORNIA'], a: 'DÜNYA ŞAMPİYONU', b: 'KUMARHANE BOKSÖRÜ', won: 'a', mod: { a: { armor: .06, dmg: 1.08 }, b: { speed: 1.12, dmg: 1.12 } },
    rule: ['Ketchel daha hafif, daha hızlı ve cesur.', 'Ketchel is lighter, faster and reckless.'],
    intro: ['Orta siklet şampiyonu Ketchel, kendisinden on altı kilo ağır olan dünya şampiyonuna karşı çıktı.', 'Ketchel, the middleweight champion, took on a world champion thirty-five pounds heavier than himself.'],
    truth: ['On ikinci rauntta Ketchel sağıyla Johnson\'ı yere serdi. Johnson kalktı, üstüne gelen Ketchel\'i tek sağla nakavt etti.', 'In the twelfth round Ketchel floored Johnson with a right. Johnson got up and, as Ketchel rushed in, knocked him out with one right of his own.'] },
  { id: 'manlius', names: ['MANLİUS - GALYALI DEV', 'MANLIUS - THE GAUL'], realm: 'rome', year: ['MÖ 361', '361 BC'], place: ['ANIO KÖPRÜSÜ, ROMA', 'BRIDGE ON THE ANIO, ROME'], a: 'ROMA ASKERİ', b: 'GALYALI DEV', won: 'a', mod: { a: { dmg: .95 }, b: { dmg: 1.14, armor: .06 } },
    rule: ['Galyalının tek darbesi ağır ama kolu yavaş. Dibine gir.', 'The Gaul hits hard but slow. Get inside his reach.'],
    intro: ['İki ordu bir köprünün iki ucunda bekliyordu. Dev yapılı bir Galyalı öne çıkıp Roma\'nın en cesurunu çağırdı. Uzun süre kimse kıpırdamadı. Sonra genç Manlius komutanından izin istedi.', 'Two armies waited at either end of a bridge. A huge Gaul stepped out and called for the bravest man in Rome. For a long time nobody moved. Then young Manlius asked his commander for leave.'],
    truth: ['Manlius kalkanıyla ötekinin kalkanını itip dibine girdi, karnına ve kasığına iki kez sapladı. Cesetten yalnız kanlı boyun halkasını aldı ve taktı. O günden sonra adı Torquatus oldu: halkalı. Livius böyle anlatır.', 'Manlius shoved the shield aside with his own, slipped in close and stabbed twice, belly and groin. He took only the bloody neck ring and put it on. From then on he was Torquatus, the man with the torque. So Livy tells it.'] },
  { id: 'sinuhe', names: ['SİNUHE - RETENU YİĞİDİ', 'SINUHE - CHAMPION OF RETENU'], realm: 'egypt', year: ['MÖ 20. YÜZYIL', '20TH CENTURY BC'], place: ['RETENU, BUGÜNKÜ SURİYE', 'RETENU, IN TODAY\'S SYRIA'], a: 'SÜRGÜN SARAYLI', b: 'RETENU YİĞİDİ', won: 'a', open: { b: { slow: 480, bleed: 260 } }, mod: { a: { regen: 1.2, armor: .08 }, b: { armor: -.09 } },
    rule: ['Ok boynunda. Dev ilk tura yaralı başlar.', 'The arrow is in his neck. The big man starts the first round wounded.'],
    intro: ['Sinuhe Mısır sarayından kaçmış, Retenu\'da bir beyin yanında yükselmişti. Ülkenin en güçlü adamı malına göz koydu ve onu çağırdı. Sinuhe gece yayını gerdi, oklarını denedi.', 'Sinuhe had fled the court of Egypt and risen under a chief in Retenu. The strongest man in the land wanted what he owned and called him out. That night Sinuhe strung his bow and tried his arrows.'],
    truth: ['Ciritlerin hepsi boşa gitti. Sinuhe\'nin oku adamın boynuna saplandı, adam yüzüstü düştü. Sinuhe onu kendi baltasıyla öldürüp sırtında zafer narası attı. Bu bir Mısır hikâyesidir. Sinuhe\'nin yaşayıp yaşamadığı bilinmiyor.', 'Every javelin missed. Sinuhe\'s arrow stuck in the man\'s neck and he fell on his face. Sinuhe finished him with his own axe and shouted his victory on his back. This is an Egyptian tale. Nobody knows if Sinuhe ever lived.'] },
  { id: 'rededya', names: ['MSTİSLAV - REDEDYA', 'MSTISLAV - REDEDYA'], realm: 'steppe', year: ['1022', '1022'], place: ['TMUTARAKAN, KARADENİZ', 'TMUTARAKAN, BLACK SEA'], a: 'KİEV PRENSİ', b: 'KASOG BEYİ', won: 'a', noBow: true, mod: { a: { regen: 1.15, armor: .06 }, b: { armor: .08, regen: .94 } },
    rule: ['Silah yok. Güreş uzun sürer, nefesini iyi kullan.', 'No weapons. It is a long wrestle, so mind your breath.'],
    intro: ['İki ordu karşı karşıya dizildi. Rededya bir teklif yaptı: Askerler ölmesin, ikimiz güreşelim. Kazanan ötekinin malını, karısını, çocuklarını ve toprağını alacaktı. Mstislav kabul etti.', 'Two armies stood face to face. Rededya made an offer: let the men live and let the two of us wrestle. The winner would take the other\'s goods, wife, children and land. Mstislav agreed.'],
    truth: ['Uzun süre boğuştular. Mstislav yorulunca Meryem\'e dua etti, sonra Rededya\'yı yere çarptı ve bıçağını çekip öldürdü. Anlaşmaya uyuldu, ordular dövüşmedi. Mstislav söz verdiği kiliseyi de yaptırdı.', 'They struggled for a long time. As Mstislav tired he prayed to Mary, then threw Rededya to the ground, drew his knife and killed him. The bargain was kept and the armies did not fight. Mstislav built the church he had promised.'] },
  { id: 'awazu', names: ['TOMOE - ONDA NO HACHİRO', 'TOMOE - ONDA NO HACHIRO'], realm: 'japan', year: ['1184', '1184'], place: ['AWAZU', 'AWAZU'], a: 'SOHEİ KEŞİŞİ', b: 'MUSASHİ GÜÇLÜSÜ', won: 'a', mod: { a: { speed: 1.08, dmg: 1.12, armor: .06 }, b: {} },
    rule: ['Hachiro\'nun gücü dillerde. Tomoe daha çevik.', 'Hachiro is famous for his strength. Tomoe is quicker.'],
    intro: ['Yoshinaka\'nın ordusundan birkaç atlı kalmıştı. Tomoe\'ye gitmesini söyledi. O ise son bir dövüş için değecek bir rakip bekledi. Gücüyle ünlü Onda no Hachiro otuz adamla geldi.', 'Only a few riders were left of Yoshinaka\'s army. He told Tomoe to go. She waited instead for one last opponent worth the trouble. Onda no Hachiro, famed for his strength, rode up with thirty men.'],
    truth: ['Tomoe otuz atlının arasına daldı, Hachiro\'yu yakalayıp başını eyerine bastırdı ve kesti. Sonra zırhını çıkarıp doğuya gitti. Heike Destanı böyle anlatır. Tomoe\'nin yaşadığına dair başka kayıt neredeyse yok.', 'Tomoe rode in among the thirty, seized Hachiro, pinned his head to her saddle and cut it off. Then she threw away her armour and went east. So the Tale of the Heike tells it. Hardly any other record of Tomoe exists.'] },
  { id: 'bannockburn', names: ['ROBERT BRUCE - DE BOHUN', 'ROBERT BRUCE - DE BOHUN'], realm: 'tilt', year: ['23 HAZİRAN 1314', '23 JUNE 1314'], place: ['BANNOCKBURN, İSKOÇYA', 'BANNOCKBURN, SCOTLAND'], a: 'İSKOÇ KRALI', b: 'GENÇ ŞÖVALYE', won: 'a', foot: true, mod: { a: { armor: -.06, dmg: 1.18 }, b: { speed: 1.04 } },
    rule: ['Bruce\'un baltası çok ağır vurur ama zırhı ince.', 'Bruce\'s axe hits very hard, but his armour is light.'],
    intro: ['Savaştan bir gün önce Bruce küçük bir atın üstünde askerlerini diziyordu. Genç şövalye Henry de Bohun başındaki taçtan onu tanıdı, mızrağını indirip atını sürdü.', 'The day before the battle Bruce was lining up his men from the back of a small horse. The young knight Henry de Bohun knew him by the crown on his helmet, lowered his lance and charged.'],
    truth: ['Bruce son anda yana çekildi, üzengilerinde doğrulup baltasını indirdi. Miğferle kafatası birlikte yarıldı, balta sapından kırıldı. Komutanları kralın kendini tehlikeye atmasına kızdı. Ertesi gün İskoçlar savaşı kazandı.', 'At the last moment Bruce swerved, stood up in his stirrups and swung. Helmet and skull split together and the axe broke at the shaft. His captains scolded him for the risk. The next day the Scots won the battle.'] },
  { id: 'jarnac', names: ['JARNAC - LA CHÂTAIGNERAİE', 'JARNAC - LA CHATAIGNERAIE'], realm: 'tilt', year: ['10 TEMMUZ 1547', '10 JULY 1547'], place: ['SAINT-GERMAIN-EN-LAYE', 'SAINT-GERMAIN-EN-LAYE'], a: 'JARNAC BARONU', b: 'SARAY DÜELLOCUSU', won: 'a', foot: true, mod: { a: { speed: 1.06 }, b: { dmg: 1.06 } },
    rule: ['S basılıyken J bacağa gider. Jarnac böyle kazandı.', 'Hold S and press J to cut at the leg. That is how Jarnac won.'],
    intro: ['Sarayda Jarnac\'ın üvey annesiyle ilişkisi olduğu söylentisi dolaşıyordu. Kralın gözdesi La Châtaigneraie sözü üstlendi ve ölümüne düello istedi. Fransa\'nın en iyi silahşorlerinden biriydi. Herkes Jarnac\'a ölü gözüyle baktı.', 'The court whispered that Jarnac was sleeping with his stepmother. La Chataigneraie, the king\'s favourite, took the rumour on himself and asked for a duel to the death. He was one of the best swordsmen in France. Everyone took Jarnac for a dead man.'],
    truth: ['Jarnac kalkanını kaldırıp dizinin arkasını kesti. Yerdeki rakibini öldürmek istemedi, kraldan onurunu geri vermesini istedi. La Châtaigneraie sargılarını yırttı ve kan kaybından öldü. Fransızlar beklenmedik darbeye hâlâ coup de Jarnac der.', 'Jarnac raised his shield and cut him behind the knee. He would not kill a man on the ground and asked the king for his honour back. La Chataigneraie tore off his bandages and bled to death. The French still call an unexpected blow a coup de Jarnac.'] },
  { id: 'smith', names: ['JOHN SMİTH - TURBASHAW', 'JOHN SMITH - TURBASHAW'], realm: 'ottoman', year: ['1602', '1602'], place: ['ERDEL, KUŞATMA ALTINDA BİR KALE', 'TRANSYLVANIA, A CITY UNDER SIEGE'], a: 'İNGİLİZ YÜZBAŞI', b: 'KANATLI SİPAHİ', won: 'a', touch: 12, mod: { a: { armor: .08, speed: 1.05 } },
    rule: ['Bahis kellesine. Her temiz vuruş derin yaralar.', 'The stake is a head. Every clean hit cuts deep.'],
    intro: ['Kuşatma uzayınca Turbashaw surlara haber yolladı: Kellesine dövüşecek bir yüzbaşı arıyorum. Kura genç İngiliz John Smith\'e çıktı. Turbashaw omuzlarında kanatlar, altın ve taş kakmalı zırhla geldi.', 'As the siege dragged on Turbashaw sent word to the walls: he wanted a captain who would fight him for his head. The lot fell on a young Englishman, John Smith. Turbashaw rode out with wings on his shoulders and armour set with gold and stones.'],
    truth: ['Smith\'in anlattığına göre mızrağı miğferin aralığından girdi. Sonra iki kişiyi daha yendi ve armasına üç kelle koydu. Bunu yazan yalnız kendisi. Aynı yıl esir düştü, kaçtı ve beş yıl sonra Virginia\'da Jamestown\'daydı.', 'By Smith\'s own account his lance went in through the visor. He beat two more men and put three heads on his coat of arms. Only he wrote it down. That same year he was taken as a slave, escaped, and five years later he was at Jamestown in Virginia.'] },
  { id: 'chicago', names: ['KOCA YUSUF - EVAN LEWİS', 'YUSUF ISMAIL - EVAN LEWIS'], realm: 'alley', year: ['20 HAZİRAN 1898', '20 JUNE 1898'], place: ['CHİCAGO', 'CHICAGO'], a: 'KABADAYI', b: 'BOĞUCU', won: 'a', mod: { a: { armor: .1, regen: 1.1 }, b: { speed: 1.06 } },
    rule: ['Yusuf güçlü ve yorulmuyor. Lewis daha çabuk.', 'Yusuf is strong and does not tire. Lewis is quicker.'],
    intro: ['Boğma tutuşu Lewis\'i Amerika\'nın en korkulan güreşçisi yapmıştı. Karşısına aylardır Amerika\'yı dolaşıp önüne geleni yenen Deliormanlı Yusuf çıktı. Salonda on bin kişi vardı.', 'His stranglehold had made Lewis the most feared wrestler in America. Facing him was Yusuf from Deliorman, who had spent months crossing America, beating whoever stood up. Ten thousand people filled the hall.'],
    truth: ['İlk düşüşü Lewis aldı. Yusuf sonraki ikisini altı ve yedi dakikada kazandı. Lewis yenildiğini saklamadı. İki hafta sonra Yusuf eve dönerken bindiği gemi battı.', 'Lewis took the first fall. Yusuf won the next two in six and seven minutes. Lewis made no excuses. Two weeks later the ship taking Yusuf home went down.'] },
  { id: 'grunwald', names: ['OLEŚNICKI - KÖKERITZ', 'OLESNICKI - KOKERITZ'], realm: 'teuton', year: ['15 TEMMUZ 1410', '15 JULY 1410'], place: ['GRUNWALD, POLONYA', 'GRUNWALD, POLAND'], a: 'ÇAVUŞ', b: 'TÖTON ŞÖVALYESİ', won: 'a', wx: 'default', mod: { a: { armor: .08, speed: 1.06 }, b: { dmg: 1.06 } },
    rule: ['Kâtip Zbigniew daha hızlı, Töton şövalyesinin eli daha ağır.', 'Zbigniew the scribe is quicker, the Teutonic knight hits harder.'],
    intro: ['Kral Jagiello savaşı bir tepeden, az sayıda adamla izliyordu. Tepeden tırnağa zırhlı bir Alman şövalyesi saftan ayrılıp mızrağıyla doğruca ona geldi. Kralın yanında silahsız sayılacak genç bir kâtip vardı: Zbigniew Olesnicki.', 'King Jagiello was watching the battle with only a few men around him. A German knight in full armour broke from the line and rode straight at him with his lance. Beside the king stood a young scribe who was all but unarmed: Zbigniew Olesnicki.'],
    truth: ['Zbigniew yerden kaptığı yarısı kırık bir mızrakla şövalyeye yandan vurup onu atından düşürdü. Kral ve muhafızları işi bitirdi. Kral onu şövalye yapmak istedi, o kiliseye girmeyi seçti. Polonya\'nın ilk kardinallerinden biri oldu.', 'Zbigniew struck the knight from the side with a half broken lance and threw him off his horse. The king and his guards finished it. The king wanted to knight him, but he chose the Church. He became one of the first cardinals of Poland.'] },
  { id: 'iliad', names: ['ATHENA - ARES', 'ATHENA - ARES'], realm: 'olympus', year: ['EFSANE', 'MYTH'], place: ['TROYA ÖNÜNDEKİ OVA', 'THE PLAIN BEFORE TROY'], a: 'ATHENA', b: 'ARES', won: 'a', wx: 'storm', mod: { a: { dmg: 1.24, armor: .06 }, b: { armor: -.07 } },
    rule: ['Tanrılar kolay ölmez. İkisi de ağır zırhlı, uzun bir dövüş olur.', 'Gods do not die easily. Both are heavily armoured, expect a long fight.'],
    intro: ['İlyada\'nın 21. bölümünde tanrılar da savaşa girer. İlk saldıran Ares olur: Yine mi tanrıları birbirine düşürdün, diye bağırıp mızrağını Athena\'nın göğsündeki aigise saplar. Aigisi Zeus\'un yıldırımı bile delemez.', 'In book 21 of the Iliad the gods join the war themselves. Ares strikes first: have you again set the gods against each other, he shouts, and drives his spear into the aegis on Athena\'s breast. Not even the thunderbolt of Zeus can pierce it.'],
    truth: ['Athena bir adım geri çekildi, tarlada sınır işareti olarak duran kocaman kara bir taşı kaldırıp Ares\'in boynuna attı. Savaş tanrısı yere serildi, düştüğü yerde yedi dönüm yer kapladı. Athena güldü: Senden ne kadar güçlü olduğumu hâlâ öğrenemedin mi?', 'Athena stepped back, lifted a great black boundary stone from the plain and threw it at the neck of Ares. The god of war went down and covered seven plethra where he fell. Athena laughed: have you still not learned how much stronger I am than you?'] },
];
// liste tarih sırasıyla görünür
const TIMELINE = 'iliad sinuhe manlius dioxippus priscus ljot rededya atsumori awazu bannockburn carrouges grunwald jarnac kawanakajima smith ganryujima ocracoke carlton cribb corbett chicago ketchel'.split(' ');
DUELS.sort((a, b) => TIMELINE.indexOf(a.id) - TIMELINE.indexOf(b.id));
const KEY = 'lastgrain.duels.v1';
export function loadDuels() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } }
export function saveDuel(id, side, won) { const r = loadDuels(); if (won) { (r[id] ||= {})[side] = 1; try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {} } return r; }
// dövüşçü tanımına düellonun çarpanlarını işler (havuzdaki aslına dokunmaz)
export function duelSpec(spec, mod) {
  const stats = { ...spec.moves.stats };
  for (const [k, x] of Object.entries(mod || {})) stats[k] = k === 'armor' ? Math.max(0, (stats.armor || 0) + x) : (stats[k] ?? 1) * x;
  return { ...spec, moves: { ...spec.moves, stats } };
}

export const DUELS_PAIRS = [
  ['TARİHİ DÜELLOLAR', 'HISTORIC DUELS'], ['Gerçekten yaşanmış ya da anlatılmış düellolar. Tarafını seç.', 'Duels that were fought or told. Choose your side.'],
  ['DÜELLOLAR', 'DUELS'], ['TARAFIN', 'YOUR SIDE'], ['ÖZEL KURAL', 'SPECIAL RULE'], ['TARİHTE NE OLDU', 'WHAT REALLY HAPPENED'], ['KAZANDIN', 'WON'], ['TARİHİ DEĞİŞTİRDİN', 'YOU CHANGED HISTORY'], ['TARİH TEKRARLANDI', 'HISTORY REPEATED ITSELF'],
  ['ENTER - TARİHTE NE OLDU', 'ENTER - WHAT REALLY HAPPENED'], ['A / D   TARAF     ENTER   DÖVÜŞ     ESC   GERİ', 'A / D   SIDE     ENTER   FIGHT     ESC   BACK'],
  ['ÇEMBERİN DIŞI!', 'OUT OF THE RING!'], ['DÖVÜŞ OKULU', 'SCHOOL'], ['YUMRUK OKULU', 'FIST SCHOOL'], ['YENİ OKUL', 'NEW SCHOOL'], ['YOK', 'NONE'],
  ['Bir ustayı yenince onun okulunu öğrenirsin.', 'Beat a master and you learn that school.'], ['OKUL', 'SCHOOL'],
  ['KÖMÜR HAMALI', 'COAL PORTER'], ['AMERİKALI', 'THE AMERICAN'], ['KOLEZYUM GLADYATÖRÜ', 'COLOSSEUM GLADIATOR'], ['PANKREASÇI', 'PANKRATIAST'], ['MAKEDON ASKERİ', 'MACEDONIAN SOLDIER'], ['GEZGİN DÜELLOCU', 'WANDERING DUELLIST'],
  ['GENJİ SAVAŞÇISI', 'GENJI WARRIOR'], ['HEİKE PRENSİ', 'HEIKE PRINCE'], ['KAİ KAPLANI', 'TIGER OF KAI'], ['MASSAGET KRALİÇESİ', 'QUEEN OF THE MASSAGETAE'], ['BOSTONLU', 'THE BOSTONIAN'], ['CENTİLMEN', 'THE GENTLEMAN'], ['ORLÉANS BAKİRESİ', 'MAID OF ORLEANS'],
  ['BOĞUCU', 'THE STRANGLER'], ['ROMA ASKERİ', 'ROMAN SOLDIER'], ['GALYALI DEV', 'GIANT GAUL'], ['SÜRGÜN SARAYLI', 'EXILED COURTIER'], ['RETENU YİĞİDİ', 'CHAMPION OF RETENU'], ['MUSASHİ GÜÇLÜSÜ', 'STRONGMAN OF MUSASHI'], ['KİEV PRENSİ', 'PRINCE OF KIEV'], ['KASOG BEYİ', 'KASOG PRINCE'],
  ['İNGİLİZ YÜZBAŞI', 'ENGLISH CAPTAIN'], ['KANATLI SİPAHİ', 'WINGED SIPAHI'], ['İSKOÇ KRALI', 'KING OF SCOTS'], ['GENÇ ŞÖVALYE', 'YOUNG KNIGHT'], ['JARNAC BARONU', 'BARON OF JARNAC'], ['SARAY DÜELLOCUSU', 'COURT DUELLIST'],
  ...Object.values(SCHOOLS).flatMap(s => [s.note, [s.name, s.en || s.name]]),
  ...DUELS.flatMap(d => [d.names, d.year, d.place, d.rule, d.intro, d.truth]),
];
