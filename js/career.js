// Kariyer modu: kendi savaşçını yarat, sokak kavgalarından efsaneye yüksel.
// Veriler ve kurallar burada; ekranlar main.js içinde (drawCreator, drawCamp...).

import { CONSCIENCE_NICKS } from './conscience.js';
export const ORIGINS = [
  { id: 'rome', name: 'ROMA', town: 'Subura', helm: 'murmillo', bonus: { str: 1 }, skins: ['#e8b48a', '#d49a70', '#b87a52'], names: ['MARCUS', 'LUCIUS', 'TITUS', 'GAIUS'], blurb: 'Makine seni ilk kez Subura\'nın dar sokaklarında uyandırdı. Arenanın sesi duvarların içinden geliyordu.' },
  { id: 'hellas', name: 'YUNAN', town: 'Pire limanı', helm: 'hellas', bonus: { agi: 1 }, skins: ['#e0b088', '#c89068', '#a87050'], names: ['NİKİAS', 'DEMOS', 'THEON', 'LYKOS'], blurb: 'İlk uyanışın Pire limanındaydı, elinde balıkçı ağları. Gymnasiondan bağırışlar geliyordu.' },
  { id: 'egypt', name: 'MISIR', town: 'Teb pazarı', helm: 'egypt', bonus: { end: 1 }, skins: ['#a0603a', '#8a5030', '#6a3a22'], names: ['NAKHT', 'PASER', 'HORİ', 'AMENİ'], blurb: 'Makine sana Teb pazarında bir sakanın bedenini verdi. Tapınak muhafızlarının talimini gizlice izledin.' },
  { id: 'north', name: 'KUZEY', town: 'Hedeby', helm: 'viking', bonus: { str: 1 }, skins: ['#f0d0b8', '#e8c0a0', '#d8a888'], names: ['ULFR', 'EİRİK', 'HİLDA', 'ARNE'], blurb: 'Hedeby\'nin buzlu iskelesinde uyandın. Soğuk sahteydi ama ellerin yine de dondu.' },
  { id: 'japan', name: 'JAPONYA', town: 'Sakai', helm: 'kabuto', bonus: { tech: 1 }, skins: ['#f0d0b0', '#e8c0a0', '#d8b090'], names: ['KENJİ', 'RYU', 'TOMOE', 'SABURO'], blurb: 'Sakai\'de bir demircinin çırağı olarak uyandın. Kılıç dövmeyi biliyorsun, kullanmayı değil.' },
  { id: 'steppe', name: 'BOZKIR', town: 'Kerulen kıyısı', helm: 'steppe', bonus: { agi: 1 }, skins: ['#d8a878', '#c89868', '#e0b088'], names: ['ALTAN', 'BATU', 'ESEN', 'BORU'], blurb: 'Kerulen kıyısında at sürülerinin arasında uyandın. Sana bir yay ve bir bıçaktan başka bir şey verilmedi.' },
  { id: 'ottoman', name: 'OSMANLI', town: 'Edirne çarşısı', helm: 'ottoman', bonus: { end: 1 }, skins: ['#e0b088', '#c8946a', '#a87050'], names: ['DOĞAN', 'YUSUF', 'HALİL', 'KASIM'], blurb: 'Makine seni Edirne çarşısında bir hamal yaptı. Pehlivan güreşlerinde kimse sırtını yere getiremedi.' },
  { id: 'teuton', name: 'GERMEN', town: 'Lübeck', helm: 'bascinet', bonus: { tech: 1 }, skins: ['#f0c8a8', '#e0b090', '#d0a080'], names: ['KONRAD', 'OTTO', 'ULRİCH', 'JAN'], blurb: 'Lübeck\'te bir zırhçının yanında uyandın. Çeliği tanırsın, nereden kırılacağını bilirsin.' },
];
export const FIGHT_STYLES = [
  { id: 'sword', name: 'KILIÇ VE KALKAN', base: 'murmillo', weapon: 'gladius', shield: 'parma', desc: 'Dengeli. Kalkan arkasından kısa ve hızlı vuruşlar.' },
  { id: 'spear', name: 'MIZRAK VE KALKAN', base: 'hoplite', weapon: 'hasta', shield: 'round', desc: 'Uzun menzil. Dipte sap darbesi ve dönen savuruş.' },
  { id: 'curved', name: 'EĞRİ KILIÇ', base: 'keshig', weapon: 'sabre', shield: 'none', desc: 'Hızlı ve akıcı. Düşen kesikler ve bilek kesikleri.' },
  { id: 'axe', name: 'BALTA VE KALKAN', base: 'viking', weapon: 'axe', shield: 'round', desc: 'Sert. Kalkan çengeli ve kemik kıran darbeler.' },
  { id: 'great', name: 'İKİ ELLİ BALTA', base: 'berserker', weapon: 'daneaxe', shield: 'none', desc: 'Yavaş ama yıkıcı. Kol bacak koparır.' },
  { id: 'katana', name: 'KATANA', base: 'samurai', weapon: 'katana', shield: 'none', desc: 'Az vuruş, ölümcül zamanlama. Savuştur ve kes.' },
  { id: 'longsword', name: 'UZUN KILIÇ', base: 'teuton', weapon: 'longsword', shield: 'none', desc: 'Zırh delici. Yarım kılıç ve kabza darbeleri.' },
  { id: 'mace', name: 'GÜRZ VE KALKAN', base: 'viking', weapon: 'mace', shield: 'round', desc: 'Kalkan ve miğfer ezer. Yavaş ama sarsıcı.' },
];
export const MOTIVES = [
  { id: 'debt', name: 'BORÇ', text: 'Baban istasyona borçlu öldü. Borç şimdi senin ve faizi her gün büyüyor. Kardeşin borç karşılığı bir kapsülde uyutuluyor.' },
  { id: 'revenge', name: 'İNTİKAM', text: 'Ağabeyin makineye bağlandı ve bir daha uyanmadı. Onu simülasyonda yenen savaşçının adı şimdi her ekranda: SEVERUS.' },
  { id: 'glory', name: 'ŞAN', text: 'Milyarlarca ekran var. Bir gün hepsinde senin yüzün olacak ve çocuklar senin hareketlerini taklit edecek.' },
  { id: 'freedom', name: 'ÖZGÜRLÜK', text: 'İstasyonda borç kölesi olarak doğdun. Şirket sözleşmeni elinde tutuyor: yeterince izleyici getirirsen serbestsin.' },
];
export const APPEAR = {
  hair: ['KISA', 'UZUN', 'KEL', 'TOPUZ', 'ÖRGÜ', 'İBİK'],
  hairColor: ['#1a120e', '#3a2414', '#6a3a1e', '#a8642a', '#d8a848', '#e8e0d8', '#7a1a12'],
  beard: ['YOK', 'KISA', 'UZUN', 'BIYIK'],
  cloth: ['#8a2a22', '#2a4a8a', '#3a6a3a', '#6a3a7a', '#c8a040', '#2a2a2a', '#e8e0d0', '#1e6a6a'],
};

