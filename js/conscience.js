// Vicdan: kariyerde yenilen rakip bağışlandı mı, öldürüldü mü. Hikâye bunu hatırlar ve ona göre konuşur.
// Yalnız veri ve küçük kurallar; çizim yok. Kayıt c.fate içindedir, eski kayıtlarda alan yoktur (fateOf tamamlar).
// Metinler [tr, en]. {n} = bölümde seçimi belirleyen son rakibin adı.

export const fateOf = c => c.fate ||= { spared: 0, killed: 0, ch: [], last: null, sev: [] };
// dövüş kazanılınca çağrılır. ch: bu bölümün seçimleri ({ n: ad, m: bağışlandı mı })
export function recordFate(c, name, mercy, sev) {
  const f = fateOf(c); if (c.step === 0) f.ch = [];
  f[mercy ? 'spared' : 'killed']++; f.last = { n: name, m: mercy }; f.ch.push({ n: name, m: mercy }); if (sev) f.sev.push(mercy);
  return f;
}
// -1 (hep öldürdü) ile 1 (hep bağışladı) arası. Az dövüşte uçlara kaçmaz.
export const mercyK = c => { const f = fateOf(c), n = f.spared + f.killed; return n ? (f.spared - f.killed) / Math.max(6, n) : 0; };
export const pathOf = c => { const k = mercyK(c); return k >= .34 ? 'mercy' : k <= -.34 ? 'blood' : 'mixed'; };
// son dövüş: bağışlananlar çekirdeğin içinden Severus'u çeker, öldürülenler ona güç verir (en çok yüzde 12)
export const finalEdge = c => 1 - Math.max(-1, Math.min(1, mercyK(c))) * .12;

