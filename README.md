# Arena — 2D pixel art 1v1 düello

Tarayıcıda çalışan, yapay zekâya karşı 1v1 silah dövüşü. Dört bölüm, bölüm seçim ekranından seçilir:

| # | Bölüm | Savaşçılar | Atmosfer | pixelfx | Ortam sesi (earshot) |
|---|---|---|---|---|---|
| 1 | Kolezyum | Murmillo (gladius, scutum) vs Thraex (sica, parma) | Roma, gün batımı, 1.400 seyirci | brazier, god-rays | stadyum kalabalığı, ateş, rüzgâr |
| 2 | Kuzey | Ulfr (balta, yuvarlak kalkan) vs Bjorn (kurt postlu berserker) | fiyort, gece, kuzey ışıkları, kar | aurora, snow, campfire, ay huzmeleri | dağ rüzgârı, büyük ateş, kurt uluması, buz çatlaması |
| 3 | Samuray | Kenji (kabuto, lake zırh, katana) vs Ronin | Kyoto, sakura alacakaranlığı, Fuji | cherry-blossoms, candle, pembe huzmeler | ağaçlarda rüzgâr, cırcır böcekleri, gong |
| 4 | Töton | Konrad (Cermen şövalyesi, varil miğfer) vs Jan (Polonyalı şövalye, bascinet) | Marienburg, fırtına, yıldırım | rain, torch | yağmur, gök gürültüsü, karga, at |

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
- **DECAPITATED!** — yatay savuruş, kafa uçar, boyundan nabız gibi kan fışkırır
- **IMPALED!** — dizüstündeki rakibi göğsünden delip geçer, kılıç sırtından çıkar
- **SKULL SPLIT!** — baş üstünden inen darbe, kask uçar
- **PINNED!** — kalkanla yere serer, kılıcı yukarıdan göğsüne saplar

Kaybeden dizüstü çöker, imparator başparmağını aşağı indirir (IUGULA!), kamera yakın çekime girer.

## Kalabalık sesi
`sfx/crowd_*.mp3` ve `sfx/amb_stadium.wav`: earshot kayıtlarının sfxwright `vary` ile 6'şar perde/ses varyantı, `scene` ile 30 kaynaklık stereo bir stadyum sahnesine (yankı süresi 2,4 s) yerleştirilip `level`/`loop`/`finish` ile hazırlandı.

## Kontroller
A/D hareket · J hafif · K ağır · L kalkan (basılı) · Space geri kaçış · Enter başla · R yeniden · M ses

## Dört Diyar Yolu

Ana menüde **Y** ile sınıf seç. Her diyarda Çaylak, Usta, Şampiyon ve Diyar Efendisi ile birer düello yap. Efendi yarı canda ikinci faza geçer. Kazandığın teknikler tüm sınıflara açılır. Finalde güç puanı en yüksek efendi geri döner. Kayıt tarayıcıda sınıf başına tutulur. Depolama kapalıysa sekmeyi kapatana kadar oynayabilirsin.

**Enter** Hızlı Maç, **T** Antrenman, **Esc** duraklat, ardından **H** Hamle Listesi, **Q** ana menü. **A/D** hareket, **J/K/I** hafif, ağır, özel, **L** blok, **Boşluk** kaçış.

İlk isabetten 80–200 ms sonra ikinci tuşa bas. J K yere düşürür, K J zırh deler. Bloktan sonra J, son anda L ile savdıktan veya kaçtıktan sonra K kullan. Bloklanan saldırı zinciri keser. Tekrarlanan hamle %100, %70, ardından %40 hasar verir. Iska 10 ek dayanıklılık harcar. Yorgunluk 24 dayanıklılıkta geçer. Puan için farklı hamleleri isabet ettir, kusursuz bağlantılar yap ve hasardan kaçın.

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