// ---------------- eşyalar ----------------
export const TIERS = [
  { name: 'PASLI', bonus: 0, price: 0 }, { name: 'DEMİR', bonus: 0.08, price: 70 }, { name: 'ÇELİK', bonus: 0.16, price: 180 },
  { name: 'USTA İŞİ', bonus: 0.26, price: 420 }, { name: 'EFSANEVİ', bonus: 0.38, price: 950 },
];
const WEAPON_NAMES = { gladius: 'GLADIUS', hasta: 'MIZRAK', sabre: 'KILIÇ', axe: 'BALTA', daneaxe: 'İKİ ELLİ BALTA', katana: 'KATANA', longsword: 'UZUN KILIÇ', mace: 'GÜRZ',
  sica: 'SİCA', dory: 'DORY', xiphos: 'KSİFOS', kopis: 'KOPİS', khopesh: 'HOPEŞ', yatagan: 'YATAĞAN', kilij: 'PALA', naginata: 'NAGİNATA', yari: 'YARİ', nodachi: 'NODAÇİ',
  poleaxe: 'TEBER', falchion: 'FALKATA', trident: 'ÜÇ DİŞLİ', teber: 'TEBER', hammer: 'ÇEKİÇ', vsword: 'VİKİNG KILICI', jida: 'CİDA', sefax: 'MISIR BALTASI', arming: 'ŞÖVALYE KILICI', club: 'TOPUZ', harpe: 'HARPE', bident: 'İKİ DİŞLİ' };