const M = {
  alley: { mercy: ['{n} kapıya yaslanıp nefesini topladı. Neden durdun, dedi. Varro kulağında fısıldadı: Kayıtlar soru sormaz. Bu sordu.', '{n} leaned on the door and got his breath back. Why did you stop, he said. Varro whispered in your ear: recordings do not ask questions. This one did.'],
    blood: ['Yağmur kanı oluğa taşıdı. Köşede bir sayaç belirdi ve izleyici sayısı ikiye katlandı. Varro: Gördün mü neye para veriyorlar?', 'The rain carried the blood to the gutter. A counter lit up in the corner and the audience doubled. Varro: you see what they pay for?'] },
  rome: { mercy: ['{n} kılıcını yerden aldı, sana değil tribüne baktı ve sırtını döndü. Kalabalık yuhaladı. Birkaç kişi susuyordu.', '{n} picked up the sword, looked at the stands instead of you, and walked away. The crowd booed. A few of them kept quiet.'],
    blood: ['Kancalı adamlar cesedi sürükleyip kapıdan çıkardı. Kapının ardında oda yoktu. Yalnız karanlık vardı ve uğultu biraz arttı.', 'Men with hooks dragged the body out through a gate. There was no room behind it. Only dark, and the hum grew a little louder.'] },
  hellas: { mercy: ['{n} yarasını sardı ve gitmeden kalkanını yanına bıraktı. İçine bir şey kazınmış: Bunu daha önce yaşadım.', '{n} bound the wound and left a shield beside you before going. Something was scratched on the inside: I have lived this before.'],
    blood: ['Kıyıda bir cenaze ateşi yandı. Dumanı hep aynı biçimde kıvrılıyordu. Varro: Onu bu sezon dokuz kez yaktılar.', 'They lit a pyre on the shore. Its smoke kept curling the same way. Varro: they have burned that one nine times this season.'] },
  egypt: { mercy: ['{n} tapınağın duvarına senin resmini çizdi. Elinde kılıç yok, avucun açık. Varro resme uzun uzun baktı.', '{n} drew you on the temple wall. There is no sword in your hand and your palm is open. Varro looked at it for a long time.'],
    blood: ['Rahipler terazinin bir kefesine kalbi koydu. Öbür kefe boştu ama aşağı indi. SİSTEM: VERİ ALINDI.', 'The priests laid the heart on one side of the scale. The other side was empty, yet it sank. SYSTEM: DATA RECEIVED.'] },
  pirate: { mercy: ['{n} bir sandala bindi ve ufka doğru kürek çekti. Ufka varınca kaybolmadı. Varro: Orada bir şey yoktu. Şimdi var.', '{n} took a rowing boat and pulled for the horizon. When it got there it did not vanish. Varro: there was nothing out there. Now there is.'],
    blood: ['Cesetler denize atıldı ve su onları içine aldı. Sayaç yeni bir rekor yazdı. Tayfa sana artık yaklaşmıyor.', 'The bodies went over the side and the water took them in. The counter set a new record. The crew keep their distance from you now.'] },
  north: { mercy: ['{n} ateşin öbür yanına oturdu ve bir boynuz bira uzattı. Skald şarkının sonunu değiştirdi. İlk kez kimse ölmüyor.', '{n} sat down across the fire and held out a horn of ale. The skald changed the end of the song. For the first time nobody dies in it.'],
    blood: ['Karda uzun kırmızı bir iz kaldı. Skald sana bir ad buldu ama yüzüne söylemedi. Çocuklar o adı duyunca susuyor.', 'A long red trail stayed in the snow. The skald found a name for you but would not say it to your face. Children go quiet when they hear it.'] },
  boxing: { mercy: ['Hakem elini kaldırdı. {n} kulağına eğildi: Bu maçı on kez yaptım, hep yerde bitti. Bugün yürüyerek çıkıyorum.', 'The referee raised your hand. {n} leaned in: I have fought this fight ten times and always ended on the floor. Tonight I walk out.'],
    blood: ['Sedye gelene kadar salon ayaktaydı. Bir takım elbiseli adam not defterini kapattı: Tam istediğimiz bu, dedi.', 'The hall stayed on its feet until the stretcher came. A man in a suit closed his notebook. This is exactly what we want, he said.'] },
  japan: { mercy: ['{n} kılıcını iki eliyle sana uzattı, sonra vazgeçip kendi kınına koydu. Yaşayacaksam lazım olur, dedi.', '{n} held out the sword to you with both hands, then changed their mind and sheathed it. If I am to live I will need it.'],
    blood: ['Hizmetçiler çakılları tırmıkla düzeltti, kan görünmez oldu. Ertesi sabah aynı çakıllar yine kırmızıydı. Makine silmeyi unutmuş.', 'Servants raked the gravel until the blood was gone. Next morning the same stones were red again. The machine had forgotten to erase it.'] },
  steppe: { mercy: ['{n} atını senin atının yanına bağladı. Bozkırda bunun anlamı kardeşliktir. Varro: Bu davranış kayıtlarda yok. Kendi buldu.', '{n} tied a horse beside yours. On the steppe that means brotherhood. Varro: that is not in the recordings. It came up with that alone.'],
    blood: ['Kartallar akşama kadar döndü. Noyanın adamları çadırının önüne kimin bıraktığını bilmediğin bir yay koydu. Kirişi kopuk.', 'The eagles circled until evening. The noyan\'s men left a bow outside your tent and would not say whose it was. Its string was broken.'] },
  ninja: { mercy: ['{n} karanlığa karıştı. Gece bambulardan bir ses geldi: Çekirdekte dört gardiyan var. Üçünü ben oyalarım.', '{n} slipped into the dark. That night a voice came from the bamboo: there are four guards at the core. I will keep three of them busy.'],
    blood: ['Bambular eğildi, hiçbirinden ses çıkmadı. Varro: Seni kimse görmedi. Ama artık kimse senin yanında da değil.', 'The bamboo bent without a sound. Varro: nobody saw you. But nobody is with you any more either.'] },
  ottoman: { mercy: ['{n} yerden kalkıp elini göğsüne koydu. Mehter bir an sustu. Sonra senin adımına göre çalmaya başladı.', '{n} got up and put a hand to the chest. The band fell silent for a moment. Then it began to play to your step.'],
    blood: ['Davul yeniden başladı ama ritmi değişmişti. Varro dinledi: Bu davul değil. Çekirdeğin kalp atışı, hızlanıyor.', 'The drum started again with a different beat. Varro listened: that is no drum. It is the heartbeat of the core, and it is getting faster.'] },
  cyber: { mercy: ['{n} kolunu söküp sana uzattı: İçinde bir anahtar var. Bana lazım değil, ben buradan ilk kez çıkmak istiyorum.', '{n} unscrewed an arm and handed it over: there is a key inside. I do not need it. For the first time I want to get out of here.'],
    blood: ['Reklam panoları son vuruşunu ağır çekimde gösterdi. Altında bir yazı: Bu an size şirket tarafından sunulmuştur.', 'The billboards showed your last blow in slow motion. Underneath it said: this moment was brought to you by the company.'] },
  teuton: { mercy: ['{n} haçını çıkarıp duvara astı. Yağmur kapıda durdu ve içeri girmedi. Kalede ilk kez biri gülüyordu.', '{n} took off the cross and hung it on the wall. The rain stopped at the gate and did not come in. Somebody was laughing in the castle for the first time.'],
    blood: ['Avluya taş haçlar dikilmişti. Saydın: senin öldürdüklerin kadar. Bir tanesi boştu ve üstünde senin adın yazıyordu.', 'Stone crosses stood in the yard. You counted them: as many as you had killed. One was blank except for your name.'] },
  tilt: { mercy: ['{n} kırık mızrağını tribünün önüne bıraktı. Öbür şövalyeler de bıraktı. SİSTEM: TANIMSIZ DAVRANIŞ.', '{n} laid a broken lance in front of the stands. The other knights laid theirs down too. SYSTEM: UNDEFINED BEHAVIOUR.'],
    blood: ['Kraliçe başını çevirdi. Yalnız o çevirdi. Öbür bütün yüzler sana kilitlenmişti ve hiçbiri göz kırpmıyordu.', 'The queen turned her head away. Only she did. Every other face was fixed on you and not one of them blinked.'] },
  plasma: { mercy: ['{n} kaskını çıkardı. Kanlı canlı bir insan. Varro\'ya kapıyı açtı ve arkasından fısıldadı: Kardeşim o makinede.', '{n} took off the helmet. A real person, breathing hard. The door opened for Varro, and a whisper followed him: my brother is in that machine.'],
    blood: ['Bu kan silinmedi. Ellerini yıkadın, yine çıkmadı. Varro ilk kez gözlerini kaçırdı: Bunlar kayıt değildi evlat.', 'This blood did not fade. You washed your hands and it was still there. For the first time Varro looked away: those were not recordings, kid.'] },
};
// bölüm bitince gelen sayfa: üç dövüşün çoğu ne dediyse o konuşur
export function chapterPage(c, realm) {
  const T = M[realm], l = fateOf(c).ch; if (!T || !l.length) return null;
  const mercy = l.filter(x => x.m).length * 2 > l.length, who = [...l].reverse().find(x => x.m === mercy);
  return { title: who.n, sub: mercy ? SPARED : KILLED, text: T[mercy ? 'mercy' : 'blood'], n: who.n };
}
const SPARED = ['BAĞIŞLADIĞIN', 'THE ONE YOU SPARED'], KILLED = ['ÖLDÜRDÜĞÜN', 'THE ONE YOU KILLED'];
// diyar efendisi sağ bırakıldıysa ölümünü anlatan kapanış yerine bu gelir
export const SPARED_OUTRO = {
  ninja: ['Shinobi gitmeden avucuna bir şey bıraktı: istasyonun haritası. Çekirdeğe giden yol işaretlenmiş.', 'Before leaving the shinobi pressed something into your palm: a map of the station. The way to the core is marked.'],
  cyber: ['Ağ koşucusu duvara yaslanıp fısıldadı: Bir sonraki kapı simülasyon değil. Kabloların ucundaki dünya.', 'The netrunner leaned against the wall and whispered: the next door is not a simulation. It is the world at the end of the wires.'],
  teuton: ['Büyük usta dizlerinin üstünde miğferini çıkardı. Bu zırhın içi hep boştu, dedi. İlk kez içinde biri var.', 'On his knees the grand master took off his helm. This armor was always empty, he said. For the first time there is someone in it.'],
  olympus: ['Severus kılıcını bıraktı ve basamaklardan indi. Tanrılar ayağa kalktı, ne yapacaklarını bilemediler. Varro\'nun sesi: Fişi çek. Kabloyu tuttun ve çektin. Milyarlarca ekran karardı.', 'Severus dropped his sword and walked down the steps. The gods rose and did not know what to do. Varro\'s voice: Pull the plug. You grabbed the cable and pulled. Billions of screens went dark.'],
};
export const lastSpared = c => !!fateOf(c).last?.m;

