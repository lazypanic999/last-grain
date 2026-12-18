# Arena — 2D pixel art 1v1 düello

Tarayıcıda çalışan, yapay zekâya karşı 1v1 silah dövüşü. On diyar ve yirmi sınıf var. Hızlı Maç ve Antrenman seçim ekranında 1–9 ve 0 tuşları şu sırayı izler.

| # | Bölüm | Savaşçılar | Atmosfer | pixelfx | Ortam sesi (earshot) |
|---|---|---|---|---|---|
| 1 | Kolezyum | Murmillo (gladius, scutum) vs Thraex (sica, parma) | Roma, gün batımı, 1.400 seyirci | brazier, god-rays | stadyum kalabalığı, ateş, rüzgâr |
| 2 | Kuzey | Ulfr (balta, yuvarlak kalkan) vs Bjorn (kurt postlu berserker) | fiyort, gece, kuzey ışıkları, kar | aurora, snow, campfire, ay huzmeleri | dağ rüzgârı, büyük ateş, kurt uluması, buz çatlaması |
| 3 | Samuray | Kenji (kabuto, lake zırh, katana) vs Ronin | Kyoto, sakura alacakaranlığı, Fuji | cherry-blossoms, candle, pembe huzmeler | ağaçlarda rüzgâr, cırcır böcekleri, gong |
| 4 | Töton | Konrad (Cermen şövalyesi, varil miğfer) vs Jan (Polonyalı şövalye, bascinet) | Marienburg, fırtına, yıldırım | rain, torch | yağmur, gök gürültüsü, karga, at |
| 5 | Haydutlar | Külhan ve Çakal | Gece, meyhane arkası | torch, fireflies | meyhane ve kadehler |
| 6 | Yunan | Hoplit ve Spartalı | Akropolis kıyısı | brazier, bird | kıyı ve tef |
| 7 | Mısır | Medjay ve Muhafız | Nil tapınağı | torch, rays | çıngırak ve çerçeve davul |
| 8 | Moğol | Keşik ve Mergen | Yurtlar, bozkır | campfire, bird | at sürüsü ve kamçı |
| 9 | Yeniçeri | Yeniçeri ve Akıncı | Talim meydanı | torch, ground-slam | davul ve zil |
| 0 | Turnuva | Alp ve Mareşal | Çadırlar, tribün | torch, heavy-landing | nal ve trampet |

Her bölümün kendi infaz isimleri ve davul deseni var (Kuzey: kalkan duvarı ritmi, Samuray: taiko, Töton: yürüyüş marşı). Samuray bölümüne özel infaz: **IAI-GIRI** (tek çekişte rakibin içinden geçer, sessizlik, sonra kan).

Yerelde çalıştırmak için (ES modülleri ve ses dosyaları yüzünden bir sunucu gerekir):

```bash
python3 -m http.server 8765   # sonra http://localhost:8765
```

## Kullanılan açık kaynak repolar