const TWO_HANDED = ['daneaxe', 'katana', 'longsword', 'naginata', 'yari', 'nodachi', 'poleaxe', 'teber', 'trident', 'jida', 'bident'];
// silah türü → hangi hareket setiyle dövüşülür
export const WEAPON_BASE = { gladius: 'murmillo', sica: 'thraex', hasta: 'hoplite', dory: 'hoplite', jida: 'hoplite', yari: 'hoplite', trident: 'hoplite', bident: 'hoplite',
  sabre: 'keshig', kilij: 'keshig', yatagan: 'janissary', falchion: 'polish', axe: 'viking', mace: 'viking', hammer: 'viking', club: 'viking', sefax: 'viking', vsword: 'viking',
  daneaxe: 'berserker', poleaxe: 'teuton', teber: 'berserker', naginata: 'samurai', katana: 'samurai', nodachi: 'ronin', longsword: 'teuton', arming: 'teuton',
  xiphos: 'spartan', kopis: 'spartan', harpe: 'spartan', khopesh: 'medjay' };
export const weaponName = (w, tier = 0) => TIERS[tier].name + ' ' + (WEAPON_NAMES[w] || w.toUpperCase());
export const twoHanded = w => TWO_HANDED.includes(w);
export const SHOP_WEAPONS = ['gladius', 'hasta', 'sabre', 'axe', 'daneaxe', 'katana', 'longsword', 'mace', 'khopesh', 'yatagan', 'naginata', 'kopis', 'nodachi', 'poleaxe', 'kilij', 'yari'];
export const ARMORS = [
  { id: 'rags', name: 'PAÇAVRA', body: 'bare', legs: 'trousers', armor: 0, speed: 0, price: 0 },
  { id: 'tunic', name: 'KALIN TUNİK', body: 'tunic', legs: 'trousers', armor: 0.05, speed: 0, price: 50 },
  { id: 'leather', name: 'DERİ ZIRH', body: 'gi', legs: 'trousers', armor: 0.09, speed: 0, price: 150 },
  { id: 'mail', name: 'ZİNCİR ZIRH', body: 'mail', legs: 'mail', armor: 0.15, speed: -0.03, price: 380 },
  { id: 'plate', name: 'LEVHA ZIRH', body: 'armor', legs: 'mail', armor: 0.23, speed: -0.06, price: 900 },
];
export const HELMS = [
  { id: 'none', name: 'BAŞI AÇIK', helm: null, armor: 0, price: 0 },
  { id: 'cap', name: 'DERİ BAŞLIK', helm: 'thraex', armor: 0.03, price: 60 },
  { id: 'viking', name: 'BURUN KORUMALI MİĞFER', helm: 'viking', armor: 0.05, price: 140 },
  { id: 'hellas', name: 'KORİNT MİĞFERİ', helm: 'hellas', armor: 0.06, price: 220 },
  { id: 'kabuto', name: 'KABUTO', helm: 'kabuto', armor: 0.06, price: 240 },
  { id: 'murmillo', name: 'GLADYATÖR MİĞFERİ', helm: 'murmillo', armor: 0.08, price: 320 },
  { id: 'bascinet', name: 'BASİNET', helm: 'bascinet', armor: 0.09, price: 420 },
  { id: 'greathelm', name: 'KOVA MİĞFER', helm: 'greathelm', armor: 0.11, price: 600 },
];
export const SHIELDS = [
  { id: 'none', name: 'KALKANSIZ', shield: 'none', price: 0 },
  { id: 'parma', name: 'KÜÇÜK KALKAN', shield: 'parma', price: 40 },
  { id: 'round', name: 'YUVARLAK KALKAN', shield: 'round', price: 110 },
  { id: 'heater', name: 'ŞÖVALYE KALKANI', shield: 'heater', price: 260 },
  { id: 'scutum', name: 'SCUTUM', shield: 'scutum', price: 340 },
];