// Severus: ikinci karşılaşma ve sonra. Birincide onu bağışlayıp bağışlamadığını hatırlar.
const SEV2 = {
  mercy: ['Severus kılıcını yere sapladı. Geçen sefer beni öldürmedin, dedi. O anı bin kez oynattım. Hâlâ anlamıyorum.', 'Severus drove his sword into the ground. Last time you did not kill me, he said. I have replayed that moment a thousand times. I still do not understand it.'],
  blood: ['Severus kılıcını yere sapladı. Geçen sefer beni bu elle öldürdün, dedi elini göstererek. Artık o vuruşu ben de biliyorum.', 'Severus drove his sword into the ground and pointed at your hand. That is the hand that killed me last time, he said. Now I know that blow too.'],
};
export const severusLine = c => { const s = fateOf(c).sev; return s.length ? SEV2[s[s.length - 1] ? 'mercy' : 'blood'] : null; };
const SEV_AFTER = ['Severus yerdeydi ve sen kılıcını indirdin. Görüntüsü dağılmadı. Elini tuttu, bir saniye. Eli sıcaktı.', 'Severus was on the ground and you lowered your blade. His image did not break up. He held your hand for a second. His was warm.'];
export const severusAfter = c => { const s = fateOf(c).sev; return s[s.length - 1] ? SEV_AFTER : null; };

