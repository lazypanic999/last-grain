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
- `js/main.js`: her şey: yardımcılar, bölüm arka planları (`rome*/north*/japan*/teuton*` Sky/Far/Stand/Arena/Awn/Fore/Detail), `POSES`, `MOVES` (sınıfa özel kombo/ağır/özel hareket, `MA/MH/MS` yardımcıları), `Fighter` (iskelet rig, `severArm`, `checkHit`), `AI`, parçacıklar, gore, `FINISHERS` (adım listesi `[t, pose, k, ev, hold]`, `need()` filtresi), hazard modülü, `game` durum makinesi (title/select/intro/fight/ko/finish/end), `LEVELS`, `WEAPONS`, `PALS`, `FIGHTERS`.
- `js/audio.js`: SFX yükleyici, döngüler, bölüme özel müzik deseni.
- `js/fx.js`: pixelfx köprüsü (`FxLayer`).
- `fx/`: pixelfx'ten uyarlanmış ışın ve aurora.
- Çözünürlük 480×270, dünya genişliği 720, zemin y=242; poz açıları: 0 aşağı, 90 ileri, 180 yukarı.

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
- js/realms.js katmanları oluşturur. js/alley.js, hellas.js, egypt.js, steppe.js, ottoman.js ve tilt.js registerRealm ile bağlanır. aiProfile.power kampanya sırasını ve final rakibini belirler.
- Durumlara class, tilt ve complete eklendi. Turnuva öncesi 1–3 hedef, J mızrak. Antrenmanda atlı faz atlanır.

- Zorluk ana menüde ve duraklatmada A/D veya yön tuşlarıyla seçilir. js/main.js içindeki difficulties ve game.difficulty kullanılır. Kolay varsayılandır. arena.zorluk tercihi kampanya kaydından bağımsızdır. Yeni rakip saldırılarında damageScale çarpanını uygula.

## Kariyer modu (js/career.js, js/ui.js)
- Başlık ekranındaki ilk satır kariyerdir. Ares hikâyesi (Y) kaldırıldı; `beginRoad` kodu ve `STORY` testler için duruyor.
- `career.js`: köken, dövüş stili, görünüm, motivasyon, eşyalar (TIERS/ARMORS/HELMS/SHIELDS), yetenekler (SKILLS, perk eşikleri 3/6/9), lakaplar, yara izleri, hikâye metinleri (`CH_TEXT`: Usta Varro, ezeli rakip Severus), kayıt `lastgrain.career.v1`, `settle()` dövüş sonucu.
- `main.js` içinde: `careerSpec(c, realm)` karakterden dövüşçü kurar (silah → `WEAPON_BASE` hareket seti, `FS.flavor` köken duruşu, stat çarpanları, `perks` seti). Perkler `Fighter` içinde `this.perks?.has('...')` ile okunur. `LOOKS.custom` saç/sakal/yara çizer.
- Durumlar: `create`, `camp`, `skills`, `shop`, `record` (MENU_STATES/CAMP_STATES). Kariyer dövüşü `game.mode = 'career'`, 3 dövüş/diyar, 4., 8. diyar sonu ve Olimpos finali Severus.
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