// ---------------- yetenekler ----------------
export const SKILLS = [
  { id: 'str', name: 'GÜÇ', desc: 'Her puan %5 hasar', perks: [[3, 'KASAP', 'Uzuv koparma şansı %50 artar'], [6, 'KALKAN KIRAN', 'Kalkana %50 daha fazla hasar'], [9, 'DEV', 'Ağır vuruşlar her zaman yere serer']] },
  { id: 'agi', name: 'ÇEVİKLİK', desc: 'Her puan %2.5 hız', perks: [[3, 'RÜZGÂR', 'Kaçış daha az dayanıklılık harcar'], [6, 'AKROBAT', 'Havadan saldırılar %30 güçlü'], [9, 'GÖLGE', 'Kaçışın ardından kusursuz karşı saldırı']] },
  { id: 'end', name: 'DAYANIKLILIK', desc: 'Her puan zırh ve soluk', perks: [[3, 'DEMİR DERİ', 'Kanama yarıya iner'], [6, 'SON NEFES', 'Her dövüşte bir kez ölümcül darbeden 1 canla kalkarsın'], [9, 'YIKILMAZ', 'Sersemleme yarıya iner']] },
  { id: 'tech', name: 'TEKNİK', desc: 'Her puan daha geniş kombo penceresi', perks: [[3, 'USTA ZİNCİR', 'Kombo penceresi çok daha geniş'], [6, 'KUSURSUZ', 'Kusursuz vuruşlar %15 güçlü'], [9, 'EFSANE', 'Özel hareket iki kat hızlı dolar']] },
];
export const MAX_SKILL = 10;
export const xpFor = lvl => Math.round(90 * Math.pow(lvl, 1.35));
export function perksOf(c) {
  const out = new Set();
  for (const sk of SKILLS) for (const [lv, name] of sk.perks) if ((c.skills[sk.id] || 0) >= lv) out.add(name);
  return out;
}

// ---------------- rakip ustalığı ----------------
// İlerleyen bölümlerde rakipler oyuncunun yeteneklerinden taşır: aynı rakip hep aynı ustalıkla gelir. Efendiler bir fazla ve SON NEFES alır.
const MASTERY = ['DEMİR DERİ', 'KASAP', 'KALKAN KIRAN', 'RÜZGÂR', 'YIKILMAZ', 'USTA ZİNCİR', 'DEV', 'EFSANE'];
export function rivalMastery(ch, title, boss, shielded = true) {
  const n = (ch >= 4) + (ch >= 8) + (ch >= 12) + (boss && ch >= 4 ? 1 : 0), out = boss && ch >= 5 ? ['SON NEFES'] : []; let h = 7; for (const x of title) h = h * 31 + x.charCodeAt(0) >>> 0;
  const pool = MASTERY.filter(p => (p !== 'KALKAN KIRAN' || shielded) && (ch >= 8 || p !== 'DEV' && p !== 'EFSANE'));
  while (out.length < n && pool.length) out.push(pool.splice(h % pool.length, 1)[0]), h = h * 31 + 11 >>> 0;
  return out;
}
// Kolay ve Normal, geç bölümlerde donanımın gerisinde kalmasın: kazanç bölümle büyür, Zor'a eklenmez.
export const lateEdge = (ch, dif) => { const k = Math.max(0, ch - 3) / 12 * ({ easy: 1, normal: .5 }[dif] || 0); return { dmg: 1 + .5 * k, armor: .12 * k }; };

// ---------------- lakaplar ----------------
export const NICKNAMES = [
  { name: 'ÇAYLAK', test: c => true },
  { name: 'SOKAK KÖPEĞİ', test: c => c.record.w >= 3 },
  { name: 'KASAP', test: c => c.deeds.severs >= 6 },
  { name: 'KAFA AVCISI', test: c => c.deeds.heads >= 5 },
  { name: 'KALKAN KIRAN', test: c => c.deeds.shields >= 8 },
  { name: 'KUSURSUZ', test: c => c.deeds.perfects >= 40 },
  { name: 'YENİLMEZ', test: c => c.deeds.streak >= 8 },
  { name: 'YARALI', test: c => c.scars.length >= 3 },
  { name: 'KALABALIĞIN GÖZDESİ', test: c => c.fame >= 400 },
  { name: 'DİYARLARIN KILICI', test: c => c.chapter >= 6 },
  { name: 'EFSANE', test: c => c.done },
  ...CONSCIENCE_NICKS,
];
export const earnedNicknames = c => NICKNAMES.filter(n => n.test(c)).map(n => n.name);
export const SCARS = ['YANAK', 'KAŞ', 'GÖZ', 'BURUN', 'ÇENE'];

