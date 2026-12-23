// Can barının yanındaki yüzler: gerçekçi piksel portreler. fx/faces.png hazır çizim atlası (64x72, 12 sütun), vendor/faces/ içindeki araçla üretilir.
// Aranan yüz sırası: kendi savaşçın (F.app) → gerçek kişinin adı → havuz unvanı → sınıf.
import { FACES, LANDMARKS, CUSTOM } from './portraitdata.js';
import { EYES, MARKS } from './bustdata.js';
export const PW = 64, PH = 72;
const COLS = 12, load = src => { const i = new Image(); i.onload = () => { i.ok = true; }; i.src = src; return i; };
const atlas = load('fx/faces.png'), atlasC = load('fx/faces-custom.png'), busts = load('fx/busts.png'), bustsC = load('fx/busts-custom.png');
const BY_NAME = [['SEVERUS', 'severus'], ['MANLIUS', 'manlius'], ['GALYALI', 'gaul'], ['THE GAUL', 'gaul'], ['SINUHE', 'sinuhe'], ['RETENU', 'retenu'], ['MSTISLAV', 'mstislav'], ['REDEDYA', 'rededya'], ['HACHIRO', 'hachiro'], ['BRUCE', 'bruce'], ['BOHUN', 'bohun'], ['JARNAC', 'jarnac'], ['CHATAIGNERAIE', 'chataigneraie'], ['JOHN SMITH', 'smith'], ['TURBASHAW', 'turbashaw'], ['EVAN LEWIS', 'lewis'],
  ['ATTILIUS', 'attilius'], ['SPARTAK', 'spartacus'], ['SPARTACUS', 'spartacus'], ['FLAMMA', 'flamma'], ['VERUS', 'verus'], ['KALENDIO', 'kalendio'], ['COMMODUS', 'commodus'], ['PRISCUS', 'priscus'],
  ['SKHYLOS', 'aischylos'], ['AESCHYLUS', 'aischylos'], ['DIENEKES', 'dienekes'], ['PHIKRATES', 'iphikrates'], ['IPHICRATES', 'iphikrates'], ['BUYUK ISKENDER', 'alexander'], ['ALEXANDER', 'alexander'], ['KSENOPHON', 'xenophon'], ['XENOPHON', 'xenophon'], ['LEONIDAS', 'leonidas'], ['DIOKSIPPOS', 'dioxippos'], ['DIOXIPPUS', 'dioxippos'], ['KORAGOS', 'koragos'], ['CORAGUS', 'koragos'],
  ['AHMOSE', 'ahmose'], ['WENI', 'weni'], ['AMENEMHEB', 'amenemheb'], ['PIYE', 'piye'], ['MENNA', 'menna'], ['RAM', 'ramses', /RAMS?ES/],
  ['THORMOD', 'thormod'], ['EGIL', 'egil'], ['HAROLD', 'harold'], ['GUNNAR', 'gunnar'], ['FREYDIS', 'freydis'], ['HARDRADA', 'hardrada'], ['LJOT', 'ljot'],
  ['DEMPSEY', 'dempsey'], ['SUGAR RAY', 'robinson'], ['TIGER FLOWERS', 'flowers'], ['JOE LOUIS', 'louis'], ['KETCHEL', 'ketchel'], ['JACK JOHNSON', 'johnson'], ['SULLIVAN', 'sullivan'], ['CORBETT', 'corbett'],
  ['YUKIMURA', 'yukimura'], ['MUSASHI', 'musashi'], ['TOMOE', 'tomoe'], ['TADAKATSU', 'tadakatsu'], ['KOJIRO', 'kojiro'], ['KENSHIN', 'kenshin'], ['KUMAGAI', 'kumagai'], ['ATSUMORI', 'atsumori'], ['SHINGEN', 'shingen'],
  ['CELME', 'celme'], ['JELME', 'celme'], ['CEBE', 'cebe'], ['JEBE', 'cebe'], ['SUBUTA', 'subutay'], ['UTULUN', 'kutulun'], ['CAMUKA', 'camuka'], ['JAMUKHA', 'camuka'], ['CENGIZ', 'cengiz'], ['GENGHIS', 'cengiz'], ['TOMRIS', 'tomris'], ['TOMYRIS', 'tomris'],
  ['KONSTANTIN', 'mihailovic'], ['VLAD', 'vlad'], ['ISKENDER BEY', 'iskender'], ['SKANDERBEG', 'iskender'], ['KOROGLU', 'koroglu'], ['ULUBATLI', 'hasan'], ['TURGUT', 'turgut'],
  ['DYPOLD', 'dypold'], ['ZAWISZA', 'zawisza'], ['ZIZKA', 'zizka'], ['BERLICHINGEN', 'gotz'], ['ZBIGNIEW', 'olesnicki'], ['JUNGINGEN', 'ulrich'],
  ['LE GRIS', 'legris'], ['MARSHAL', 'marshal'], ['CHARNY', 'charny'], ['EDWARD', 'edward'], ['BAYARD', 'bayard'], ['CARROUGES', 'carrouges'], ["JEANNE D'ARC", 'jeanne'], ['JOAN OF', 'jeanne'],
  ['ROBERTS', 'roberts'], ['MAYNARD', 'maynard'], ['BELLAMY', 'bellamy'], ['MARY READ', 'read'], ['BONNY', 'bonny'], ['KARASAKAL', 'karasakal'], ['BLACKBEARD', 'karasakal'],
  ['GOEMON', 'goemon'], ['RYOMA', 'ryoma'], ['TAKEKO', 'takeko'], ['HIJIKATA', 'hijikata'], ['HANZO', 'hanzo'],
  ['SAINT-GEORGES', 'saintgeorges'], ['MCBANE', 'mcbane'], ['GEORGE SILVER', 'silver'], ["D'EON", 'deon'], ['AUBIGNY', 'julie'], ['FIORE', 'fiore'],
  ['MUNENORI', 'munenori'], ['TESSHU', 'tesshu'], ['JUBEI', 'jubei'], ['BOKUDEN', 'bokuden'],
  ['KURTDERELI', 'kurtdereli'], ['KOCA YUSUF', 'kocayusuf'], ['YUSUF ISMAIL', 'kocayusuf'], ['POOLE', 'billpoole'], ['CRIBB', 'cribb'], ['MOLINEAUX', 'molineaux'], ['SEVERUS', 'severus'], ['VARRO', 'varro']];
