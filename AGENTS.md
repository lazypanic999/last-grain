# AGENTS.md: LAST GRAIN (The Hourglass of Ares)

2D pixel-art, tarayıcıda çalışan 1v1 silah düellosu (oyuncu vs AI). Vanilla JS + canvas, build adımı yok.
Kullanıcı Türkçe konuşur; cevaplar ve oyundaki metinler Türkçe.

## Çalıştırma
```bash
python3 -m http.server 8765     # sonra http://localhost:8765
```
ES modülleri yüzünden `file://` ile açılmaz, sunucu şart.

## Kural: bu repolar her işte kullanılacak
Kullanıcının isteği: her yeni özellikte bu repolardan yardım al. Kurulum: `bash tools/setup.sh` (repoları `tools/` altına klonlar, earshot'u pip ile kurar).

| Repo | Ne için | Nasıl |
|---|---|---|
| patch-gg/pixelfx | Görsel efektler (ateş, darbe, hava, kuş, durum) | Gereken dosyayı `tools/pixelfx/src/` içinden `vendor/pixelfx/` altına **aynı yolla** (ör. `src/fx/fire/torch.js` → `vendor/pixelfx/fx/fire/torch.js`) kopyala (`_lib.js` ve `core/` bağımlılıkları dahil), `js/fx.js` içinde FX haritasına ekle. LICENSE/NOTICE korunur. |
| Leonxlnx/earshot | Tüm sesler | `earshot make --sound <id> --n 3 --mono -o sfx/<ad>.mp3`; ses listesi: `earshot sounds` |
| m4bwav/sfxwright | Sesleri işleme ve onay | `python3 tools/sfxwright/skills/sfxwright/scripts/sfx.py` → `vary`, `layer --align peak`, `scene`, `edit`, `loop`, `check`, `register`, `ship` (`sfx/sounds.json` CLEAR olmalı) |
| nexu-io/opengame | Oyun hissi ve test sözleşmesi | `tools/opengame/skills-v2/game/references/game-feel-craft.md` (trauma²'li shake, hitstop, input buffer), `tuning.json`, `window.__omGame` (`runSelfTests()` hepsi pass olmalı) |
| WordPress/openverse | Açık lisanslı ses/görsel arama | `api.openverse.org`. Ortamda engelliyse atla; kullanılan her dosya `sfx/CREDITS-sounds.md`'ye yazılır |

## Kod haritası
- `js/main.js`: her şey: yardımcılar, `POSES`, `MOVES` (sınıfa özel kombo/ağır/özel hareket, `MA/MH/MS` yardımcıları), `Fighter` (iskelet rig, `severArm`, `checkHit`), `AI`, parçacıklar, gore, `FINISHERS` (adım listesi `[t, pose, k, ev, hold]`, `need()` filtresi), hazard modülü, `game` durum makinesi (title/select/intro/fight/ko/finish/end), `LEVELS`, `WEAPONS`, `PALS`, `FIGHTERS`.
- `js/audio.js`: SFX yükleyici, döngüler, bölüme özel müzik deseni.
- `js/score.js`: diyarın canlı müziği. `sfx/score/<diyar>_calm|drive|fury|last.mp3` aynı anda döner, `heatOf` (can, heyecan, son tur) katmanları açar, `SFX.finale()` maçı bitiren darbede kapanış ezgisini çalar. Notalar `vendor/score/scores.py`, üreteç `vendor/score/engine.py`; notayı değiştirince ilgili diyarı yeniden üret ve `TRACKS` süresini üreteç çıktısıyla güncelle. `ottoman` 100 vuruş kalmalı: `SFX.pulse()` mehter kuralını müzikten okur. Plazma ve siberde akustik davul yok. Yeni diyar eklersen dört parçasını da yaz (`runSelfTests().score` yakalar).
- `js/fx.js`: pixelfx köprüsü (`FxLayer`).
- `fx/`: pixelfx'ten uyarlanmış ışın ve aurora.
- Çözünürlük 480×270, dünya genişliği 720, zemin y=242; poz açıları: 0 aşağı, 90 ileri, 180 yukarı.
- Çizim dili: tuval 960×540 ama HER ŞEY 480×270 mantık pikseli ızgarasında, sert tonlarla çizilir (7 basamaklı rampalar, saydam geçiş yerine dama). Yuvarlak kafa, elips uzuv, düz `fillRect` blok, degrade ve yağlı boya görünümü yasak; kullanıcı "Paint gibi" hiçbir şey istemiyor. Eşya haritanın çağına uymalı (siberpunkta meşale olmaz).
- `js/sprite.js`: `PB` küçük yazılım tuvali (katman, otomatik kenar), `stampMap` elle dizilmiş harita, `bone` piksel uzuv, `onBuf` tek parça basar. `js/figure.js`: dövüşçünün parçaları (`HEADS`, gövde, silah, kalkan, `neck`, `trophy`: post, diş kolye, saplanmış ok, zincir). Savaşçılar bilerek vahşi: kafa küçük, omuz geniş (gövde haritaları 17-19 piksel), duruş alçak ve öne eğik, yüz sert; tatlı oran ve gülümseyen yüz yok. Menzil `WEAPONS` içinden gelir, çizim boyu dövüşü etkilemez. Kariyerdeki kendi savaşçın temiz başlar (`fresh`). İskelet: `joints()` ayakta, yürürken ve vururken ayakları `GROUND` çizgisine basar, dizleri `solveLimb` ile çözer; diz yalnız öne, dirsek yalnız doğru yöne bükülür. Vurulma, düşme ve havada düz açılar kullanılır (`FREE_LEGS`). `turn3d()` kolları omuzdan ele yeniden çözer, iki elli silahta ikinci el kabzaya oturur (`gripGap`). `J.bfa`/`J.ffa` ayak açısıdır (derece). `Fighter.draw` tampona 30 Hz çizer, aradaki karelerde kaydırır.
- `js/tiles.js`: malzemeler (`MAT`), rampalar (`rampOf` sayı döndürür), `Surf` yüzeyi, `PROP` eşya haritaları. `js/scenery.js`: 16 haritanın ressamı `R.<id>`, `fires` ve `live` (bayrak, duman, sürü) döner. `js/beasts.js`: at, aslan, köpek, kırılan eşya.
- Ana menü oyunun kendisidir: arkada iki yapay zekâ gerçek kurallarla dövüşür (`demo*`, mod `demo`, 2 kat yakın kamera), önde `js/stage.js` logoyu, satırları, pencereleri, portre ve hikâye sayfalarını çizer. `GAME_TITLE` tek yerden.
- Yazı: `text()` artık piksel serif harfler kullanır (`js/lettering.js`, `js/type.js`). Boy 1 arayüz, 2-4 başlık, 5+ dev. Uzun metin için `setType`/`wrapType`. Yazı tiplerini `vendor/fonts/mktype.py` üretir, lisanslar `vendor/fonts/`.
- Savaş öncesi: `game.pre` (`startPrefight`, `stepPrefight`, `drawPrefight`); sayfa başına Enter beklenir. Metinler `js/heroes.js`, görünüş `js/herolook.js`. Büyük büstler `fx/busts.png` ve `fx/busts-custom.png` (136x125, 4 kat, `js/portrait.js` içinde `bust(F, t)`: nefes ve göz kırpma; göz yerleri `js/bustdata.js`). `vendor/faces/big.py` (`PX=136,125,4`) ve `bustatlas.py` üretir. Yeni yüz eklersen ikisine de ekle: `big.py`, `blm.py` (kan noktaları), `bustatlas.py`. Büstü olmayan yüz eski çizime düşer. Kan `bust(F, t, lv)`.
- Ana menü: `drawTitle` içindeki `TREE`. DÜELLO, BUGÜN ve SEÇENEKLER alt liste açar (`items`). Yeni satırı uygun gruba koy, ana listeyi 7 satırın üstüne çıkarma.
- Sahaya çıkış: `js/entry.js` (`EN`). Yürüyüş ve diyar selamı (`REALM`, `S`), yalnız `intro` sırasında, dövüş başlarken herkes başlangıç yerinde. Yeni diyara selam ekle.
- Büyük dövüş yazıları (TUR, DÖVÜŞ!, SON DARBE, K.O.): `js/shout.js`, main.js'te `shout(kelime, tür, kare, y, alt satır)`. Yeni büyük yazıyı `text(..., 5)` ile değil bununla çiz. HUD'ın durağan parçaları `hudPic` ile saklanır, her karede satır satır çizme.
- `js/flesh.js`: dövüşçülerin portrelerine benzeyen kafası ve ışıklı bedeni. Kafalar `fx/heads.png` + `js/headdata.js` (36x36 gerçek piksel, sağındaki kare ağzı açık; `ad_b` başlıksız hâli; `c_*` kendi savaşçın, sınıf ve ton olarak durur). Beden parçaları `fx/body.png` + `js/bodydata.js` (yüzey yönü ve oyukluk). `part` kol, bacak ve gövdeyi, `cloth` dökülen kumaşı, `grip` eli, `relight` ve `shade` hazır haritaları ışıklandırır. Işık savaşçının baktığı yönden gelir (`FL.light(face)`); kafa ile beden aynı ışıkta kalsın diye bunu bozma. Ten, giysi rengi ve beden tipi `BUILD`'den gelir. `PixBuf` artık gerçek pikselde çalışır (`fillRect` mantık pikseli, `dot` gerçek piksel; `B` ve `L` gerçek piksel). Yeni bir savaşçıya portrenin yanında küçük kafa da gerekir: `vendor/faces/small.py`, sonra `headatlas.py`.
- Beden tek parça durmalı, parçaları ayrı oynamalı: iki kemikli uzuv `FL.limb` ile tek katmanda basılır (dirsek ve diz açıortaydan paylaşılır, ışık eklemde akar); uzvun gövdeye girdiği yer `g.flat(true, seam, true)` ile çizgisiz kaynar (`armSeam`, `hipSeam` figure.js'te); etekler `drape` ile iki uyluğun arasına gerilir. Bedenin içindeki çizgi yumuşaktır (soft), siyah kenar yalnız dış hatta ve silahta kalır. Yeni bir uzuv ya da giysi eklerken ayrı `flat()` ile sert kenar bastırma.
- Kar ve tipi: `js/snow.js` (`SNOW.set/step/back/front`, main.js setWeather seçer). pixelfx'in snow ve blizzard efektini dövüşe geri koyma, her parlak tane için ekranı yeniden hesaplar.
- Yağmur: `js/rain.js` pixelfx'in ön yağmurunu piksel piksel aynı, çöp bırakmadan çizer. Ünlem işareti `fx.js` içinde şerittir (`bang`), `Painter.disc` ve `Painter.poly` orada hızlandırılmıştır. Kare başına çöp büyürse oyun takılır: piksel döngüsünde dizi, nesne ya da işlev üretme.
- Dövüş sonu: `drawAfter` ve `drawCareerResult` ortak `AT.after` sayfasını çizer (kazananın kanlı büstü, arkada canlı arena, kendi sözü). Atlas inmediyse eski `portrait()` çizimi çıkar.
- Tribün: `js/stands.js`. Sancaklar (`FLAGS`), kazanana atılanlar (`ITEMS`, `GIFT`) ve konfeti renkleri (`PETAL`) diyar kimliğine göre. Yeni diyar eklersen üçüne de satır ekle. Atılanlar `parts` içinde `t: 'o'`.
- Can barının yanındaki yüzler: `js/portrait.js` + `fx/faces.png` (115 gerçekçi piksel portre, 64x72 gerçek piksel, `drawFace` 34x38 mantık çerçevesine çizer) ve `fx/faces-custom.png` (kariyer savaşçısı, 6 saç x 4 sakal, renkler oyunda kurulur). Kan dört kademe (`wound`, `LANDMARKS`). Yeni savaşçıya `vendor/faces/rec*.py` içinde tarif ekle, atlası yeniden üret, adını `BY_NAME`, unvanını `BY_TITLE` listesine yaz; `runSelfTests().portraits` eksik yüzü yakalar. Bu portreler gerçekçidir, sahadaki gövdeler piksel karakter olarak kalır.
- 3B okunan hareket yalnız çizimdedir: `Fighter.twist()` ve `turn3d()`. `joints()` ve isabet hesabı değişmez. `atk.twist` verilirse o kullanılır.

## Kontrol listesi (her değişiklikten sonra)
1. `node --check js/main.js js/audio.js js/fx.js`
2. Tarayıcıda konsol hatası yok; `__omGame.runSelfTests()` 12 bölümde de pass (legends ve story testleri dahil).
3. Yeni ses varsa `sfx.py check` + `ship` CLEAR.
4. Commit yazarı: **Doğukan Sağlık**. Co-author satırı, "Generated with ..." gibi araç imzaları ekleme.

## Kontroller
A/D hareket, W zıpla, S eğil, J hafif (3'lü kombo), K ağır, I özel, L (basılı) kalkan, Space geri kaçış, Enter başla, M ses. Bölüm seçim ekranında 1–9 ve 0. U diyar eylemi.

## Kampanya ve antrenman
- Y ile kampanya, T ile antrenman, Esc ile duraklat, H ile liste, Q ile çık.
- js/campaign.js kayıt (arena.yol.v1), madalya ve rakip seçimini yönetir. LEVELS içinde teaches, aiProfile, intro, hazards, unlock zorunlu. ROAD_ORDER kampanya sırasıdır.
- makeCombos sınıfa özel MOVES.combos dizilerini kurar. Temas süresi game.tick üzerinden donma dahil ölçülür. Ayarlar tuning.json ve TUNE içinde eşleşmeli.
- Yeni bölümde runSelfTests ve kayıt döngüsünü, boss geçişi ve son vuruşu da kontrol et.
- js/scenery.js katmanları oluşturur. js/alley.js, hellas.js, egypt.js, steppe.js, ottoman.js ve tilt.js registerRealm ile bağlanır. aiProfile.power kampanya sırasını ve final rakibini belirler.
- Durumlara class, tilt ve complete eklendi. Turnuva öncesi 1–3 hedef, J mızrak. Antrenmanda atlı faz atlanır.

- Zorluk ana menüde ve duraklatmada A/D veya yön tuşlarıyla seçilir. js/main.js içindeki difficulties ve game.difficulty kullanılır. Kolay varsayılandır. arena.zorluk tercihi kampanya kaydından bağımsızdır. Yeni rakip saldırılarında damageScale çarpanını uygula.

## Kariyer modu (js/career.js, js/ui.js)
- Başlık ekranındaki ilk satır kariyerdir. Ares hikâyesi (Y) kaldırıldı; `beginRoad` kodu ve `STORY` testler için duruyor.
- `career.js`: köken, dövüş stili, görünüm, motivasyon, eşyalar (TIERS/ARMORS/HELMS/SHIELDS), yetenekler (SKILLS, perk eşikleri 3/6/9), lakaplar, yara izleri, hikâye metinleri (`CH_TEXT`: Usta Varro, ezeli rakip Severus), kayıt `lastgrain.career.v1`, `settle()` dövüş sonucu.
- `main.js` içinde: `careerSpec(c, realm)` karakterden dövüşçü kurar (silah → `WEAPON_BASE` hareket seti, `FS.flavor` köken duruşu, stat çarpanları, `perks` seti). Perkler `Fighter` içinde `this.perks?.has('...')` ile okunur. `LOOKS.custom` saç/sakal/yara çizer.
- Durumlar: `create`, `camp`, `skills`, `shop`, `record` (MENU_STATES/CAMP_STATES). Kariyer dövüşü `game.mode = 'career'`, 3 dövüş/diyar, 4., 8. diyar sonu ve Olimpos finali Severus.
- Hikâye: SON ARENA. Yıl 3077, ARES yörünge istasyonundaki makine tarihin savaşçılarını simülasyonda dövüştürür; oyuncu makineye bağlı gerçek bir insandır. Her diyar bir simülasyon, Plazma Dojosu gerçek dünya (yolda hep Olimpos'tan hemen önce), Olimpos makinenin çekirdeği. Severus sistemin yapay şampiyonu, Varro makineden dönen eski şampiyon. Kum saati teması kaldırıldı, yeni metinde kullanma. Metinler `CH_TEXT`, çevirileri lang.js `STORY_PAIRS`.
- Gerçek savaşçılar: `js/heroes.js` (diyar + yuva unvanı -> tarihten bir kişi). Silah, sınıf ve denge havuzda kalır; ad, hayat, ölüm ve söz buradan gelir. Söz (`q`) yalnızca kaynağı bulunduysa yazılır, şüpheliyse `d: true` (ekranda RİVAYET). Söz uydurma. Hayat ve söz savaş öncesi sayfada (`bioPage`, `prefightPages`) çizilir; `heroPages()` artık çağrılmaz.
- Tarihi düellolar: `js/duels.js`. `EXTRA` havuza eklenen savaşçılar, `SCHOOLS`/`MEMBERS` dövüş okulları (çarpan, bir hüner, yapay zekâ huyu; kariyerde ustayı yenince öğrenilir), `DUELS` 12 düello (`mod` denge, `rule` özel kural, `truth` gerçekte ne oldu). Mod adı `duel`, liste ekranı `duels`, kayıt `lastgrain.duels.v1`. Söz kuralı `heroes.js` ile aynı: kaynak yoksa söz yok.
- Vicdan (`js/conscience.js`): kariyerde her zafer `finishCareer` içinde `game.fin.type === 'mercy'` ile bağış ya da infaz olarak `c.fate` alanına yazılır (eski kayıtta alan yoktur, `fateOf` kurar). Bölüm sonu sayfası, Varro ve Severus sözleri, son dövüşün gücü (`finalEdge`, en çok yüzde 12) ve üç son buna bakar. Metinler [tr, en] çifti, `PICK` ile seçilir. Yeni diyara `M` içinde iki metin ekle, `runSelfTests().conscience` eksiği yakalar.
- Kamp olayları (`js/events.js`): kariyerde dövüşler arasında çıkan iki seçenekli sahneler (`state: 'event'`, `drawEvent`). Etkisi `c.ev` içinde: `next` yalnız sonraki dövüş, `bounty` öldür ya da bağışla sözleşmesi. Gerçek metne dayananın `src` alanı vardır, kaynaksız alıntı ekleme.
- Son söz (`js/lastwords.js`): diz çöken rakip karar anında konuşur (`drawLastWords`). Gerçek kişiye yalnız kaynağı olan söz yazılır, kalanlar için diyarın gerçek teslim âdeti anlatılır (`CUSTOM`). Yeni diyara bir `CUSTOM` satırı ekle.
- Rakip ustalığı (`career.js` `rivalMastery`, `lateEdge`): 5. bölümden sonra kariyer rakipleri oyuncunun yeteneklerinden taşır, efendiler SON NEFES ile gelir, dövüş öncesi sayfada mavi yazar. `lateEdge` yalnız Kolay ve Normal'i geç bölümlerde sertleştirir.
- Düello alanları: `foot` turnuvada at geçişini atlar, `noBow` bozkırda yayı kapatır, havuz kaydındaki `duel: true` savaşçıyı yalnız düelloda çıkarır (`POOLS[diyar].duel`, `fighterOf` ile bulunur). Yeni yüzü atlasa eklemek için `vendor/faces/append.py`.
- Menüler: `menu(id, rows, x, y, w, rh, opts)`; satır `{label, value?, change?, act?}`. Yön tuşları / WASD gezinti, Enter seçim, Esc geri; fare `ui.js` (`makeUI`). Yeni ekranda bu yardımcıyı kullan.

## Hava ve canlı haritalar
- `REALM_WX` diyar başına olası havalar, `WX` etkileri (`slip` kaygan zemin, `cold` yavaş nefes, `lightning`, `dark`). `rollWeather` her tur, `tickWeather` dövüş sırasında değiştirebilir. pixelfx: rain, snow, fog, blizzard, falling-leaves. `SFX.weather({rain, wind})` döngü seslerini açar.
- `LIFE`: Kolezyumda kafesli aslanlar (lionroar), sokakta köpek (dogbark), Kuzeyde kurt (wolfhowl). Sesler earshot + sfxwright ile üretildi (ship CLEAR).

## Hikâye: Ares'in Kum Saati (js/legends.js, artık menüde yok)
- Kampanya (Y) bir hikâyedir: Ares her savaşçı ruhunu bir kum tanesine hapseder; oyuncunun ruhu her düelloda o çağın başka bir savaşçısının bedenine girer. Prolog, her diyarın giriş ve çıkış metni, Zeus finali ve epilog `STORY` içindedir. Kampanya sırası `aiProfile.power` ile: haydutlar → ... → boks (5.5) → ... → turnuva → Olimpos (99), final Zeus.
- `POOLS[diyar]`: kültüre özgü savaşçı havuzu. Her giriş `V(başlık, base, silah, {...})`: `base` hareket setini veren sınıftır (MOVES/FIGHTERS anahtarı), görünüm `helm`/`look`/`pal`, denge `stats`. `boss` diyar efendisi, `final` Zeus, `side:'p'|'e'` sadece oyuncu/rakip, `rank` sabit basamak.
- Hızlı maçta her el (`newRound` → `rollQuick`) iki yeni savaşçı gelir; kampanyada rakip basamağa göre sabit (`rivalFor`), oyuncunun bedeni her denemede değişir (`bodyFor`).
- `WHY[diyar][başlık]`: her savaşçının neden dövüşmek zorunda olduğu. Kampanyada her düellodan önce önce oyuncunun bedeninin, sonra rakibin hikâyesi gösterilir. Yeni savaşçı eklerken buraya da bir hikâye yaz.
- `bioFor`: bedenin doğum yılı ve yeri, ölüm yılı, yaşı ve sebebi (`ERAS`). Intro'da `drawBio` kartları gösterilir.
- Yeni silahlar ve kafa görünümleri (`LOOKS`) legends.js içinde; `Fighter.configure` `pal`, `moves`, `look`, `title`, `bio` alanlarını okur.
- Yeni diyarlar: `js/boxing.js` (Las Vegas 1985, eldiven, ipler, neon, TV ışık rigi, `noSever`), `js/olympus.js` (tanrılar, yıldırım). Realm modülleri `drawFront` (dövüşçülerin önünde çizim) ve `flesh` (vuruş sesi) alanlarını kullanabilir.
- Seyirciler `reviveCrowd` ile yeniden çizilir (6 kare: otur, sola/sağa bak, alkış, tek kol, ayağa fırla). Çağa göre şapka/kıyafet `CROWD_STYLE` içinde.

## Dil (js/lang.js)
- Oyun İngilizce varsayılanla açılır, başlık ekranında G ile Türkçeye geçer (`lastgrain.lang`). Kaynak metinler Türkçe yazılır; `text()` her metni `L()`'den geçirir.
- Yeni bir metin eklerken `PAIRS` listesine İngilizcesini ekle. Arayüz satırlarında parçaları en az iki boşluk, " / " ya da " - " ile ayır; `L()` parçaları ayrı ayrı çevirir. Sayılı parçalar için `PREFIX`/`SUFFIX` kuralları var.
- Konsolda `[...__missed]` çevrilmemiş metinleri listeler.

## Dövüş stilleri (js/styles.js)
- `styleFor(silah, kalkan)` silah ailesini seçer (spearShield, spearTwoHand, polearm, shortSword, curved, khopesh, mace, nodachi, bolt). `flavor(M, diyar, stil)` stili uygular, kültür duruşunu (`CULTURE`) ekler ve her hafif/ağır saldırıya yüksek/alçak `alts` üretir; `startAtk` bunlardan rastgele seçer.
- `mass` silahın ağırlığıdır; vuruş donması ve sarsıntı onunla ölçeklenir, 1.3 ve üstü küt darbe efekti çıkarır.

## Girdi, iki kişilik ve kol (js/input.js)
- `makeInput` klavye setleri (solo, p1, p2) ve Gamepad API. `inp.fighter(i)` Fighter girdisi döner; `game.mode = 'versus'` iken düşman `inp.fighter(1)` ile oynar. Menüler kol D-pad / Çarpı / Daire ile çalışır (step başında `inp.poll()`).
- Titreşim: `rumble(F, güçlü, zayıf, ms)`; vuruş, blok, uzuv kopması, kilitlenme ve KO'da çağrılır.
- DualSense: Chrome Gamepad API DualSense titreşimini her zaman vermiyor; WebHID bağlanınca titreşim de HID raporunun motor baytlarından gider (`trig.rumble`). Daha önce izin verilen kol `trig.auto()` ile sormadan bağlanır. Ses, AudioContext için tıklama veya tuş bekler (kol tuşu da dener). Yerel açmak için `BASLAT.bat`.
- DualSense tetikleri: `makeTriggers` WebHID ile USB (rapor 0x02) ve Bluetooth (0x31 + CRC32) çıkış raporu yollar. `updateTriggers()` L2 kalkan direncini ve R2 ağır vuruş tıkını ayarlar.

## Düello mekanikleri
- Kılıç kilitlenmesi: `startLock/updateLock/drawLock`, durum `lock`. Silah fırlatma: `throwWeapon` + `updateThrown` (kind 'sword', `fly`), üstünden yürüyünce kapılır (`playerExtras`). Meydan okuma: durum `taunt`. Son darbe: durum `killcam` (ağır çekim + zoom) sonra `startFinisher`. Bushido: `game.bushido` her temiz vuruşu öldürücü yapar.

## Yeni diyarlar (js/realms2.js)
- `pirate`, `ninja`, `cyber`, `plasma`; havuzlar, hikâye, ERAS ve WHY `LEGENDS2` içinde, main.js'te birleştirilir. Kariyer yolu sadece `CH_TEXT.chapters` olan diyarları kullanır (yeni diyarlar şimdilik kariyerde yok).
- `burnCut` (plazma: kan yerine kıvılcım ve duman), `sparkCut` (siber: kan ve kıvılcım), `glow` silahlar parlayan iz bırakır, `rock` (korsan: güverte sallanır). Sesler earshot + sfxwright: plasmahum/clash/swing/on/burn, x_creak, x_splash, x_gun, x_owl, x_siren...

## GitHub
- Repo: https://github.com/lazypanic999/last-grain (herkese açık). Commit mesajları İngilizce, yazar Doğukan Sağlık.

## Vahşet ve vuruş çeşitleri (js/brutal.js)
- Her hafif/ağır saldırı `startAtk` içinde silah ailesine göre (`familyOf`: blade / pierce / blunt) bir torbadan varyasyon çeker (`VARIANTS`: 8 hafif, 6 ağır). Torba bitene kadar aynı varyasyon gelmez. Varyasyon pozu, zamanlamayı, hasarı ve sonucu (kanama, sendeleme, yere serme, sakatlık, kalkan açma) değiştirir; `atk.vr` ile taşınır.
- `LIGHT` hafif varyasyonların kuruluşunu ve bitişini verir. Vuruş pozunu (`a`) değiştirme: menzil ona bağlı.
- Temas akışı: `onHit` (hasar sonrası) → donma boyunca her kare `bite` (silah dirençle ilerler, kurban titrer: `jx`, `jolt`) → `release` (kan boşalır, kısa ağır çekim). Donma sırasında eklemleri önbelleğe alma.
- `SHAPE` ağır varyasyonların kendi siluetini, `DIR` kesiğin yönünü verir. `REACT` darbenin yerine göre gövde tepkisidir. `stains` üstte kalan kandır, aynı savaşçılar sürerse eller arasında silinmez.
- Uzuv ancak can 60'ın altındayken kopar, ikinci kol 25'in altında. Vuruş ağırlığı `dmg / dmgScale` ile hesaplanır, yani `dmgScale` düşünce his zayıflamaz.
- Ayarlar tuning.json: `dmgScale` (maç uzunluğu), `blood`, `heavySlow`, `heavySlowFrames`, `zoomPunch`. Yeni varyasyon adını `BRUTAL_PAIRS`'e İngilizcesiyle ekle.

## Akıcılık bütçesi (60 fps)
- Hedef: kare başına 16 ms altı. Ölçmeden "hızlandı" deme; yavaş makine Intel Iris Xe.
- Seyirci iki tampona beş dilimde çizilir (`drawCrowd`/`crowdSlice`), `FxLayer.render` son parametresi `due=false` ise eski kareyi kaydırıp kullanır, ışık huzmesi ve kutup ışığı tanıtım sırasında bir kez çizilip şerit gibi oynatılır (`LoopStrip`), mangal, kamp ateşi, meşale ve mum da şerittir (`fireStrip`), gölge 30 Hz tazelenir. Yeni sürekli efekt eklerken bu düzeni kullan.
- Döngü sabit 60 adım; ağır çekimde ara kareler `tween()` ile yumuşatılır. `TWEEN` listesine yeni konum alanlarını ekle.
- Çömelme/zıplama yaylıdır: `cr` (çömelme 0..1), `crV`, `crA` (geriden gelen kollar), `air`. Poz anında atlatılmaz.
- Menü ekranları açılışta bir kez çizilip ısıtılır (`ısınma` bloğu, ilk `requestAnimationFrame`den hemen önce); yeni menü ekranını oraya ekle. Hava dokuları da orada kurulur; `WXFX` dışında yeni bir hava efekti eklersen listeye yaz. Büyük dokuyu tek tek `fillRect` ile değil `ImageData` ile kur.
- Kare süresini 16,7 ms aralıkla ölç. Aralıksız ya da düzensiz döngü menüyü olduğundan ağır gösterir.
- Kafasız gövde: `PB.cut()` boyun düzleminin üstünü siler, `FIG.neck()` kütüğü çizer. Yuvarlak omuz bırakma, kafa sanılıyor.
- `cfg.clash` plazma olan diyarlarda bütün çelik sesleri `ENERGY` tablosuyla enerji sesine çevrilir (`sfx/e_*.mp3`, üretici `tools/energy_synth.py`).
- Ağır vuruşun silaha göre kuruluşu ve bitişi `HEAVY` (brutal.js: axe, mace, spear) içindedir; vuruş anı pozunu orada değiştirme. Tekmenin mangal, fener ve yerdeki rakiple işi `kickAt` (main.js).
- Silaha özel bitiriciler feel.js `ARMS` içindedir (balta, mızrak, topuz, düz ve eğri kılıç); `FE.armed` beşte ikisinde diyarın listesinden önce onu seçer.
- Sahnedeki sancak ve asılı kumaş bir kez boyanır, satır ya da sütun kaydırılarak basılır (`cloth`, scenery.js); aslan ve köpek 48 yürüyüş adımında saklanır (beasts.js). Bunları yeniden piksel piksel çizme.
- Savrulan ya da bloklarken itilen dövüşçünün topuğu yerde iz bırakır (`onSkid`, main.js); iz `decals` katmanındadır, maç başında silinir.
- Kalkanlar blokladıkça yıpranır: `chipShield` (main.js) `F.shHit` listesine iz ekler, `worn` (figure.js) izleri kalkan haritasına işler. Yalnız görüntüdür, her raunt sıfırlanır.
- Metal miğfer kafaya gelen darbelerle göçer (`helmKnock`, main.js; `battered`, figure.js) ve birikince uçar. Miğferi her zaman `helmOff` ile çıkar; yeni metal başlığı `METAL` listesine ekle.
- Zemin: `js/ground.js` (`floorOf(diyar)`) tozun rengini, adım, düşme ve silah düşme sesini verir. Yeni diyarı `WHERE` tablosuna ekle, elle toz rengi yazma; tozu `dust()` ile çıkar.
- Ölüm düşüşleri body.js `start()` içinde seçilir: topple, sweep, crumple ve ağır ölümler (`SLOW`: kneel, sit). Ağır ölüm de sonunda yere serilir; yerde dizüstü bırakma.
- Işık huzmesi ve kutup ışığı kareleri arka planda çizilir (`js/bake-worker.js`); işçi kurulamazsa çizimden artan zamanda hazırlanır (`LoopStrip.idle`, frame() sonunda). Bir kare 15-25 ms: dövüş sırasında ana döngüde çizme. `at()` içinde hazırlama yapma: kuzeyde kare başına 10 ms ekliyordu.
- Hava her maçta rastgele seçilir. Hız ölçerken `__game.setWeather('blizzard')` gibi elle seç, yoksa ağır havalar ölçüme girmez.
- Bitirici vuruşlarda da kimse arena dışına çıkmaz. Yeni bitiricide `walkTo` hedefi 16..WW-16 içinde kalmalı, yoksa dövüş orada takılır.

## Silah, kumaş ve eşya ağırlığı (js/weight.js)

- Yalnız görüntüdür: hasar, menzil, süre ve isabet değişmez. `checkHit` her zaman `WT.exact(...)` içinde çağrılır; isabet hesabına giren yeni kod da öyle olmalı.
- `WT.step` silahı, kolu, gövdeyi ve başı yayla geriden getirir; ağırlık `moves.mass` ve `LIGHT` tablosundan gelir. Yeni silah eklersen kütlesini ver.
- `WT.clash` (blok, savma) ve `WT.bite` (ete isabet) çizilen silahı temas ettiği yerde birkaç kare tutar, sonra bırakır. Silahı bedenin içinden geçiren yeni vuruş ekleme.
- Pelerin 6 noktalı zincirdir (`F.wt.cape`); figure.js onu çizer, portre ve menü düz pelerin kullanır.
- Düşen silah, kalkan ve uzuv iki ucundan yere çarpan çubuk, kafa ve miğfer yuvarlanan toptur (`WT.prop`). Silah geri alınabildiği için dövüşçüler silaha tekme atmaz.

## Beden fiziği (js/body.js)
- `BD.blow(F, {d, h, p})` darbeyi bildirir (d dünya yönü, h 0 kafa .. 1 ayak, p güç). Yeni bir saldırı `hit`, `stagger` ya da `down` durumu açıyorsa hemen ardından bunu çağır.
- Ayakta (`hit`, `stagger`): baş, gövde, kol ve kalça ayrı sönümlü yaylardır; ayaklar yerde sabit kalır, denge kaçınca adım atar.
- Yerde (`down`, `dying`, `dead`): 12 noktalı bez bebek. `F.rot` ile yatırma, `F.x` elle taşıma yapma; itmek için `F.vx` ver, konumu gövde belirler. `F.bd.rag` yoksa (mızrak geçişi, at üstü) eski yol çalışır.
- `joints()` bir adımda birçok kez çağrılır, saf kalmalı. Hesap yalnız `BD.step(F)` içinde, adımda bir kez.
- `agony()` ölen gövdeyi seğirtir ya da süründürür, yalnız `dead` durumunda ve en çok 170 adım.
- Eklem uzunlukları `L` tablosundan okunur; `J` içine yeni nokta eklersen `KEYS` ve `place()` da güncellenir.

## Ölüm Yolu, günün düellosu, hesaplaşma (js/gauntlet.js)
- Tek dosya: `makeRun(K)`. main.js'te `RUN` adıyla kurulur; metinler `T(tr, en)` ile dosyanın içinde, lang.js'e eklenmez.
- Modlar (`game.mode`): `run` (15 tek roundluk dövüş, can taşınır, 5/10/15 usta), `daily` (herkese aynı üç rakip ve kural, oyuncunun yerel günü tohum), `grudge` (seni yenen rakip).
- Ekranlar `RUN.SCREENS`, menü satırları `RUN.titleRows()`. Dövüşe bağlandığı yerler main.js'te `RUN.` ile aranır: checkHit, startAtk, updateLock, ko, HUD. Bu çağrılar silinirse nimetler ve yenilgi açıklaması çalışmaz.
- Nimetler `BOONS`: kararı değiştirir, çoğunun bedeli vardır. Kart metni 30 harfte bir kırılır; açıklama + bedel en çok 4 satır, iki dilde de.
- Yenilgi sebebi `diagnose()`: sadece ölçülen şeyi söyler, tahmin yazma.
- Zorluk eğrisi `round()` içinde. Değiştirince yapay zekâya oynatıp ölç (22 Aralık 2026: kolayda 59 yürüyüşün 35'i bitti, normalde ortanca 4 zafer).
- Kayıtlar: `lastgrain.run.v1`, `lastgrain.run.best.v1`, `lastgrain.daily.v1`, `lastgrain.foes.v1`.

## Yaralar, silah huyları, arena, bağışla ya da infaz et (js/grit.js)
- Tek dosya: `makeGrit(K)`, main.js'te `GR`. Metinler `T(tr, en)` ile dosyanın içinde. Temel dövüşün (can, zincir, blok, özel) üstüne eklenir, onu değiştirmez.
- Yara: `F.hurt.{leg,arm,head}` verilen hasarı toplar; 9 ve 20 eşik. Bacak hızı, kol hasar ve hazırlığı, kafa nefes toplamayı düşürür. Her rauntta sıfırlanır.
- Silah huyu: `FAMILY`. Yeni silah eklerken bir aileye yaz, yoksa huysuz kalır.
- Silah düşmesi `drop()`: ağır karşı/kritik vuruş ya da ikinci kol yarası, dövüşçü başına en çok 20 saniyede bir. Silahsız dövüşçü `punch` ile vurur; yerdeki her silahı kapabilir. Yerdeki eşyada `p.w` silahın kimliğidir.
- L+O tekme (`kick`), S+O kum (`sand`), yalnız O silah fırlatır. Kum olmayan diyarlar `NO_SAND`.
- `GR.choice(fn)` infazı oyuncunun kararına bağlar (J infaz, L bağışla, 7 saniye cevap yoksa infaz). Yalnız oyuncu kazanınca. Kayıt: `lastgrain.mercy.v1`.
- Ölçüm (22 Aralık 2026, yapay zekâ yapay zekâya karşı, kolay, 90 raunt): ortanca 57,7 saniye. Bu eklemelerden önce 52,5 ile 59,1 arasındaydı, yani süre değişmedi. 12 raundluk ölçüme güvenme.

## Savaşçı sesleri ve bitiriciler (js/feel.js)
- `makeFeel(K)`, main.js'te `FE`. Hasar, menzil ve süre değişmez.
- Her savaşçının sesi `voice(F, anahtar, ses, ara)` ile çıkar: perde adından gelir, aynı anda tek ses. Yeni saldırı türü eklersen `FE.hit` çağrısına ulaştığından emin ol.
- Üst baş sesi zırha göre: 0,14 ve üstü plaka, 0,07 ve üstü zincir, altı kumaş.
- `SFX.from` sesi dövüşçünün olduğu yana verir (`FE.pan`), `SFX.duck` ağır darbede müziği ve kalabalığı kısar, `SFX.daze` ve `SFX.dim` sesi boğuklaştırır. Yeni ortam sesi `amb` düğümüne bağlanır, `master`a değil.
- Silahsız kazananın bitiricileri `LIST` (`fe_snap`, `fe_fists`, `fe_own`). Diyarın kendi bitiricileri silah ister, silahsızken seçilmez.
- Bağışlama sahneleri `SCENE`: 170 kare içinde biter, Ölüm Yolu'nda 1,85 kat hızlı oynar.
- Duruş çeşitleri: `FE.live` seçer, `FE.pose` çizilen poza ekler (yukarıdan gelene kalkan kaldırma, üç kaçış, dört zafer, beklerken silah çevirme). `WT.pose` içinden çağrılır, isabet hesabında kapalıdır; oynanışı buradan değiştirme.
- Sesleri `tools/fighter_voices.py` üretir. Ölçüyle denetlendi, kulakla dinlenmedi.

## Savaşçılar Salonu ve yoldaş (js/hall.js)
- Ana menüdeki `HALL.row()` satırı açar. Defter `lastgrain.foes.v1`: `w` yendi, `l` yenildi, `sp` bağışladı, `ex` öldürdü (sayacı `RUN.tally`, grit.js'teki karar çağırır). Yenilmeyen savaşçı koyu siluet görünür.
- Biten her diyar Ölüm Yolu'nda +1 kart değiştirme verir, en çok 3 (`HALL.full`, `RUN.begin`).
- Yoldaş: `lastgrain.ally.v1` seçilen anahtar; yoksa bağışlanıp kin tutmayanlardan biri rastgele gelir. `run.ally` ve `run.helped` koşuda durur. Can 30'un altına inince bir kez gelir, rakibin arkasından girer, yere serer ama öldürmez (`HALL.helped`).
- Yoldaş üçüncü bir `Fighter`'dır; `envCollide` kapalıdır, güncellemesi `HALL.tick()`, çizimi `HALL.drawAlly()`. İlk çizimi el başında yapılır ki dövüşün ortasında takılmasın.
- Yeni bir diyar ya da savaşçı eklenince salon kendiliğinden büyür, ayrıca kayıt gerekmez.
- index.html localhost'ta oyunu başlatmadan önce bütün modülleri `no-cache` ile tazeler: tarayıcı eski ve yeni js dosyalarını karıştırıp oyunu bozuyordu.

## Günün yeminleri ve kan mühürleri (js/oath.js)
- Her gün `OATHS` içinden üç yemin (gün tohumlu, herkese aynı). Tutulan her yemin 1 mühür, üçü birden tutulursa 1 mühür daha; en çok 5 mühür birikir. Kayıt: `lastgrain.oath.v1`.
- İlerleme yalnız olaylardan gelir: `RUN.ko` içinde `win` ve `end`, bitirişteki karardan `spare` ve `kill` (`RUN.tally`). Yeni yemin eklemek için `OATHS`'a bir satır yaz: `goal`, `on`, `f(c, d)`, `s(d, K)`.
- Mühür Ölüm Yolu ekranında harcanır (`RUN.newRun(true)`): yol bir nimet seçerek başlar.
- Pusu: bağışlanıp kin tutan biri (`mad`) yolda `path[i].ambush` olur, taslakta `decoy` görünür. Kararı `GR` verir: bağışlanırsa yeni yoldaş, öldürülürse +1 kart değiştirme.
- Yol ayrımı: `FORKS` sıralarında nimetten sonra `fork` ekranı çıkar. Kanlı yol `path[i].blood` (heal, seal, twice) taşır, usta gibi dövüşür; ödülü `next()` verir.

## Mesafe ve ıska bedeli (js/measure.js)
- `makeMeasure(K)`, main.js'te `ME`. Yeni tuş yok, can, zincir ve blok aynı.
- `bandOf(id, W)` silahın mesafesini verir: `near` altı kabza (hasar 0,7), `lo`-`hi` arası en sert yer (1,15). Yumruk, kalkan darbesi, ters vuruş, dönüş ve yerdeki rakibe vuruş mesafe aramaz. Yeni silah boyuna göre kendiliğinden bir banda girer.
- Atılan adım `ME.stand` mesafesinde durur, rakibin dibine yapışmaz.
- `ME.whiff`: boşa savuran silahın kütlesi kadar öne sürüklenir ve geç toparlanır; o sırada yediği ilk vuruş 1,25 kat (Japonya'da 1,1, orada toparlanma cezası zaten var).
- Yapay zekâ `ME.ai` ile mesafesini açar ve hazırlanan vuruştan geri çekilip boşa düşürür. Yerdeki çizgi yalnız oyuncuya çizilir (`ME.mark`).

## Hareket akışı (js/motion.js, main.js'te `MO`)
- İki poz var: `F.pose`/`F.spose` isabeti ve menzili belirler, `F.mo.v` yalnız çizilir. `WT.exact` içinde `MO.view` kapalıdır. Görüneni değiştirirken `F.pose`'a dokunma.
- Kuruluş çabuk gerilir ve sonda biraz daha çekilir; vuruş 3 karede süpürür (bacak, gövde, kol, en son silah); toparlanma önce `atk.f` pozuna taşar, sonra gard döner. Yeni durum eklersen `SPRING` ve gerekiyorsa `PLANT` listesine yaz.
- Ayaklar dünyaya basar (`F.mo.feet`): basan ayak kaymaz, geride kalan adım atar. Vuruş adımı temasla aynı karede yere iner. Yürüyüş kayması ölçümü: 40 karede 2 pikselin altı.
- Temasta `MO.impact` donmadan önce kurbanı darbe pozuna taşır; donarken `MO.frozen` sürdürür.
- Akış: isabetten sonra yön, kalkan ya da tuş toparlanmayı keser (hafif 9, ağır 15 kare); zincir süresi yürürken de açık kalır (`flowing`). Iska cezası aynen durur. Erken basılan tuş yutulmaz, `buffer.late` ile sırada bekler. Kaçış ileri basılıyken rakibe süzülür (`slip`), 11. kareden sonra saldırıya bağlanır. Uzaktan yürüyen koşuya geçer (`run`).