// ---------------- hikâye ----------------
export const MENTOR = 'USTA VARRO';
export const RIVAL = 'SEVERUS';
// Son Arena: her diyar ARES istasyonundaki makinenin bir simülasyonu. Sokak, köken diyarı, güce göre diğerleri,
// sonra gerçek dünya (plazma dojosu) ve en son makinenin çekirdeği (Olimpos).
export function careerPath(origin, order) {
  const rest = order.filter(id => !['alley', 'olympus', 'plasma', origin].includes(id) && CH_TEXT.chapters[id]);
  return ['alley', origin, ...rest, 'plasma', 'olympus'];
}
export const CH_TEXT = {
  prologue: [
    { title: 'ARES İSTASYONU', sub: 'YIL 3077', text: 'Dünyanın üstünde dönen istasyonun adı ARES. İçinde bir makine var: tarihteki bütün büyük savaşçıları kayıtlardan yeniden kuruyor. Milyarlarca insan her gece onları dövüşürken izliyor.' },
    { title: 'ARES İSTASYONU', sub: 'USTA VARRO', text: 'Varro makineye bağlanıp aklı yerinde dönen tek şampiyon. Kolunu orada bıraktı. Kabloları enseine takarken fısıldadı: İçerideki acı gerçek. Ama içerideki her şey gerçek değil.' },
    { title: 'ARES İSTASYONU', sub: 'SİSTEM', text: 'BAĞLANTI KURULDU. Hoş geldin aday. Kazanırsan ödülün senin. Kaybedersen bir sonraki dövüşe kadar uyanmazsın.' },
  ],
  chapters: {
    alley: { era: 'SOKAK KAVGALARI', intro: 'İlk simülasyon: bir meyhanenin arkası, yağmur ve çamur. Varro\'nun sesi kulağında: Makine seni önce sokakta dener. Sokakta ayakta kalanı arenaya alır.', outro: 'Çete başı yerde. Bir an her şey dondu, yağmur damlaları havada asılı kaldı. SİSTEM: ADAY ONAYLANDI. Varro\'nun sesinde ilk kez bir gülümseme vardı.' },
    rome: { era: 'KOLEZYUM', intro: 'Kolezyum. Tribündeki her yüz bir izleyicinin avatarı. Bir lanista seni süzdü: Varro\'nun öğrencisi mi? Bakalım kaç dövüş dayanacak.', outro: 'Kalabalık adını haykırıyor. Tribünlerin en üstünde siyah zırhlı biri kıpırdamadan seni izliyor. Yüzü bir an karıncalandı: Severus.' },
    hellas: { era: 'ATTİKA', intro: 'Attika kıyısı. Hoplitlerin kalkan duvarı karşında. Varro: Bunlar gerçekten yaşamış adamların kayıtları. Her biri bir zamanlar senin kadar korktu.', outro: 'Kıyı senin. Ufuk bir an kare kare kırıldı, sonra düzeldi. Varro: Gördün mü? Makine yoruluyor.' },
    egypt: { era: 'NİL TAPINAĞI', intro: 'Nil tapınağı. Kum kızgın ama ayağının altındaki her kum tanesi aynı deseni tekrarlıyor.', outro: 'Firavun sana altın bir bilezik verdi. İçine bir seri numarası kazınmış. Varro sustu: Severus\'unkinde de aynısı vardı.' },
    pirate: { era: 'KARAYİPLER', intro: 'Karayipler. Güverte dalgayla yatıyor. Varro: Makine dövüşleri en çok izlenenlerden seçer. Kan ne kadar çoksa izleyici o kadar çok.', outro: 'Kaptanın kılıcı denize düştü ve suya değmeden kayboldu. İzleyici sayısı ilk kez bir milyarı geçti.' },
    north: { era: 'FİYORT', intro: 'Fiyort. Kar diz boyu. Jarlın adamları seni bir av gibi izliyor. Soğuk gerçek değil, dedi Varro. Ama titremen gerçek.', outro: 'Skaldlar adını söylemeye başladı. Varro\'nun sesi bir an kesildi. Geri geldiğinde nefes nefeseydi: Biri bağlantımı koparmaya çalışıyor.' },
    boxing: { era: 'NEON RİNG', intro: 'Neon ışıklar, kameralar, ipler. Burada silah yok. Varro: Bu bölümü şirket kendisi yazdı. Seyirci gerçek, yumruklar gerçek, kemer sahte.', outro: 'Kemer senin. Kameraların arkasında takım elbiseli adamlar not alıyor. Hiçbirinin yüzü yok.' },
    japan: { era: 'KYOTO', intro: 'Kyoto avlusu. Kimse bağırmaz, Varro bile susuyor. Burada tek bir kesik yeter.', outro: 'Daimyo sana bir kılıç hediye etti. Kınında senin adın yazılı. Sen daha gelmeden yazılmış.' },
    steppe: { era: 'BOZKIR', intro: 'Uçsuz bucaksız çimen. Ne kadar at sürersen sür, ufuk hep aynı uzaklıkta.', outro: 'Noyan seni çadırında ağırladı. Severus\'un geçen sezon burada bir keşiği sildiğini anlattı. Öldürmedi, sildi.' },
    ninja: { era: 'BAMBU GECESİ', intro: 'Bambu gecesi. Ay ışığı titriyor. Varro: Buradaki gölgeleri makine çizmedi. Görmediği tek yer belki de burası.', outro: 'Shinobi son nefesinde avucuna bir şey bıraktı: istasyonun haritası. Çekirdeğe giden yol işaretlenmiş.' },
    ottoman: { era: 'EDİRNE', intro: 'Edirne meydanı. Mehterin davulu göğsünde atıyor. Varro: Ritme uy. Davulla inen vuruş ağır gelir.', outro: 'Ağanın börkü yerde. Meydan senin adını konuşuyor. SİSTEM: ŞAMPİYONLUK ELEMESİNE ÇAĞRILDIN.' },
    cyber: { era: 'NEO İSTANBUL', intro: 'Neo İstanbul, 2077. Yağmur, neon, kıvılcım saçan kollar. Gerçek dünyaya en yakın simülasyon. Reklam panolarında senin yüzün var.', outro: 'Ağ koşucusu ölürken fısıldadı: Bir sonraki kapı simülasyon değil. Kabloların ucundaki dünya.' },
    teuton: { era: 'MARİENBURG', intro: 'Marienburg. Yağmur zırhlardan akıyor. Çelik düz kesiği umursamaz, dedi Varro. Aralığı bul.', outro: 'Büyük usta yerde. Miğferini açtın: zırhın içi boş. Hiç dolu olmamış.' },
    tilt: { era: 'TURNUVA', intro: 'Borazanlar çalıyor. Varro atın yularını tuttu: Tek bir an, dedi. Mızrağı o an indir.', outro: 'Kraliçenin mendili senin için sallandı. Sonra kraliçe, atlar ve tribünler yavaşça beyaza döndü. Geriye tek bir kapı kaldı.' },
    plasma: { era: 'GERÇEK DÜNYA', intro: 'Gözlerini açtın. Kablo yok, ekran yok. ARES\'in kendi dojosu, bu sefer gerçek. Şirketin muhafızları plazma kılıçlarıyla karşında. Burada ölürsen uyanamazsın.', outro: 'Muhafızlar yerde, yanık kokusu gerçek. Varro koridorun ucunda tek koluyla el sallıyor: Çekirdek aşağıda. Son bir kez bağlanman gerek.' },
    olympus: { era: 'MAKİNENİN ÇEKİRDEĞİ', intro: 'Makinenin çekirdeği. Mermer, bulutlar ve tahtlarda tanrılar: sistemi yönetenlerin avatarları. Severus son basamakta. Bütün çağların şampiyonları onun içinde.', outro: 'Severus dağıldı ve bu sefer geri toplanmadı. Tanrılar ayağa kalktı: YENİ ŞAMPİYON. Varro\'nun sesi: Fişi çek. Kabloyu tuttun ve çektin. Milyarlarca ekran karardı.' },
  },
  rivalLines: [
    'Severus\'un yüzü bir an titredi, altında başka yüzler göründü. Bu sokak köpeği mi beni yenecek?',
    'Severus kılıcını yere sapladı. Seni kaydettim, dedi. Her hareketini biliyorum.',
    'Severus düşerken görüntüsü dağıldı, bir saniye sonra yeniden toplandı. Sesi hiç değişmemişti: Güncelleniyorum.',
  ],
  motive: {
    debt: { start: 'Şirketin tahsildarı sözleşmeyi önüne koydu. Her zafer borcundan düşecek. Kardeşin ancak borç bitince uyanacak.', end: 'Borç ekranı sıfırı gösterdi. Kardeşin kapsülde gözlerini açtı ve adını söyledi.' },
    revenge: { start: 'Ağabeyinin kapsülünün camına elini koydun. Severus\'u bulana kadar geri dönmeyeceksin.', end: 'Severus silindi. Ağabeyinin kapsülüne döndün. İlk kez makinenin uğultusu yoktu, sadece kendi nefesin vardı.' },
    glory: { start: 'Kayıt formuna gerçek adını yazdın. Takma ad kullanmadın. Herkes bilsin istedin.', end: 'Ekranlar kararmadan önceki son görüntü senin yüzündü. Sokaklarda çocuklar hâlâ seni oynuyor.' },
    freedom: { start: 'Şirket temsilcisi sözleşmeni göğsüne bastırdı. Yeterince izleyici getir, dedi.', end: 'Sözleşmen bir veriydi. Fişi çekince o da silindi. İstasyonun camından ilk kez yıldızlara baktın.' },
  },
};