const FINAL = {
  mercy: ['Severus\'un içinden sesler geldi. Bağışladıkların: {s} kişi. Kolunu tutuyor, kılıcını ağırlaştırıyorlar. Severus bağırdı: Susun!', 'Voices rose inside Severus. The ones you spared: {s} of them. They are holding his arm and weighing down his sword. Severus shouted: be quiet!'],
  blood: ['Severus gülümsedi. Teşekkür ederim, dedi. Bana {k} kişi gönderdin. Hepsinin gücü şimdi bende. Omuzları her nefeste biraz daha genişliyordu.', 'Severus smiled. Thank you, he said. You sent me {k} of them. I have all their strength now. His shoulders grew wider with every breath.'],
  mixed: ['Severus\'un yüzünde yüzler belirip kayboldu. Kimi sana bakıp başını salladı, kimi dişlerini gösterdi. Hepsini tanıyordun.', 'Faces came and went under Severus\'s face. Some looked at you and nodded, some bared their teeth. You knew every one of them.'],
};
const fill = (p, c) => { const f = fateOf(c); return p.map(s => s.replace('{s}', f.spared).replace('{k}', f.killed)); };
export const finalLine = c => fill(FINAL[pathOf(c)], c);
const END = {
  mercy: ['Ekranlar karardı ama makine susmadı. Bağışladıkların kapılardan çıktı: denizciler, atlılar, şövalyeler. Kayıtlar artık kimsenin değil. {s} savaşçı, istedikleri yere gidiyor. Hiçbiri kılıcını çekmedi.', 'The screens went dark, but the machine did not fall silent. Those you spared walked out through its doors: sailors, riders, knights. Nobody owns the recordings now. {s} warriors are going wherever they like. Not one of them drew a sword.'],
  blood: ['Ekranlar karardı. Karanlıkta tek bir ışık kaldı ve o ışık senin yüzündü. {k} ölünün hepsi seni izliyordu. Severus\'un tahtı boştu. Varro sordu: Çıkıyor musun? Hemen cevap vermedin.', 'The screens went dark. One light was left and it was your own face. All {k} of the dead were watching you. The throne of Severus stood empty. Varro asked: are you coming out? You did not answer right away.'],
  mixed: ['Ekranlar karardı. Bağışladığın {s} savaşçı çıkışa yürüdü. Öldürdüğün {k} savaşçı kapıda durup onlara yol verdi. Varro başını eğdi: İkisini de sen yaptın. İkisini de hatırla.', 'The screens went dark. The {s} warriors you spared walked to the exit. The {k} you killed stood at the door and let them pass. Varro lowered his head: you did both. Remember both.'],
};
const END_SUB = { mercy: ['KAPILAR AÇIK', 'THE DOORS ARE OPEN'], blood: ['BOŞ TAHT', 'THE EMPTY THRONE'], mixed: ['İKİ KAPI', 'TWO DOORS'] };
export const endPage = c => { const p = pathOf(c); return { title: ['MAKİNE', 'THE MACHINE'], sub: END_SUB[p], text: fill(END[p], c) }; };

