// Kamp olayları: kariyerde dövüşler arasında çıkan kısa, seçimli sahneler. Ekran main.js içinde (drawEvent).
// Metinler [tr, en] çifti. `src` olan olay gerçek bir yazıta ya da metne dayanır: kaynağı olmayan alıntı yazma,
// efsaneyse `legend: true` koy (RİVAYET diye gösterilir). `when` yoksa olay her zaman çıkabilir.
// fx: gold, fame, sp hemen verilir. next yalnız bir sonraki dövüşü etkiler (dmg, speed, regen çarpan; armor toplam).
// bounty: { want: 'kill' | 'spare', ... } sonraki zaferde seçim tutarsa ödenir.
import { fateOf } from './conscience.js';

const spared = c => fateOf(c).last?.m === true, killed = c => fateOf(c).last?.m === false;
export const EVENTS = [
  { id: 'ash', title: ['KÜLLÜ SU', 'WATER AND ASHES'], src: ['Plinius, Doğa Tarihi 36.203', 'Pliny, Natural History 36.203'],
    text: ['Varro ocaktan aldığı külü suya karıştırıp uzattı. Adaşım yazmış bunu, dedi: Ocağın senin ecza dolabındır. Gladyatörler dövüşten sonra içermiş, faydası görülürmüş.', 'Varro stirs ash from the fire into a cup of water. A namesake of mine wrote this down, he says: your hearth is your medicine chest. Gladiators drank it after a fight, and it was seen to help them.'],
    opts: [
      { label: ['BİR DİKİŞTE İÇ', 'DRINK IT IN ONE GO'], res: ['Tadı yanmış ev gibi. Ama sabah kalktığında kolların hafifti.', 'It tastes like a house on fire. But in the morning your arms feel light.'], fx: { next: { regen: 1.25 } } },
      { label: ['ÇADIR KOMŞUNA SAT', 'SELL IT TO THE NEXT TENT'], res: ['Komşun bunu şampiyon içkisi sandı ve iki kat ödedi. Varro üç gün seninle konuşmadı.', 'Your neighbour takes it for a champion\'s drink and pays double. Varro does not speak to you for three days.'], fx: { gold: 45 } }] },
  { id: 'diodoros', when: spared, title: ['DİODOROS\'UN TAŞI', 'THE STONE OF DIODOROS'], src: ['Diodoros\'un mezar taşı, Amisos (Samsun), 2-3. yüzyıl', 'Tombstone of Diodoros, Amisos (Samsun, Turkey), 2nd-3rd century'],
    text: ['Makine kampın kenarına bir mezar taşı koymuş. Varro okudu: Rakibim Demetrios\'u yere serdim ama onu hemen öldürmedim. Beni öldüren, ölümcül kader ve başhakemin kurnaz ihanetiydi.', 'The machine has set a tombstone at the edge of the camp. Varro reads it out: I felled my rival Demetrios, but did not kill him at once. It was murderous fate and the cunning treachery of the chief referee that killed me.'],
    opts: [
      { label: ['ONU MERHAMETİ ÖLDÜRDÜ', 'MERCY KILLED HIM'], res: ['Taşa bir daha bakmadın. Bir sonraki rakibin ayağa kalkmasını beklemeyeceksin.', 'You do not look at the stone again. The next one will not be given time to stand up.'], fx: { next: { dmg: 1.1 } } },
      { label: ['ONU HAKEM ÖLDÜRDÜ', 'THE REFEREE KILLED HIM'], res: ['Varro başını salladı. O zaman kimseye güvenme, dedi. Düdük çalana kadar kalkanın yukarıda kalsın.', 'Varro nods. Then trust nobody, he says. Keep your shield up until it is truly over.'], fx: { next: { armor: .06 } } }] },
  { id: 'urbicus', when: killed, title: ['URBİCUS\'UN ÖĞÜDÜ', 'THE ADVICE OF URBICUS'], src: ['Secutor Urbicus\'un mezar taşı, Milano (CIL V 5933)', 'Tombstone of the secutor Urbicus, Milan (CIL V 5933)'],
    text: ['Bir taş daha: Urbicus, on üç dövüş, yirmi iki yaşında öldü. Altında bir öğüt var: Kimi yendiysen onu öldür. Varro mırıldandı: Demek bir kere öldürmemiş.', 'Another stone: Urbicus, thirteen fights, dead at twenty-two. Below it, a piece of advice: whoever you defeat, kill him. Varro mutters: so there was one time he did not.'],
    opts: [
      { label: ['ÖĞÜDÜNÜ TUT', 'TAKE HIS ADVICE'], res: ['Parmağını harflerin üstünde gezdirdin. Elin artık titremiyor.', 'You run a finger over the letters. Your hand has stopped shaking.'], fx: { next: { dmg: 1.1 } } },
      { label: ['KIZLARINA ACI', 'PITY HIS DAUGHTERS'], res: ['Taşta iki kızının adı da yazıyor. O gece uzun zamandır ilk kez deliksiz uyudun.', 'The stone names his two daughters as well. That night you sleep through for the first time in a long while.'], fx: { next: { regen: 1.25 } } }] },
  { id: 'aias', when: c => fateOf(c).spared >= 4, title: ['CAN KURTARAN AİAS', 'AIAS, WHO SAVED LIVES'], src: ['Gladyatör Aias\'ın mezar taşı, Taşoz', 'Tombstone of the gladiator Aias, Thasos'],
    text: ['Bu taştaki adam övünmüş, ama öldürdükleriyle değil: Beni hiçbir rakip öldürmedi, kendi ecelimle öldüm. Nice canı da zorunlu ölümden kurtarmış. Varro sana baktı: Seninkine ne yazacaklar?', 'The man on this stone is proud, but not of his dead: no opponent killed me, I died on my own. He also saved many souls from a forced death. Varro looks at you: what will they write on yours?'],
    opts: [
      { label: ['AYNISINI YAZSINLAR', 'THE SAME THING'], res: ['Söylediğin kampta duyuldu. Bağışladıklarından ikisi ateşine odun getirdi.', 'Word of it goes round the camp. Two of the men you spared bring wood for your fire.'], fx: { fame: 25, next: { armor: .04 } } },
      { label: ['BENİ TAŞLA ANMASINLAR', 'I WANT NO STONE'], res: ['Varro güldü. Taş istemeyen adamın yapacak işi vardır, dedi ve seni gece yarısına kadar çalıştırdı.', 'Varro laughs. A man who wants no stone still has work to do, he says, and drills you until midnight.'], fx: { sp: 1 } }] },
  { id: 'hermes', when: c => fateOf(c).spared >= 6, title: ['HERMES GİBİ', 'LIKE HERMES'], src: ['Martialis, Epigramlar 5.24', 'Martial, Epigrams 5.24'],
    text: ['Bir izleyici kampına mektup göndermiş. İçinde tek satır var, şair Martialis\'in gladyatör Hermes için yazdığı: Yenmeyi öğrenmiş, öldürmeyi değil.', 'A viewer has sent a letter to your camp. It holds a single line, written by the poet Martial for the gladiator Hermes: trained to conquer, not to kill.'],
    opts: [
      { label: ['MEKTUBU SAKLA', 'KEEP THE LETTER'], res: ['Kâğıdı göğsüne, zırhının altına koydun.', 'You fold it and slide it under your armour, against your chest.'], fx: { next: { armor: .05 } } },
      { label: ['MEKTUBU YAYINLAT', 'HAVE IT BROADCAST'], res: ['Ertesi sabah milyonlarca ekranda aynı satır vardı.', 'By morning the same line is on millions of screens.'], fx: { fame: 40 } }] },
  { id: 'celadus', when: c => c.fame >= 60, title: ['DUVARDAKİ YAZI', 'WRITING ON THE WALL'], src: ['Pompeii duvar yazısı (CIL IV 4342)', 'Graffito from Pompeii (CIL IV 4342)'],
    text: ['Biri kampın duvarına adını kazımış. Varro sırıttı: Pompeii\'de de Thraex Celadus için yazmışlardı, kızların iç çekişi diye. Yazan da büyük ihtimalle kendisiydi.', 'Someone has scratched your name on the camp wall. Varro grins: in Pompeii they wrote about Celadus the Thracian that he made the girls sigh. He most likely wrote it himself.'],
    opts: [
      { label: ['ALTINA İMZA AT', 'SIGN BELOW IT'], res: ['Akşama duvarda boş yer kalmamıştı.', 'By evening there is no room left on the wall.'], fx: { fame: 30 } },
      { label: ['SİL VE ÇALIŞ', 'WIPE IT OFF AND TRAIN'], res: ['Duvar temiz, ayakların hızlı.', 'The wall is clean and your feet are quick.'], fx: { next: { speed: 1.05 } } }] },
  { id: 'seneca', title: ['PLAN', 'THE PLAN'], src: ['Seneca, Lucilius\'a Mektuplar 22', 'Seneca, Letters to Lucilius 22'],
    text: ['Bütün gece rakibini düşündün. Varro ateşi karıştırdı: Seneca\'nın bile eski dediği bir söz vardır. Gladyatör planını arenada yapar.', 'You have been thinking about your next rival all night. Varro stirs the fire: there is a saying that even Seneca called old. The gladiator makes his plan in the arena.'],
    opts: [
      { label: ['PLANI ŞİMDİ YAP', 'PLAN IT NOW'], res: ['Toprağa çizdiğin her adımı ezberledin. Nereden vuracağını biliyorsun, nereden vurulacağını da.', 'You learn every step you scratched into the dirt. You know where you will strike, and where you will be struck.'], fx: { next: { armor: .06 } } },
      { label: ['ARENADA KARAR VER', 'DECIDE IN THE ARENA'], res: ['Ateşi söndürüp uyudun. Yarın ellerin senden önce bilecek.', 'You put out the fire and sleep. Tomorrow your hands will know before you do.'], fx: { next: { dmg: 1.05, speed: 1.03 } } }] },
  { id: 'barley', title: ['ARPA YİYENLER', 'THE BARLEY EATERS'], src: ['Plinius, Doğa Tarihi 18.72', 'Pliny, Natural History 18.72'],
    text: ['Kazanda yine arpa lapası var. Varro kaşığı uzattı: Gladyatörlere arpa yiyenler derlerdi. Yandaki çadırdan ise kızarmış et kokusu geliyor.', 'Barley porridge in the pot again. Varro hands you the spoon: they used to call gladiators the barley eaters. From the next tent comes the smell of roast meat.'],
    opts: [
      { label: ['ARPAYI YE', 'EAT THE BARLEY'], res: ['İki tabak. Karnın taş gibi, adımların biraz ağır.', 'Two bowls. Your belly is like a rock and your step a little heavy.'], fx: { next: { armor: .08, speed: .97 } } },
      { label: ['ET SATIN AL', 'BUY THE MEAT'], cost: 30, res: ['Yağ parmaklarından aktı. Yarın sert vuracaksın.', 'Fat runs down your fingers. You will hit hard tomorrow.'], fx: { next: { dmg: 1.12 } } }] },
  { id: 'spear', realm: ['north', 'steppe', 'japan', 'ninja'], title: ['BİR ADIM ÖTEDE', 'ONE STEP AWAY'], src: ['Hávamál, 38. kıta', 'Hávamál, stanza 38'],
    text: ['Gece bir çıtırtıyla uyandın, silahın elinin altında değildi. Varro karanlıkta fısıldadı: Açıkta silahından bir adım bile ayrılma. Kuzeyliler bunu Odin\'in ağzından söyler.', 'You wake to a crack in the dark and your weapon is not beside you. Varro whispers: in the open, never go one step from your weapons. The northmen say those are Odin\'s own words.'],
    opts: [
      { label: ['SİLAHINA SARILIP YAT', 'SLEEP HOLDING IT'], res: ['Sabah kabzanın izi avucundaydı. Silah artık kolunun devamı.', 'In the morning its grip is printed on your palm. The weapon is part of your arm now.'], fx: { next: { dmg: 1.08 } } },
      { label: ['NÖBET TUT', 'STAND WATCH'], res: ['Çalıların arkasında bir hırsız vardı. Kaçarken kesesini düşürdü.', 'There was a thief behind the bushes. He dropped his purse as he ran.'], fx: { gold: 60, next: { regen: .92 } } }] },
  { id: 'fame', when: c => c.record.w >= 8, title: ['ÖLMEYEN TEK ŞEY', 'THE ONE THING THAT NEVER DIES'], src: ['Hávamál, 77. kıta', 'Hávamál, stanza 77'],
    text: ['Yaşlı bir ozan ateşine oturdu. Sürüler ölür, dedi, akraba ölür, sen de öleceksin. Ölmeyen tek bir şey biliyorum: her ölünün ardından söylenen.', 'An old skald sits down at your fire. Cattle die, he says, kinsmen die, you too will die. I know one thing that never dies: what is said of each dead man.'],
    opts: [
      { label: ['TÜRKÜNÜ YAZDIR', 'PAY FOR A SONG'], cost: 60, res: ['Ozan adını dört kere söyledi, her seferinde biraz daha uzundun.', 'The skald sings your name four times. You are a little taller each time.'], fx: { fame: 60 } },
      { label: ['YENDİKLERİNİ ANLAT', 'TELL HIM OF THE FALLEN'], res: ['Kendinden değil, karşında duranlardan söz ettin. Ozan sustu ve dinledi. Sen de anlatırken öğrendin.', 'You speak not of yourself but of those who stood against you. The skald listens in silence, and you learn as you tell it.'], fx: { sp: 1 } }] },
  { id: 'dokkodo', realm: ['japan', 'ninja', 'plasma'], title: ['YALNIZ YÜRÜNEN YOL', 'THE WAY OF WALKING ALONE'], src: ['Miyamoto Musashi, Dokkodo, 1645', 'Miyamoto Musashi, Dokkodo, 1645'],
    text: ['Bir kâğıtta yirmi bir kısa kural var, Musashi ölmeden günler önce yazmış. Varro ikisinin altını çizmiş: Yaptığından pişman olma. Ölümden korkma.', 'On a sheet of paper are twenty-one short rules, written by Musashi days before he died. Varro has underlined two: do not regret what you have done. Do not fear death.'],
    opts: [
      { label: ['PİŞMAN OLMA', 'DO NOT REGRET'], res: ['Yaptıklarını tek tek düşündün ve hepsini yerine bıraktın. Nefesin düzeldi.', 'You go through all that you have done, one thing at a time, and leave each where it lies. Your breath grows even.'], fx: { next: { regen: 1.22 } } },
      { label: ['KORKMA', 'DO NOT FEAR'], res: ['Yarın ileri yürüyeceksin. Geri adımı bu gece burada bıraktın.', 'Tomorrow you walk forward. You leave the backward step here tonight.'], fx: { next: { dmg: 1.12, armor: -.03 } } }] },
  { id: 'matrak', realm: ['ottoman'], title: ['MATRAK', 'MATRAK'], src: ['Matrakçı Nasuh, Tuhfetü\'l-guzat, 1530', 'Matrakçı Nasuh, Tuhfetü\'l-guzat, 1530'],
    text: ['Çayırda askerler deri kaplı sopalar ve yumuşak kalkanlarla birbirine giriyor. Kan yok, gülen çok. Varro: Bu oyunu Nasuh buldu. Aynı adam haritalar çizdi, matematik kitabı yazdı.', 'On the meadow soldiers go at each other with leather covered sticks and padded shields. No blood, plenty of laughter. Varro: Nasuh invented this game. The same man painted maps and wrote on mathematics.'],
    opts: [
      { label: ['BİR SOPA KAP', 'GRAB A STICK'], res: ['Akşama kadar her yerin mosmordu. Ama artık sopanın nereden geleceğini görüyorsun.', 'By evening you are bruised all over. But now you see where the stick is coming from.'], fx: { next: { armor: .04, speed: 1.04 } } },
      { label: ['KAZANANA PARA KOY', 'BET ON THE WINNER'], cost: 40, res: ['Ufak tefek olana koymuştun. Kalkanı sadece bir kez kaldırması yetti.', 'You had backed the small one. He needed to raise his shield only once.'], fx: { gold: 105 } }] },
  { id: 'kirkpinar', realm: ['ottoman', 'alley'], legend: true, title: ['KIRK PINAR', 'FORTY SPRINGS'], src: ['Kırkpınar efsanesi, Edirne', 'The legend of Kırkpınar, Edirne'],
    text: ['Yaşlı bir pehlivan anlattı: Kırk yiğitten ikisi kardeşmiş, bir türlü yenişememişler. Gece boyunca güreşip ikisi de çayırda can vermiş. Gömüldükleri yerden pınarlar çıkmış.', 'An old wrestler tells it: among forty warriors were two brothers, and neither could throw the other. They wrestled through the night and both died on the meadow. Springs rose where they were buried.'],
    opts: [
      { label: ['ONUNLA GÜREŞ TUT', 'WRESTLE THE OLD MAN'], res: ['Yetmişindeydi ve seni üç kez yere yatırdı. Ayakta durmayı ondan öğrendin.', 'He is seventy, and he puts you down three times. From him you learn how to stand.'], fx: { next: { armor: .07 } } },
      { label: ['PINARDAN İÇ', 'DRINK FROM THE SPRING'], res: ['Su buz gibiydi. Makinenin bunu bilmesi mümkün değildi.', 'The water is ice cold. There is no way the machine could have known that.'], fx: { next: { regen: 1.25 } } }] },
  { id: 'tahtib', realm: ['egypt'], title: ['SOPANIN DANSI', 'THE DANCE OF THE STICK'], src: ['Tahtib. En eski izleri: Abusir kabartmaları, MÖ 2500 dolayı', 'Tahtib. Oldest traces: reliefs at Abusir, around 2500 BC'],
    text: ['Nil kıyısında iki adam davulla sopa dövüşü yapıyor. Kural basit: başa tek temiz dokunuş ya da gövdeye üç dokunuş kazandırır. Biri sopasını sana uzattı.', 'By the Nile two men are fencing with sticks to a drum. The rule is simple: one clean touch to the head wins, or three to the body. One of them holds out his stick to you.'],
    opts: [
      { label: ['BAŞA TEK DOKUNUŞ', 'ONE TOUCH TO THE HEAD'], res: ['Uzun süre bekledin. Sonra bir kez vurdun ve davul sustu.', 'You wait for a long time. Then you strike once, and the drum stops.'], fx: { next: { dmg: 1.1 } } },
      { label: ['GÖVDEYE ÜÇ DOKUNUŞ', 'THREE TO THE BODY'], res: ['Bir, iki, üç. Üçüncüde davulcu bile şaşırdı.', 'One, two, three. The third surprises even the drummer.'], fx: { next: { speed: 1.05 } } }] },
  { id: 'rene', realm: ['tilt', 'teuton'], title: ['KRAL RENÉ\'NİN KURALI', 'KING RENÉ\'S RULE'], src: ['Anjou\'lu René, Turnuva Kitabı, 1460 dolayı', 'René of Anjou, Tournament Book, c. 1460'],
    text: ['Turnuva talimindesin ve rakibinin miğferi düştü. Haberci bağırdı: Miğferini takana kadar kimse ona dokunmayacak! Ama hakem öbür tarafa bakıyor, bahisçi de sana göz kırpıyor.', 'You are at tournament practice and your opponent\'s helm falls off. The herald cries: no one shall touch him until he has put it back on! But the judge is looking the other way, and the bookmaker winks at you.'],
    opts: [
      { label: ['KILICINI İNDİR VE BEKLE', 'LOWER YOUR SWORD AND WAIT'], res: ['Miğferini takıp seni selamladı. Tribündeki herkes ayağa kalktı.', 'He puts on his helm and salutes you. The whole stand gets to its feet.'], fx: { fame: 45 } },
      { label: ['VUR', 'STRIKE'], res: ['Bahisçi sözünü tuttu. Tribün tutmadı: sırtında bir sürü göz var.', 'The bookmaker keeps his word. The crowd does not forget: you feel their eyes on your back.'], fx: { gold: 110, fame: -15 } }] },
  { id: 'agent', when: c => c.chapter >= 2, title: ['ŞİRKETİN TEKLİFİ', 'THE COMPANY\'S OFFER'],
    text: ['Takım elbiseli bir görüntü ateşinin yanında belirdi. İzleyici düşüyor, dedi. Bir sonraki dövüşte kan istiyoruz. Diz çökerse bitir, hesabına yüz yirmi altın geçsin.', 'A figure in a suit flickers into view beside your fire. Ratings are falling, it says. We want blood in your next fight. If they kneel, finish it, and one hundred and twenty gold is yours.'],
    opts: [
      { label: ['ANLAŞTIK', 'DEAL'], res: ['Görüntü gülümsedi ve söndü. Varro ateşe tükürdü.', 'The figure smiles and goes out. Varro spits into the fire.'], fx: { bounty: { want: 'kill', gold: 120 } } },
      { label: ['BENİM ELİM SATILIK DEĞİL', 'MY HAND IS NOT FOR SALE'], res: ['Görüntü bir an dondu. Varro ilk kez sana usta diye seslendi.', 'The figure freezes for a moment. For the first time, Varro calls you master.'], fx: { fame: 20, next: { armor: .03 } } }] },
  { id: 'wager', when: c => c.chapter >= 1, title: ['VARRO\'NUN İDDİASI', 'VARRO\'S WAGER'],
    text: ['Varro tek eliyle bıçağını biliyordu. Öldürmek kolay, dedi. Seni diz çöken adamın önünde durabilirken görmek isterim. Yaparsan sana eski bir numaramı öğretirim.', 'Varro is sharpening his knife with his one hand. Killing is easy, he says. I would like to see you stop in front of a kneeling man. Do it, and I will teach you an old trick of mine.'],
    opts: [
      { label: ['İDDİAYA GİR', 'TAKE THE WAGER'], res: ['Bıçağı kınına soktu. Bir sonraki dövüşü ayakta izleyecek.', 'He puts the knife away. He will watch the next fight on his feet.'], fx: { bounty: { want: 'spare', sp: 1 } } },
      { label: ['SÖZ VEREMEM', 'I CAN PROMISE NOTHING'], res: ['Dürüst cevap, dedi. O zaman en azından sert vur.', 'An honest answer, he says. Then at least hit hard.'], fx: { next: { dmg: 1.06 } } }] },
  { id: 'debtor', when: c => spared(c) && c.record.w >= 3, title: ['BORÇLU', 'A DEBT REPAID'],
    text: ['Bağışladığın {n} kampına geldi. Silahsızdı. Bir sonraki rakibini tanıyorum, dedi. Seni izlemiş. İstersen anlatayım.', '{n}, whom you spared, walks into your camp unarmed. I know the one you fight next, comes the greeting. You have been watched. I can tell you what I know.'],
    opts: [
      { label: ['OTUR VE ANLAT', 'SIT DOWN AND TELL ME'], res: ['Sabaha kadar konuştunuz. Rakibinin her huyunu biliyorsun.', 'You talk until dawn. You know every habit of your next rival.'], fx: { next: { dmg: 1.06, armor: .04 } } },
      { label: ['SİLAHININ PARASINI İSTE', 'ASK FOR PAYMENT'], res: ['Keseyi yere bıraktı. Ödeştik, dedi ve bir daha dönüp bakmadı.', 'A purse drops to the ground. We are even, you hear, and there is no look back.'], fx: { gold: 80 } }] },
  { id: 'mourner', when: c => killed(c) && c.record.w >= 3, title: ['YASLI', 'THE MOURNER'],
    text: ['Bir çocuk kampın girişinde duruyor. {n} için gelmiş. Silahını istiyorum, dedi. Evde duvarda boş bir yer var.', 'A child is standing at the edge of the camp. It is about {n}. I want the weapon, the child says. There is an empty place on our wall.'],
    opts: [
      { label: ['SİLAHI VER', 'HAND IT OVER'], res: ['İki eliyle zor taşıdı. Kampta kimse konuşmadı, ama herkes gördü.', 'It takes both arms to carry it. Nobody in the camp speaks, but everybody saw.'], fx: { fame: 30, next: { regen: 1.08 } } },
      { label: ['ÇOKTAN SATTIM DE', 'SAY YOU SOLD IT'], res: ['Çocuk başını salladı ve gitti. Akşam silahı gerçekten sattın.', 'The child nods and leaves. That evening you really do sell it.'], fx: { gold: 90 } }] },
];