// ---------------- kariyer kaydı ----------------
const KEY = 'lastgrain.career.v1';
export function newCareer({ name, origin, style, look, motive }) {
  const st = FIGHT_STYLES.find(s => s.id === style) || FIGHT_STYLES[0];
  const o = ORIGINS.find(x => x.id === origin) || ORIGINS[0];
  const skills = { str: 0, agi: 0, end: 0, tech: 0 };
  for (const k in o.bonus) skills[k] += o.bonus[k];
  return {
    v: 1, name: name || o.names[0], nickname: 'ÇAYLAK', origin: o.id, style: st.id, motive, look,
    level: 1, xp: 0, sp: 1, skills, gold: 30, fame: 0, step: 0, chapter: 0, done: false,
    inv: { weapons: [{ w: st.weapon, tier: 0 }], armors: ['rags'], helms: ['none'], shields: [st.shield === 'none' ? 'none' : 'parma', 'none'] },
    eq: { weapon: 0, armor: 'rags', helm: 'none', shield: st.shield === 'none' ? 'none' : 'parma' },
    scars: [], record: { w: 0, l: 0 }, deeds: { severs: 0, heads: 0, shields: 0, perfects: 0, streak: 0 }, seenStory: [], lastFight: null,
  };
}
export function loadCareer() { try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.v === 1 ? c : null; } catch { return null; } }
export function saveCareer(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch { return false; } }
export function clearCareer() { try { localStorage.removeItem(KEY); } catch {} }