const BY_TITLE = { MURMILLO: 'attilius', THRAEX: 'spartacus', SECUTOR: 'flamma', HOPLOMACHUS: 'verus', RETIARIUS: 'kalendio', 'ARENA SAMPIYONU': 'commodus', 'KOLEZYUM GLADYATORU': 'priscus',
  HOPLIT: 'aischylos', SPARTALI: 'dienekes', PELTAST: 'iphikrates', 'KOPIS SAVASCISI': 'alexander', 'ATINALI SUVARI': 'xenophon', 'KRAL MUHAFIZI': 'leonidas', PANKREASCI: 'dioxippos', 'MAKEDON ASKERI': 'koragos',
  MEDJAY: 'ahmose', 'TAPINAK MUHAFIZI': 'weni', BALTACI: 'amenemheb', 'NUBYALI OKCU': 'piye', 'SAVAS ARABACISI': 'menna', 'FIRAVUN MUHAFIZI': 'ramses',
  KALKANCI: 'thormod', BERSERKER: 'egil', HUSKARL: 'harold', MIZRAKCI: 'gunnar', 'KALKAN KIZI': 'freydis', JARL: 'hardrada', 'GEZGIN DUELLOCU': 'ljot',
  'AGIR SIKLET': 'dempsey', 'KACAK BOKSOR': 'robinson', SOLAK: 'flowers', 'DETROITLI ISCI': 'louis', 'KUMARHANE BOKSORU': 'ketchel', 'DUNYA SAMPIYONU': 'johnson', BOSTONLU: 'sullivan', CENTILMEN: 'corbett',
  SAMURAY: 'yukimura', RONIN: 'musashi', 'SOHEI KESISI': 'tomoe', ASIGARU: 'tadakatsu', 'ODACI USTASI': 'kojiro', 'DAIMYO KILICI': 'kenshin', 'GENJI SAVASCISI': 'kumagai', 'HEIKE PRENSI': 'atsumori', 'KAI KAPLANI': 'shingen',
  KESIK: 'celme', MERGEN: 'cebe', MIZRAKLI: 'subutay', GURZCU: 'kutulun', 'KILIC USTASI': 'camuka', NOYAN: 'cengiz', 'MASSAGET KRALICESI': 'tomris',
  YENICERI: 'mihailovic', AKINCI: 'vlad', SIPAHI: 'iskender', DELI: 'koroglu', TOPUZCU: 'hasan', 'YENICERI AGASI': 'turgut',
  'TOTON SOVALYESI': 'dypold', 'POLONYALI SOVALYE': 'zawisza', 'GURZLU KARDES': 'zizka', 'TEBERLI PIYADE': 'gotz', CAVUS: 'olesnicki', 'BUYUK USTA': 'ulrich',
  'MAVI SOVALYE': 'legris', 'KIZIL MARESAL': 'marshal', 'YESIL SOVALYE': 'charny', 'KARA SOVALYE': 'edward', 'GEZGIN SOVALYE': 'bayard', 'TURNUVA SAMPIYONU': 'carrouges', 'ORLEANS BAKIRESI': 'jeanne',
  KORSAN: 'roberts', 'DONANMA SUBAYI': 'maynard', 'BORDA ADAMI': 'bellamy', TOPCU: 'read', 'KADIN KORSAN': 'bonny', 'KORSAN KAPTAN': 'karasakal',
  SHINOBI: 'goemon', 'GECE SAMURAYI': 'ryoma', KUNOICI: 'takeko', 'DAG KESISI': 'yamabushi', 'RONIN AVCISI': 'hijikata', 'GOLGE USTASI': 'hanzo',
  'KROM SAMURAY': 'saintgeorges', 'AG KOSUCUSU': 'mcbane', 'SOKAK SAMURAYI': 'silver', 'SIRKET AJANI': 'deon', GLITCH: 'julie', 'SIRKET CELLADI': 'fiore',
  HERAKLES: 'herakles', AKHILLEUS: 'akhilleus', PERSEUS: 'perseus', THESEUS: 'theseus', HEPHAISTOS: 'hephaistos', POSEIDON: 'poseidon', ATHENA: 'athena', HADES: 'hades', ARES: 'ares', ZEUS: 'zeus',
  'ISIK SOVALYESI': 'munenori', 'YESIL CIRAK': 'cirak', 'MOR USTA': 'tesshu', 'KIZIL KILIC': 'kizil', SURGUN: 'jubei', 'KIZIL LORD': 'bokuden',
  KULHANBEYI: 'kulhanbeyi', CAKAL: 'cakal', 'LIMAN HAMALI': 'kurtdereli', YANKESICI: 'yankesici', KABADAYI: 'kocayusuf', 'CETE BASI': 'billpoole', 'KOMUR HAMALI': 'cribb', AMERIKALI: 'molineaux', BOGUCU: 'lewis',
  'ROMA ASKERI': 'manlius', 'GALYALI DEV': 'gaul', 'SURGUN SARAYLI': 'sinuhe', 'RETENU YIGIDI': 'retenu', 'KIEV PRENSI': 'mstislav', 'KASOG BEYI': 'rededya', 'MUSASHI GUCLUSU': 'hachiro', 'ISKOC KRALI': 'bruce', 'GENC SOVALYE': 'bohun', 'JARNAC BARONU': 'jarnac', 'SARAY DUELLOCUSU': 'chataigneraie', "INGILIZ YUZBASI": 'smith', 'KANATLI SIPAHI': 'turbashaw' };