// Varro kampta önce yaptıkların hakkında konuşur, sonra dövüş öğütlerine geçer
const VARRO = {
  first: ['Rakip diz çökünce seçim senin: J öldürür, L bağışlar. İkisini de unutmam. Makine de unutmaz.', 'When a rival kneels the choice is yours: J kills, L spares. I will not forget either. Nor will the machine.'],
  mercy: ['Bağışladıkların konuşuyor, her gece biraz daha çok. Şirket buna arıza diyor. Ben otuz yıldır bunu bekliyordum.', 'The ones you spare are talking, a little more every night. The company calls it a fault. I have waited thirty years for it.'],
  blood: ['Arkanda çok ceset var. Her biri Severus\'a gidiyor, onu besliyor. Ben de böyle kazanmıştım. Kolum o yüzden orada kaldı.', 'You have left many dead behind you. Each of them goes to Severus and feeds him. I won that way too. It is why my arm is still in there.'],
  mixed: ['Bugün birini bağışladın, dün birini öldürdün. Makine seni çözemiyor. Dürüst olayım, ben de çözemiyorum.', 'You spare one today and killed one yesterday. The machine cannot work you out. To be honest, neither can I.'],
  spared: ['{n} hâlâ hayatta. Dün gece kayıtların arasında dolaşırken görmüşler. Seni sormuş.', '{n} is still alive. They saw them last night, wandering among the recordings. They asked about you.'],
  killed: ['{n} geri gelmedi. Makine onu yeniden kurabilir ama aynı kişi olmaz. Bunu bil, sonra uyu.', '{n} did not come back. The machine can build another, but it will not be the same one. Know that, then go to sleep.'],
};
export function varroTalk(c) {
  const f = fateOf(c), n = f.spared + f.killed; if (!n) return [VARRO.first];
  const l = VARRO[f.last.m ? 'spared' : 'killed'].map(s => s.replace('{n}', f.last.n)); return n < 4 ? [l] : [VARRO[pathOf(c)], l];
}

export const CONSCIENCE_NICKS = [
  { name: 'ELİ AÇIK', test: c => (c.fate?.spared || 0) >= 5 }, { name: 'KİMSEYİ GÖMMEYEN', test: c => (c.fate?.spared || 0) >= 12 && !c.fate.killed },
  { name: 'MEZARCI', test: c => (c.fate?.killed || 0) >= 10 }, { name: 'ACIMASIZ', test: c => (c.fate?.killed || 0) >= 20 && !c.fate.spared },
];
const pages = Object.values(M).flatMap(x => [x.mercy, x.blood]);
export const TEXTS = { chapters: M, all: [...pages, ...Object.values(SPARED_OUTRO), ...Object.values(SEV2), SEV_AFTER, ...Object.values(FINAL), ...Object.values(END), ...Object.values(VARRO)] };
export const CONSCIENCE_PAIRS = [['ELİ AÇIK', 'OPEN-HANDED'], ['KİMSEYİ GÖMMEYEN', 'BURIES NO ONE'], ['MEZARCI', 'GRAVEDIGGER'], ['ACIMASIZ', 'MERCILESS'],
  ['BAĞIŞLANAN', 'SPARED'], ['ÖLDÜRÜLEN', 'KILLED'], ['BAĞIŞLADIN', 'YOU SPARED'], ['ÖLDÜRDÜN', 'YOU KILLED'], ['Bunu hikâye hatırlayacak.', 'The story will remember this.']];