| Repo | Oyunda ne yapıyor |
|---|---|
| [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) (MIT) | `vendor/pixelfx/`: mangallar (`fire/brazier`), kalkan çarpışması (`impacts/parry`), vuruş kıvılcımı (`impacts/hit-spark`, kan paletiyle), ağır/kritik/KO patlaması (`impacts/crit-hit`), düşüş tozu (`impacts/blunt-hit`). `fx/arena-rays.js` pixelfx `weather/god-rays`'ten 480×270 ve şeffaf hava için uyarlandı. |
| [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) (MIT) | `sfx/` içindeki tüm sesler earshot ile üretildi: kılıç savurma, kılıç çarpışması, kalkan, kesik, kritik vuruş, düşüş, kalabalık tezahürat/yuhalama/alkış, boru, timpani, davul ruloları, gong, kum adımı, kapı; ortam döngüleri (kalabalık uğultusu, ateş, rüzgâr). Savaş davulları da earshot timpanisinden çalınıyor. |
| [m4bwav/sfxwright](https://github.com/m4bwav/sfxwright) (MIT) | Sesleri kırptı, fade verdi, pitch indirdi, ortam seslerini dikişsiz döngüye çevirdi (`loop`), seviyeledi (`level`), kontrol etti (`check`), webe hazırladı (`finish`). `sfx/sounds.json` sfxwright listesi; `ship` sonucu: **CLEAR**. |
| [nexu-io/opengame](https://github.com/nexu-io/opengame) (Apache-2.0) | Oyun hissi kuralları `skills-v2/game/references/game-feel-craft.md`'den: travma tabanlı kamera sarsıntısı, aktöre özel vuruş donması (45–120 ms), donmada girdi tamponu, `tuning.json` ile canlı ayar. `window.__omGame` (getState / runSelfTests / sendAction / tuning) opengame playtest sözleşmesi. |
| [WordPress/openverse](https://github.com/WordPress/openverse) | Henüz kullanılmadı: api.openverse.org bu geliştirme ortamının ağ izinlerinde kapalı. |

## İnfazlar (maçı bitiren darbede rastgele)
- **BAŞ KESME!** — yatay savuruş, kafa uçar, boyundan nabız gibi kan fışkırır
- **SAPLAMA!** — dizüstündeki rakibi göğsünden delip geçer, kılıç sırtından çıkar
- **SKULL SPLIT!** — baş üstünden inen darbe, kask uçar
- **PINNED!** — kalkanla yere serer, kılıcı yukarıdan göğsüne saplar

Kaybeden dizüstü çöker, imparator başparmağını aşağı indirir (IUGULA!), kamera yakın çekime girer.

## Kalabalık sesi
`sfx/crowd_*.mp3` ve `sfx/amb_stadium.wav`: earshot kayıtlarının sfxwright `vary` ile 6'şar perde/ses varyantı, `scene` ile 30 kaynaklık stereo bir stadyum sahnesine (yankı süresi 2,4 s) yerleştirilip `level`/`loop`/`finish` ile hazırlandı.

## Zorluk

Ana menüde veya **Esc** ile duraklatınca **A/D** ya da **←/→** ile değiştir. Seçim hemen uygulanır ve kampanyadan bağımsız kaydedilir. Antrenman da seçtiğin kombo süresini kullanır.

| Seçim | Rakip saldırı hasarı | Kombo aralığı | Dayanıklılık yenilenmesi |
|---|---|---|---|
| Kolay (varsayılan) | %50 | 80–300 ms | 1,5 kat |
| Normal | %75 | 80–250 ms | 1,2 kat |
| Zor (önceki ayarlar) | %100 | 80–200 ms | 1 kat |

Kolay'da ünlem rakibin saldırıya hazırlandığını gösterir. Rakip daha seyrek savunur, ıskaları daha az cezalandırır ve kolunu koparamaz. Çevre tehlikeleri tüm seviyelerde aynı hasarı verir.

## Kontroller
A/D hareket · W zıpla · S eğil · J hafif · K ağır · L kalkan (basılı) · Space geri kaçış · Enter başla · R yeniden · M ses. Bütün menüler yön tuşları ya da fareyle kullanılır.

## Dört Diyar Yolu

41 düellonun sırası Haydutlar → Roma → Yunan → Mısır → Kuzey → Japonya → Moğol → Yeniçeri → Cermen → Turnuva → final. Her basamak tek düello, Hızlı Maç iki tur kazananın.

- Haydutlar’da silahlar bırakılır. U yakın rakibi tutar, tutulduğunda kurtarır. Uzakta şişe veya sopa üstünde U ile al. Fıçı ve sandığa çarpma ek hasar verir.
- Roma’da hareketlerini değiştir. Dolu coşku 3,5 saniye boyunca %18 ek hasar verir.
- Mızrak ucunu geçmek için 34 birimden yakına gir. Hoplit olarak L ile duvar kur, I ile geri it.
- Mısır’da U ile çengel at. Blokta kalkan açılır, açık isabette silah geçici olarak düşer.
- Kuzey’de kaymayı hesaba kat, ileri K ile bloğu kır. Japonya’da L zamanlaması daha dardır.
- Moğol’da 76 birimden uzakta U ile yay ger. Mergen 6, diğerleri 4 ok taşır. J ile savuştur veya L ile karşıla.
- Yeniçeri’de mehterin ana vuruşlarına denk gelen bağlantılar %12 ek hasar verir. Topun işaretlediği alandan çık.
- Cermen’de geri K veya K J ile zırh aralığını hedefle. Yıldırımın aydınlattığı noktadan uzaklaş.
- Turnuva’da 1 kalkan, 2 göğüs, 3 kask seçer. Gösterge yeşile geldiğinde J ile tek hamle yap. En az 4 puanlık fark rakibi düşürür. Ardından iki savaşçı da kılıçla yaya devam eder. Antrenman doğrudan yaya başlar.

Ana menüde **Y** ile sınıf seç. Her diyarda Çaylak, Usta, Şampiyon ve Diyar Efendisi ile birer düello yap. Efendi yarı canda ikinci faza geçer. Kazandığın teknikler tüm sınıflara açılır. Finalde güç puanı en yüksek efendi geri döner. Kayıt tarayıcıda sınıf başına tutulur. Depolama kapalıysa sekmeyi kapatana kadar oynayabilirsin.

**Enter** Hızlı Maç, **T** Antrenman, **Esc** duraklat, ardından **H** Hamle Listesi, **Q** ana menü. **A/D** hareket, **J/K/I** hafif, ağır, özel, **L** blok, **Boşluk** kaçış.

İlk isabetten sonra, ayaklarının altındaki çizgi yeşilken ikinci tuşa bas. J K yere düşürür, K J zırh deler. Bloktan sonra J, son anda L ile savdıktan veya kaçtıktan sonra K kullan. Bloklanan saldırı zinciri keser. Tekrarlanan hamle %100, %70, ardından %40 hasar verir. Iska 10 ek dayanıklılık harcar. Yorgunluk 24 dayanıklılıkta geçer. Puan için farklı hamleleri isabet ettir, kusursuz bağlantılar yap ve hasardan kaçın.

## Savaşçıya özel dövüş (v5)
Her sınıfın kendi tutuşu, kombo dizisi, ağır vuruşu ve **I** tuşuyla özel hareketi var:
| Sınıf | Tarz | Özel (I) |
|---|---|---|
| Murmillo | kalkan arkasından gladius saplama | Kalkan darbesi (sersemletir) |
| Thraex | eğri sica, alçak kesikler | Diz arkası (yavaşlatır) |
| Viking | balta+yuvarlak kalkan, geniş savuruş | Kalkan çengeli (kalkanı açar) |
| Berserker | iki el, hızlı ama zırhsız | Öfke (hasar↑, savunma↓) |
| Samuray | iki elli kamae, hızlı çekiş | İai atılışı |
| Ronin | alçak duruş | Karşı duruş (parry→kesik) |
| Cermen şövalyesi | yarım kılıç / uzun kılıç | Mordhau (kabzayla vurur) |
| Polonyalı | mızrak benzeri delici | Delici hamle |

**Parçalanma:** ağır/kritik vuruşlar kolu koparabilir; kılıç kolu kopan dövüşçü yere düşen silahı diğer eliyle alıp tek kol devam eder. Kanama, yanma, sakatlık durumları HUD'da.
**Savaş alanı:** mangallar/şenlik ateşi/fenerler devrilir ve yakar, buzda kayılır, duvarlara kan sıçrar, Cermen bölümünde yıldırım düşer, kuşlar havalanır.
**Yeni finişerler:** iugulatio, kalkanla ezme, balta fırlatma, şenlik ateşi, seppuku (kaybeden samuray), mordhau, misericorde.
Yeni sesler earshot ile üretildi, sfxwright `layer/edit/check/ship` ile işlendi (sounds.json → CLEAR). Yeni pixelfx efektleri: weather/fireflies, status/burning, impacts/ground-slam.

## Tarayıcı testleri

Yerel sunucuyu 8765 portunda çalıştır. Konsolda `__omGame.runSelfTests()` seçili diyarı ve kampanya verisini sınar. Python Playwright ve Chrome kuruluysa `py tests/browser.py` geçici bir profilde on diyarı dolaşır, yirmi sınıfın J K zincirini, yeni bitirişleri ve atlı geçişi dener. Kampanya kontrolü her basamağın son darbesini doğrudan uygular ve sayfayı yenileyerek kaydı doğrular. Oynamak için bu test bağımlılıkları gerekmez.


## Kariyer modu
Kendi savaşçını yaratırsın: isim, köken (Roma, Yunan, Mısır, Kuzey, Japonya, Bozkır, Osmanlı, Germen), dövüş stili, ten, saç, sakal, renkler ve neden dövüştüğün (borç, intikam, şan, özgürlük). Tek kollu eski şampiyon Usta Varro seni sokak kavgalarından alır; her diyarda üç dövüş, yolda ezeli rakip Severus ve sonunda Olimpos oyunları.
- Seviye ve yetenek ağacı: Güç, Çeviklik, Dayanıklılık, Teknik; 3, 6 ve 9. puanda yetenekler (Kasap, Kalkan Kıran, Son Nefes, Usta Zincir...).
- Altın ve dükkân: silah (Paslı → Efsanevi), zırh, miğfer, kalkan. Patronlar daha iyi silah düşürür; her silah kendi dövüş tarzını getirir.
- Ün, lakaplar ve kalıcı yara izleri.
- Değişken hava (yağmur, fırtına, sis, kar, tipi, kum fırtınası) ve canlı haritalar (Kolezyumda kafesli aslanlar, sokakta köpek, fiyortta kurt ulumaları).

## Eski hikâye modu notları
- Her diyarda 6 kültüre özgü savaşçı, kendi silahları (trident, hasta, dane baltası, naginata, yari, nodachi, gürz, teber, kılıç, hopeş, keraunos...). Her el başka beden, başka silah.
- Her düello öncesi iki savaşçının hayat kartı: doğum yılı ve yeri, ölüm yılı, yaşı ve ölüm sebebi.
- Canlı seyirciler: dövüşü başlarıyla takip eder, sohbet eder, alkışlar, vuruşlara gecikmeli tepki verip ayağa fırlar; çağa göre şapka ve kıyafet.
- Yeni sesler earshot (`notify/single`, `complete/shutter`, `party_popper/pop`, `whistle/person`, `swell/gong`, `brass/low`) ile üretildi, sfxwright `layer/edit/check/register/ship` ile işlendi (CLEAR).