const BY_KIND = { murmillo: 'attilius', thraex: 'spartacus', hoplite: 'aischylos', spartan: 'leonidas', brawler: 'kulhanbeyi', cutpurse: 'cakal', medjay: 'ahmose', sentinel: 'weni', viking: 'thormod', berserker: 'egil', slugger: 'dempsey', outboxer: 'robinson', samurai: 'yukimura', ronin: 'musashi', keshig: 'celme', mergen: 'cebe', janissary: 'mihailovic', akinci: 'koroglu', teuton: 'dypold', polish: 'zawisza', rider: 'legris', marshal: 'marshal', hero: 'perseus', god: 'zeus' };
const plain = s => (s || '').replace(/[ıİ]/g, 'I').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ids = new Map();
export function faceId(F) {
  const k = F.name + '|' + F.title + '|' + F.kind; let id = ids.get(k); if (id) return id;
  const n = plain(F.name), t = plain(F.title);
  id = BY_NAME.find(([s, , re]) => re ? re.test(n) : n.includes(s))?.[1] || BY_TITLE[t] || BY_TITLE[n] || BY_KIND[F.kind] || 'attilius'; ids.set(k, id); return id;
}
// ---- kendi savaşçının renkleri: atlas sınıf ve ton tutar, renk rampası oyunda kurulur (vendor/faces/port.py ile aynı formül)
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, gam = c => { c = Math.min(1, Math.max(0, c)); return c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055; };
export const toLab = h => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16) / 255)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const linRgb = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
export function ramp([L, a, b], gain = 1.32) {
  const n = 8, lo = .13 * (.6 + .4 * L), C = Math.hypot(a, b), H = Math.atan2(b, a), top = Math.min(.97, Math.max(L * gain, L + .12)), out = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), c = C * (.62 + .42 * Math.sin(Math.PI * Math.min(1, t * .9 + .1))) * (1 - .12 * t), s = (1 - t) ** 1.5 * Math.min(1, .35 + C * 8), o = [lo + (top - lo) * t ** .92, Math.cos(H) * c + s * .016, Math.sin(H) * c - s * .026 + t * t * .008];
    let q = linRgb(o), k = 0; while (Math.max(...q) > 1.001 && k++ < 40) { o[1] *= .94; o[2] *= .94; q = linRgb(o); } out.push(q.map(v => Math.round(gam(v) * 255)));
  }
  return out;
}
const canvas = (w = PW, h = PH) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
// kendi savaşçının boya tablosu: sınıf (ten, dudak, saç, kumaş...) → 8 ton
export function ownTones(F) { const S = toLab(F.pal.skin || '#c98f6a'), sh = (l, x, y) => [S[0] * l, S[1] + x, S[2] + y], hair = toLab(F.pal.hair || '#3a2414'), lt = S[0] > .5;
  return [null, ramp(S), ramp(lt ? sh(.86, .022, 0) : sh(.92, .018, -.002)), ramp(sh(.975, .012, 0)), ramp(lt ? sh(.84, -.012, -.022) : sh(.86, -.004, -.012)), ramp(sh(.88, .014, -.016)), ramp(sh(.76, -.014, -.03)), ramp(toLab('#4a3a28'), 1.5), ramp(toLab('#0a0608'), 1.05), ramp(toLab('#d8cfc4')), ramp(hair), ramp(toLab(F.pal.cloth || '#8a2a22'))]; }