// dövüş sonucu: XP, altın, ün, ganimet, yara izi
export function settle(c, r) {
  const ch = c.chapter, out = { xp: 0, gold: 0, fame: 0, loot: null, scar: null, levels: 0, nick: [] };
  const before = new Set(earnedNicknames(c));
  if (r.won) {
    out.xp = Math.round((40 + ch * 18) * (r.grade === 'Altın' ? 1.4 : r.grade === 'Gümüş' ? 1.15 : 1) * (r.boss ? 1.6 : 1));
    out.gold = Math.round((18 + ch * 14) * (r.boss ? 2.2 : 1) + r.styles * 3);
    out.fame = Math.round(8 + ch * 4 + (r.boss ? 20 : 0) + (r.finisher ? 6 : 0) + r.styles * 2);
    c.record.w++; c.deeds.streak++;
    if (Math.random() < (r.boss ? 0.85 : 0.4)) {
      const tier = Math.min(4, Math.floor(ch / 3) + (r.boss ? 1 : 0) + (Math.random() < 0.25 ? 1 : 0));
      out.loot = { w: r.rivalWeapon, tier };
      if (r.rivalWeapon && !c.inv.weapons.some(x => x.w === out.loot.w && x.tier >= tier)) c.inv.weapons.push(out.loot); else out.loot = null;
    }
  } else {
    out.xp = Math.round(12 + ch * 5); out.gold = 5; out.fame = 1;
    c.record.l++; c.deeds.streak = 0;
    if (Math.random() < (r.finished ? 0.55 : 0.25)) { const free = SCARS.filter(s => !c.scars.includes(s)); if (free.length) { out.scar = free[Math.floor(Math.random() * free.length)]; c.scars.push(out.scar); out.fame += 3; } }
  }
  c.deeds.severs += r.severs || 0; c.deeds.heads += r.heads || 0; c.deeds.shields += r.shields || 0; c.deeds.perfects += r.perfects || 0;
  c.xp += out.xp; c.gold += out.gold; c.fame += out.fame;
  while (c.xp >= xpFor(c.level)) { c.xp -= xpFor(c.level); c.level++; c.sp += 2; out.levels++; }
  out.nick = earnedNicknames(c).filter(n => !before.has(n));
  return out;
}
