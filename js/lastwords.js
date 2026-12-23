// Diz çöken rakibin sözü: bağışla / öldür kararı verilirken ekranın altında çıkar (drawLastWords, main.js).
// Üç kaynak: heroes.js içindeki sözü zaten yenilgi ya da ölüm anına ait olanlar (FROM_HERO), burada kaynağıyla yazılanlar (OWN),
// gerisi için o diyarın gerçek teslim olma âdeti (CUSTOM, kişiye söz atfetmez). Gerçek kişiye söz uydurma.
import { HEROES } from './heroes.js';

const FROM_HERO = {
  alley: ['ÇETE BAŞI', 'AMERİKALI', 'BOĞUCU'], north: ['KALKANCI'], boxing: ['AĞIR SIKLET', 'BOSTONLU'], japan: ['AŞİGARU', 'DAİMYO KILICI', 'HEİKE PRENSİ'],
  egypt: ['SAVAŞ ARABACISI', 'SÜRGÜN SARAYLI'], tilt: ['MAVİ ŞÖVALYE', 'GEZGİN ŞÖVALYE', 'SARAY DÜELLOCUSU', 'ORLÉANS BAKİRESİ'], pirate: ['KORSAN', 'KORSAN KAPTAN'], ninja: ['SHİNOBİ', 'RONİN AVCISI'],
};
const OWN = {
  hellas: {
    'KRAL MUHAFIZI': { t: ['Kahvaltınızı edin. Akşam yemeğini Hades\'te yiyeceğiz.', 'Eat your breakfast. Tonight we dine in Hades.'], src: ['Leonidas, Termopylai. Plutarkhos, Spartalıların Sözleri', 'Leonidas, Thermopylae. Plutarch, Sayings of Spartans'] },
    'KOPİS SAVAŞÇISI': { t: ['En güçlüye.', 'To the strongest.'], d: true, src: ['İskender, imparatorluğu kime bıraktığı sorulunca. Arrianos 7.26', 'Alexander, asked to whom he left his empire. Arrian 7.26'] },
  },
  north: {
    'MIZRAKÇI': { t: ['Hayatım buna bağlı.', 'My life lies on it.'], src: ['Gunnar, kopan yay kirişi için saç isterken. Njáll Destanı, 76', 'Gunnar, asking for hair to mend his bowstring. Njal\'s Saga, 76'] },
    'JARL': { t: ['Silahlar çarpışırken kalkanın ardına büzülmeyiz.', 'When weapons clash we do not crouch behind the shield.'], src: ['Harald Hardrada\'nın dizesi, Stamford Bridge, 1066', 'Verse of Harald Hardrada, Stamford Bridge, 1066'] },
  },
  olympus: { 'AKHİLLEUS': { t: ['Zeus ne zaman isterse, kaderimi o zaman kabul edeceğim.', 'My fate I will accept whenever Zeus wills to bring it.'], src: ['Akhilleus. İlyada 22.365', 'Achilles. Iliad 22.365'] } },
};
const BLADE = { t: ['Sağ eldivenini çıkarıp uzattı. Fransa kralı Jean da Poitiers\'de böyle teslim olmuştu.', 'The right gauntlet comes off and is held out to you. King John of France yielded this way at Poitiers.'], src: ['Froissart, 1356', 'Froissart, 1356'] };
const NAMELESS = { t: ['Boynunu uzattı ve adını söylemedi. Heike anlatısında genç Atsumori de söylememişti.', 'The neck is offered, the name is not. In the Tale of the Heike young Atsumori would not give his either.'], src: ['Heike Monogatari, 9. kitap', 'The Tale of the Heike, book 9'] };
const CUSTOM = {
  rome: { t: ['Sağ elinin işaret parmağını kaldırdı. Yenilen gladyatör merhameti böyle isterdi.', 'One finger of the right hand goes up. This is how a beaten gladiator asked for mercy.'], src: ['Ad digitum', 'Ad digitum'] },
  hellas: { t: ['İşaret parmağını kaldırdı. Pankreasta bunun tek anlamı vardı: yenildim.', 'The index finger goes up. In the pankration it meant one thing only: I am beaten.'], src: ['Yunan vazo resimleri', 'Greek vase paintings'] },
  egypt: { t: ['İki elini birden havaya kaldırdı. Tapınak duvarlarındaki yenilenler hep böyle durur.', 'Both hands go up together. The defeated on the temple walls always stand like this.'], src: ['Medinet Habu kabartmaları', 'Reliefs at Medinet Habu'] },
  north: { t: ['Saçını eliyle topladı. Jomsvikinglerin en genci de saçına kan bulaşmasın istemişti.', 'The hair is gathered in one hand. The youngest of the Jomsvikings did not want blood on his either.'], src: ['Jomsvikingler Destanı', 'Saga of the Jomsvikings'] },
  steppe: { t: ['Kemerini boynuna astı, börkünü eline aldı. Temuçin de kutsal dağın önünde böyle diz çökmüştü.', 'Belt hung round the neck, hat in hand. Temujin knelt this way before the sacred mountain.'], src: ['Moğolların Gizli Tarihi, 103', 'Secret History of the Mongols, 103'] },
  ottoman: { t: ['Aman, dedi. Canını bağışlamanın adı da aynı kelime: aman vermek.', 'Aman. The word that begs for mercy is also the word for granting it.'], src: ['Osmanlıca', 'Ottoman Turkish'] },
  pirate: { t: ['Quarter! Denizde canını isteyen bunu bağırırdı. Kırmızı bayrak çekenden boşuna istenirdi.', 'Quarter! That was the cry of those who wanted to live. Under a red flag it was often cried in vain.'], src: ['Korsan bayrakları, 18. yüzyıl', 'Pirate flags, 18th century'] },
  alley: { t: ['Köşesinden bir sünger uçtu. Çıplak yumruk günlerinde teslim işareti buydu.', 'A sponge comes flying from the corner. In the bare knuckle days that was the sign of surrender.'], src: ['The Era gazetesi, 1845', 'The Era, London, 1845'] },
  boxing: { t: ['Köşesinden havlu uçtu. Karar yine de senin.', 'The towel comes in from the corner. The choice is still yours.'], src: ['Havlu atmak, 1900\'lerin başı', 'Throwing in the towel, early 1900s'] },
  olympus: { t: ['Yarasından kan değil ikhor akıyor. Homeros, tanrıların damarında bunun dolaştığını söyler.', 'It is not blood that runs from the wound but ichor. Homer says this is what flows in the gods.'], src: ['İlyada 5.340', 'Iliad 5.340'] },
  teuton: BLADE, tilt: BLADE, japan: NAMELESS, ninja: NAMELESS,
  plasma: { t: ['Kılıcının ışığı söndü. Burada kayıt yok, geri dönüş yok.', 'The light of the blade goes out. There is no recording here, and no coming back.'] },
  cyber: { t: ['Gözlerinde kırmızı bir yazı yanıp sönüyor: KAYIT SİLİNSİN Mİ?', 'Red letters blink in the eyes: DELETE THIS RECORD?'] },
};
const SEV = { t: ['Durma. Ben hep geri dönüyorum.', 'Go on. I always come back.'], say: true }, SEV_END = { t: ['Bu sefer dönmeyeceğim. İkimiz de biliyoruz.', 'I will not come back this time. We both know it.'], say: true };

// { t: [tr, en], src, say: söz mü anlatım mı, d: rivayet }
export function lastWords(realm, title, sev = false) {
  if (sev) return realm === 'olympus' ? SEV_END : SEV;
  const own = OWN[realm]?.[title]; if (own) return { ...own, say: true };
  if (FROM_HERO[realm]?.includes(title)) { const q = HEROES[realm]?.[title]?.q; if (q) return { t: q.t, src: [0, 1].map(i => q.by[i] + '. ' + q.src[i]), d: q.d, say: true }; }
  return CUSTOM[realm] || null;
}
export const selfTest = realms => realms.every(r => CUSTOM[r]) && Object.entries(FROM_HERO).every(([r, l]) => l.every(t => HEROES[r]?.[t]?.q)) && Object.entries(OWN).every(([r, o]) => Object.keys(o).every(t => HEROES[r]?.[t] || r === 'olympus')) && [...Object.values(CUSTOM), ...Object.values(OWN).flatMap(o => Object.values(o))].every(w => w.t.length === 2 && w.t[0] && w.t[1]);