export const ownId = a => 'c_' + ({ KISA: 'kisa', UZUN: 'uzun', KEL: 'kel', TOPUZ: 'topuz', 'ÖRGÜ': 'orgu', 'İBİK': 'ibik' }[a.hair] || 'kisa') + '_' + ({ YOK: 'yok', KISA: 'kisa', UZUN: 'uzun', BIYIK: 'biyik' }[a.beard] || 'yok');
function custom(F, src = atlasC, PW = 64, PH = 72, z = 1) {
  const a = F.app, id = ownId(a), i = CUSTOM.indexOf(id);
  const [c, g] = canvas(PW, PH); g.drawImage(src, i % COLS * PW, (i / COLS | 0) * PH, PW, PH, 0, 0, PW, PH);
  const im = g.getImageData(0, 0, PW, PH), d = im.data;
  const T = ownTones(F), RIM = [143, 182, 220];
  for (let p = 0; p < d.length; p += 4) { if (!d[p + 3]) continue; const q = T[Math.round(d[p] / 20)] || T[1], col = q[Math.min(7, Math.round(d[p + 1] / 30))], rl = Math.round(d[p + 2] / 100), m = rl === 2 ? .55 : rl ? .26 : 0; for (let j = 0; j < 3; j++) d[p + j] = col[j] * (1 - m) + RIM[j] * m; }
  // yara izleri: açık ton çizik
  const L = z > 1 ? bustMarks(id) : LANDMARKS[id], sc = (x, y, dx, n) => { for (let k = 0; k < n; k++) { const p = (Math.round(x + dx * k) + (y + k) * PW) * 4; if (d[p + 3]) { d[p] = Math.min(255, d[p] * 1.1 + 34); d[p + 1] = d[p + 1] * .9 + 22; d[p + 2] = d[p + 2] * .9 + 22; } } };
  if (L) for (const s of a.scars || []) { if (/GÖZ/.test(s)) sc(L[0] + 1, L[1] - 3 * z, .35, 14 * z); else if (/YANAK/.test(s)) sc(L[6] - 3 * z, L[7] - 2 * z, .8, 8 * z); else if (/ALIN/.test(s)) sc(L[10], L[11] - z, 1, 6 * z); }
  g.putImageData(outlined(im, PW, PH), 0, 0); return [c, id];
}
export function outlined(im, PW, PH) { const d = im.data, a = new Uint8Array(PW * PH); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] ? 1 : 0; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const i = y * PW + x; if (!a[i] && (x && a[i - 1] || x < PW - 1 && a[i + 1] || y && a[i - PW] || y < PH - 1 && a[i + PW])) d.set([14, 9, 14, 255], i * 4); } return im; }
// ---- yaralar: kaş yarığı, burun kanı, şişen göz, bütün yüzden akan kan. Işığı bozmadan alttaki tonu kana boyar.
function wound(g, L, lv) {
  const im = g.getImageData(0, 0, PW, PH), d = im.data, put = (x, y, k = 1) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= PW || y >= PH) return; const p = (y * PW + x) * 4; if (!d[p + 3]) return; const l = Math.min(1, (d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11) / 190); d[p] = d[p] * (1 - k) + (62 + 150 * l) * k; d[p + 1] = d[p + 1] * (1 - k) + (6 + 22 * l) * k; d[p + 2] = d[p + 2] * (1 - k) + (12 + 20 * l) * k; };
  const run = (x, y, n, w, seed) => { for (let i = 0; i < n; i++) { const s = Math.sin((i + seed) * 1.7) > .75 ? 1 : 0; x += Math.sin((i + seed) * .45) * .22; for (let j = 0; j < (i > n * .7 ? 1 : w); j++) put(x + j, y + i, .92); if (s && i < n * .6) put(x + w, y + i, .7); } put(x, y + n, .92); put(x + 1, y + n, .92); put(x, y + n + 1, .92); };
  const [bx, by, nx, ny, mx, my, cx, cy, ex, ey, tx, ty] = L;
  for (let i = -3; i < 4; i++) put(bx + i, by - Math.abs(i) * .3, 1); run(bx - 2, by + 1, 11, 2, 3);
  if (lv > 1) { run(nx - 1, ny, my - ny + 5, 2, 9); put(mx + 2, my, 1); put(mx + 3, my + 1, 1); run(mx, my + 1, 6, 1, 5); for (let y = -3; y < 5; y++) for (let x = -5; x < 6; x++) if (x * x / 30 + y * y / 16 < 1 && (x + y & 1 || y > 1)) { const X = ex + x, Y = ey + y, p = (Y * PW + X) * 4; if (X >= 0 && X < PW && d[p + 3]) { d[p] *= .82; d[p + 1] *= .62; d[p + 2] *= .84; } } }
  if (lv > 2) { for (let i = -5; i < 6; i++) { put(tx + i, ty + Math.sin(i) * .8, 1); put(tx + i, ty + 1, .9); } run(tx - 3, ty + 1, 24, 2, 1); run(tx + 3, ty + 1, 17, 2, 6); run(cx, cy, 13, 2, 12); run(nx + 2, ny, my - ny + 9, 2, 4); for (let i = 0; i < 26; i++) put(cx + Math.sin(i * 5.1) * 9, cy + Math.cos(i * 3.7) * 11, .85); }
  g.putImageData(im, 0, 0);
}
const cache = new Map();
/** hazır portre tuvali (64x72 gerçek piksel) ya da atlas henüz inmediyse null. lv: 0 sağlam, 3 kan içinde */
export function portrait(F, lv = 0) {
  const own = !!F.app && !/VARRO/.test(F.name); if (!(own ? atlasC : atlas).ok) return null;
  const key = (own ? 'c' + F.pal.skin + F.pal.hair + F.pal.cloth + JSON.stringify(F.app) : faceId(F)) + lv + (F.face < 0 ? 'm' : ''); let c = cache.get(key); if (c) return c; if (cache.size > 60) cache.clear();
  let id = own ? null : faceId(F), b, g;
  if (own) { [b, id] = custom(F); g = b.getContext('2d'); } else { [b, g] = canvas(); const i = FACES.indexOf(id); g.drawImage(atlas, i % COLS * PW, (i / COLS | 0) * PH, PW, PH, 0, 0, PW, PH); }
  if (lv) wound(g, LANDMARKS[id], lv);
  if (F.face < 0) { const [m, q] = canvas(); q.translate(PW, 0); q.scale(-1, 1); q.drawImage(b, 0, 0); b = m; }
  cache.set(key, b); return b;
}