export const evOf = c => (c.ev ||= { seen: [], gap: 1, next: null, bounty: null });
// dövüşten dönünce: iki dövüşte bir kadar, üst üste iki dövüş boş geçmez. Her olay kariyerde bir kez çıkar.
export function rollEvent(c, realm, rnd = Math.random) {
  if (c.done) return null;
  const s = evOf(c), open = EVENTS.filter(e => !s.seen.includes(e.id) && (!e.realm || e.realm.includes(realm)) && (!e.when || e.when(c)));
  if (!open.length || s.gap < 1 && rnd() > .3) { s.gap++; return null; }
  if (s.gap < 2 && rnd() > .45) { s.gap++; return null; }
  s.gap = 0;
  const near = open.filter(e => e.realm), from = near.length && rnd() < .75 ? near : open;
  return from[Math.floor(rnd() * from.length)];
}
export const canTake = (c, o) => !o.cost || c.gold >= o.cost;
export function takeOption(c, e, o) {
  const s = evOf(c), f = o.fx; if (!canTake(c, o)) return false;
  if (!s.seen.includes(e.id)) s.seen.push(e.id);
  c.gold += (f.gold || 0) - (o.cost || 0); c.fame = Math.max(0, c.fame + (f.fame || 0)); c.sp += f.sp || 0;
  if (f.next) s.next = f.next; if (f.bounty) s.bounty = f.bounty;
  return true;
}
// sonraki dövüşün değişiklikleri: istatistiğin kopyası döner
export function prepStats(c, st) {
  const n = c.ev?.next; if (!n) return st;
  return { ...st, dmg: st.dmg * (n.dmg || 1), speed: st.speed * (n.speed || 1), regen: st.regen * (n.regen || 1), armor: Math.max(0, (st.armor || 0) + (n.armor || 0)) };
}
// dövüş bitti: hazırlık harcanır, sözleşme zaferde kapanır (yenilgide bir sonraki dövüşe kalır)
export function settleEvent(c, won, mercy) {
  const s = c.ev; if (!s) return null;
  s.next = null; if (!won || !s.bounty) return null;
  const b = s.bounty, ok = (b.want === 'spare') === !!mercy; s.bounty = null;
  if (ok) { c.gold += b.gold || 0; c.sp += b.sp || 0; }
  return { ok, ...b };
}
const pct = x => (x >= 0 ? '+' : '-') + '%' + Math.round(Math.abs(x) * 100);
export function fxLines(f, en) {
  const o = [], t = (a, b) => en ? b : a, P = x => en ? pct(x).replace('%', '') + '%' : pct(x);
  if (f.gold) o.push((f.gold > 0 ? '+' : '') + f.gold + t(' ALTIN', ' GOLD')); if (f.fame) o.push((f.fame > 0 ? '+' : '') + f.fame + t(' ÜN', ' FAME')); if (f.sp) o.push('+' + f.sp + t(' YETENEK PUANI', ' SKILL POINT'));
  const n = f.next; if (n) { const q = []; if (n.dmg) q.push(t('HASAR ', 'DAMAGE ') + P(n.dmg - 1)); if (n.armor) q.push(t('ZIRH ', 'ARMOUR ') + P(n.armor)); if (n.speed) q.push(t('HIZ ', 'SPEED ') + P(n.speed - 1)); if (n.regen) q.push(t('SOLUK ', 'BREATH ') + P(n.regen - 1)); o.push(t('SONRAKİ DÖVÜŞ: ', 'NEXT FIGHT: ') + q.join(', ')); }
  if (f.bounty) o.push(f.bounty.want === 'kill' ? t('SONRAKİ RAKİBİ ÖLDÜRÜRSEN +' + f.bounty.gold + ' ALTIN', 'KILL YOUR NEXT RIVAL FOR +' + f.bounty.gold + ' GOLD') : t('SONRAKİ RAKİBİ BAĞIŞLARSAN +1 YETENEK PUANI', 'SPARE YOUR NEXT RIVAL FOR +1 SKILL POINT'));
  return o;
}
export const selfTest = () => new Set(EVENTS.map(e => e.id)).size === EVENTS.length && EVENTS.every(e => [e.title, e.text, ...(e.src ? [e.src] : []), ...e.opts.flatMap(o => [o.label, o.res])].every(p => p.length === 2 && p[0] && p[1]) && e.opts.length === 2 && e.opts.every(o => fxLines(o.fx).length) && !(e.legend && !e.src));
export const EVENT_PAIRS = [['SÖZLEŞME', 'CONTRACT'], ['İDDİA', 'WAGER'], ['TUTULDU', 'KEPT'], ['BOZULDU', 'BROKEN']];