// ---- savaş öncesi büyük büstler: fx/busts.png (136x125, 4 kat çizilir), aynı araç. Nefeste baş yarım piksel yükselir, arada göz kırpar.
export const BW = 136, BH = 125;
const Q = 4, SEAM = 84, eyesOf = id => EYES[id] || [];
const bustMarks = id => MARKS[id];
function shutEyes(c, id) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, BW, BH), d = im.data, col = new Map();
  for (const [x, y, n] of eyesOf(id)) for (let i = 0; i < n; i++) { const k = col.get(x + i) || [y, y]; k[0] = Math.min(k[0], y); k[1] = Math.max(k[1], y); col.set(x + i, k); }
  // kapak rengi: iki gözün altındaki teni ayrı ayrı ortala, son satır kirpik gölgesi
  const xs = [...col.keys()].sort((a, b) => a - b), eyes = []; for (const x of xs) { const e = eyes[eyes.length - 1]; if (e && x - e[e.length - 1] < 5) e.push(x); else eyes.push([x]); }
  for (const e of eyes) { const m = [0, 0, 0]; for (const x of e) { const q = ((col.get(x)[1] + 3) * BW + x) * 4; for (let j = 0; j < 3; j++) m[j] += d[q + j] / e.length; }
    const A = Math.min(...e.map(x => col.get(x)[0])), Z = Math.max(...e.map(x => col.get(x)[1])), x0 = e[0], x1 = e[e.length - 1];
    for (let x = x0; x <= x1; x++) { const edge = x === x0 || x === x1 ? 1 : 0, a = A + edge, b = Z; for (let y = a - 1; y <= b; y++) { const p = (y * BW + x) * 4, k = y === b ? .32 : y < a ? .72 : .9; for (let j = 0; j < 3; j++) d[p + j] = m[j] * k; } } }
  g.putImageData(im, 0, 0);
}
// büstte kan: derin kesik, kıvrılarak inen damlalar (ışıklı kenar, koyu iç), sıçrama. Alttaki tonu bozmadan kana boyar.
function bleed(c, id, lv) {
  const L = MARKS[id]; if (!L) return; const g = c.getContext('2d'), im = g.getImageData(0, 0, BW, BH), d = im.data, [bx, by, nx, ny, mx, my, cx, cy, ex, ey, tx, ty] = L; let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const put = (x, y, k = 1, lit = 0) => { x = Math.round(x); y = Math.round(y); if (x < 1 || y < 1 || x >= BW - 1 || y >= BH) return; const p = (y * BW + x) * 4; if (!d[p + 3]) return; const l = Math.min(1, (d[p] * .3 + d[p + 1] * .59 + d[p + 2] * .11) / 170), R = [70 + 130 * l + lit * 60, 6 + 14 * l + lit * 44, 12 + 16 * l + lit * 40]; for (let j = 0; j < 3; j++) d[p + j] = d[p + j] * (1 - k) + Math.min(255, R[j]) * k; };
  const run = (x, y, n, w) => { const ph = rnd() * 6; for (let i = 0; i < n; i++) { x += Math.sin(i * .33 + ph) * .28 + (rnd() - .5) * .35; const q = Math.max(1, Math.round(w * (1 - i / n * .55) + (Math.sin(i * .7 + ph) > .8 ? 1 : 0))); for (let j = 0; j < q; j++) put(x + j, y + i, .95, q > 1 && !j ? .5 : 0); } for (let b = 0; b < 3; b++) for (let a = -1; a < 2; a++) if (b < 2 || !a) put(x + a, y + n + b, 1, !a && !b ? 1 : 0); };
  const gash = (x, y, n, s) => { for (let i = 0; i < n; i++) { const Y = y + i * s, o = i === 0 || i === n - 1; put(x + i, Y - 1, .75, .3); put(x + i, Y, 1); if (!o) { const p = (Math.round(Y) * BW + Math.round(x + i)) * 4; d[p] *= .42; d[p + 1] *= .3; d[p + 2] *= .4; } put(x + i, Y + 1, .9); } };
  gash(bx - 5, by - 5, 11, .45); run(bx - 4, by - 1, 24, 2); run(bx + 1, by + 1, 13, 1);
  if (lv > 1) { run(nx - 2, ny + 1, my - ny + 4, 2); run(nx + 2, ny + 1, my - ny - 1, 2); gash(mx + 1, my, 5, .1); run(mx + 2, my + 1, 13, 2); gash(cx - 5, cy + 4, 10, -.5); run(cx - 1, cy + 5, 15, 1);
    for (let y = -4; y < 8; y++) for (let x = -9; x < 10; x++) if (x * x / 81 + y * y / 36 < 1 && (x + y & 1 || y > 2)) { const p = ((ey + y) * BW + ex + x) * 4; if (d[p + 3]) { d[p] *= .8; d[p + 1] *= .58; d[p + 2] *= .8; } } }
  if (lv > 2) { const fy = Math.max(ty, by - 9); gash(bx - 20, fy - 2, 17, .22); run(bx - 17, fy, 46, 3); run(bx - 10, fy + 1, 26, 2); run(bx - 4, fy + 2, 50, 2); run(cx + 5, cy - 2, 34, 2); run(mx - 4, my + 2, 24, 2); }
  for (let i = 0; i < lv * 16; i++) { const a = rnd() * 6.28, r = 10 + rnd() * 34, x = cx + Math.cos(a) * r, y = cy + 6 + Math.sin(a) * r; put(x, y, .9, rnd() * .4); if (rnd() < .35) { put(x + 1, y, .9); put(x, y + 1, .9); } }
  g.putImageData(im, 0, 0);
}
const big = new Map();
/** büyük büst { c, cx, fy }; atlas inmediyse null. t: ekran sayacı */
export function bust(F, t = 0, lv = 0) {
  const own = !!F.app && !/VARRO/.test(F.name), src = own ? bustsC : busts; if (!src.ok || !own && !EYES[faceId(F)]) return null;   // büstü olmayan yeni yüz: eski çizime düş
  const lift = [0, 0, 1, 2, 2, 1][Math.floor(t / 15) % 6], shut = t % 210 > 203 || t % 510 > 503 ? 1 : 0, base = (own ? 'c' + F.pal.skin + F.pal.hair + F.pal.cloth + JSON.stringify(F.app) : faceId(F)) + (F.face < 0 ? 'm' : ''), key = base + lift + shut + '/' + lv;
  let e = big.get(key); if (e) return e; if (big.size > 40) big.clear();
  let id = faceId(F), b, g; if (own) { const h = big.get(base) || custom(F, src, BW, BH, 2); big.set(base, h); id = h[1]; [b, g] = canvas(BW, BH); g.drawImage(h[0], 0, 0); } else { [b, g] = canvas(BW, BH); const i = FACES.indexOf(id); g.drawImage(src, i % COLS * BW, (i / COLS | 0) * BH, BW, BH, 0, 0, BW, BH); }
  if (shut) shutEyes(b, id); if (lv) bleed(b, id, lv);
  const [c, q] = canvas(BW * Q, BH * Q + 4), up = lift * 2; q.imageSmoothingEnabled = false; if (F.face < 0) { q.translate(BW * Q, 0); q.scale(-1, 1); }
  q.drawImage(b, 0, SEAM, BW, BH - SEAM, 0, SEAM * Q + 4 - (up >> 1), BW * Q, (BH - SEAM) * Q + 4); q.drawImage(b, 0, 0, BW, SEAM, 0, 4 - up, BW * Q, SEAM * Q);
  if (up) q.drawImage(b, 0, SEAM - 1, BW, 1, 0, SEAM * Q + 4 - up, BW * Q, up);
  e = { c, cx: BW * Q / 2, fy: 492 }; big.set(key, e); return e;
}
/** düello listesindeki küçük pencere: büstten 76x100 gerçek piksellik kesit */
export function clip(F, lv = 0) {
  const own = !!F.app && !/VARRO/.test(F.name), src = own ? bustsC : busts; if (!src.ok || !own && !EYES[faceId(F)]) return null; let id = faceId(F), b, g;
  if (own) [b, id] = custom(F, src, BW, BH, 2); else { [b, g] = canvas(BW, BH); const i = FACES.indexOf(id); g.drawImage(src, i % COLS * BW, (i / COLS | 0) * BH, BW, BH, 0, 0, BW, BH); }
  if (lv) bleed(b, id, lv); const [c, q] = canvas(76, 100); if (F.face < 0) { q.translate(76, 0); q.scale(-1, 1); } q.drawImage(b, -28, -8); return c;
}
/** Salon'daki büyük çerçeve: 128x144 kutuya sığan, alta oturan büst */
export function still(F) { if (!busts.ok || !EYES[faceId(F)]) return null; const [c, g] = canvas(128, 144), i = FACES.indexOf(faceId(F)); g.drawImage(busts, i % COLS * BW + 4, (i / COLS | 0) * BH, 128, BH, 0, 144 - BH, 128, BH); return c; }
